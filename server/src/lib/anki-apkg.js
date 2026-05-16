/**
 * Anki .apkg export helper.
 * Generates a .apkg (zipped Anki collection) from user word data.
 *
 * An .apkg file is a zip containing:
 *  - collection.anki2 — SQLite database with Anki's schema
 *  - media — JSON file mapping media filenames (empty for text-only export)
 *
 * The generated collection includes:
 *  - col table with deck config and note models
 *  - notes table with word data (fields separated by \x1f)
 *  - cards table with card references (2 cards per note: Word→Def, Def→Word)
 *
 * Uses better-sqlite3 for the collection DB and jszip for the zip wrapper.
 */

import Database from "better-sqlite3";
import JSZip from "jszip";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import os from "os";

// ── Anki collection schema (DDL) ──
const ANKI_SCHEMA = `
CREATE TABLE IF NOT EXISTS col (
  id    integer PRIMARY KEY,
  crt   integer NOT NULL,
  mod   integer NOT NULL,
  scm   integer NOT NULL,
  ver   integer NOT NULL,
  dty   integer NOT NULL,
  usn   integer NOT NULL,
  ls    integer NOT NULL,
  conf  text NOT NULL,
  models text NOT NULL,
  decks text NOT NULL,
  dconf text NOT NULL,
  tags  text NOT NULL
);

CREATE TABLE IF NOT EXISTS notes (
  id    integer PRIMARY KEY,
  guid  text NOT NULL,
  mid   integer NOT NULL,
  mod   integer NOT NULL,
  usn   integer NOT NULL,
  tags  text NOT NULL,
  flds  text NOT NULL,
  sfld  text NOT NULL,
  csum  integer NOT NULL,
  flags integer NOT NULL,
  data  text NOT NULL
);

CREATE TABLE IF NOT EXISTS cards (
  id     integer PRIMARY KEY,
  nid    integer NOT NULL,
  did    integer NOT NULL,
  ord    integer NOT NULL,
  mod    integer NOT NULL,
  usn    integer NOT NULL,
  type   integer NOT NULL,
  queue  integer NOT NULL,
  due    integer NOT NULL,
  ivl    integer NOT NULL,
  factor integer NOT NULL,
  reps   integer NOT NULL,
  lapses integer NOT NULL,
  left   integer NOT NULL,
  odue   integer NOT NULL,
  odid   integer NOT NULL,
  flags  integer NOT NULL,
  data   text NOT NULL
);

CREATE TABLE IF NOT EXISTS graves (
  usn  integer NOT NULL,
  oid  integer NOT NULL,
  type integer NOT NULL
);

CREATE TABLE IF NOT EXISTS revlog (
  id       integer PRIMARY KEY,
  cid      integer NOT NULL,
  usn      integer NOT NULL,
  ease     integer NOT NULL,
  ivl      integer NOT NULL,
  lastIvl  integer NOT NULL,
  factor   integer NOT NULL,
  time     integer NOT NULL,
  type     integer NOT NULL
);
`;

// ── Build the Anki note model (JSON) ──
function buildModelsJSON() {
  const model = {
    id: 1690944000,
    name: "Lumen English Vocabulary",
    type: 0,
    mod: 1690944000,
    usn: -1,
    sortf: 0,
    did: 1,
    tmpls: [
      {
        name: "Word → Definition",
        ord: 0,
        qfmt: '<div class="word">{{Word}}</div>{{#Phonetic}}<div class="phonetic">{{Phonetic}}</div>{{/Phonetic}}',
        afmt: '<div class="word">{{Word}}</div>{{#Phonetic}}<div class="phonetic">{{Phonetic}}</div>{{/Phonetic}}<hr id="answer"><div class="definition">{{Definition}}</div>{{#POS}}<div class="pos">{{POS}}</div>{{/POS}}{{#Examples}}<br><div class="examples"><i>{{Examples}}</i></div>{{/Examples}}{{#Stage}}<br><div class="stage">Stage: {{Stage}}</div>{{/Stage}}',
        bqfmt: "",
        bafmt: "",
        did: null,
        bfont: "",
        bsize: 0,
      },
      {
        name: "Definition → Word",
        ord: 1,
        qfmt: '<div class="definition">{{Definition}}</div>{{#POS}}<div class="pos">{{POS}}</div>{{/POS}}',
        afmt: '<div class="definition">{{Definition}}</div>{{#POS}}<div class="pos">{{POS}}</div>{{/POS}}<hr id="answer"><div class="word">{{Word}}</div>{{#Phonetic}}<div class="phonetic">{{Phonetic}}</div>{{/Phonetic}}{{#Examples}}<br><div class="examples"><i>{{Examples}}</i></div>{{/Examples}}{{#Stage}}<br><div class="stage">Stage: {{Stage}}</div>{{/Stage}}',
        bqfmt: "",
        bafmt: "",
        did: null,
        bfont: "",
        bsize: 0,
      },
    ],
    flds: [
      { name: "Word", ord: 0 },
      { name: "Definition", ord: 1 },
      { name: "Phonetic", ord: 2 },
      { name: "POS", ord: 3 },
      { name: "Examples", ord: 4 },
      { name: "Stage", ord: 5 },
    ],
    css: ".card { font-family: 'Helvetica Neue', Arial, sans-serif; font-size: 20px; text-align: center; color: #1a1a1a; background-color: #fafafa; padding: 20px; }\n.word { font-size: 36px; font-weight: 700; color: #c96442; margin-bottom: 8px; }\n.phonetic { font-size: 16px; color: #888888; margin-bottom: 4px; }\n.definition { font-size: 26px; font-weight: 500; }\n.pos { font-size: 14px; color: #999999; margin-top: 4px; }\n.examples { font-size: 14px; color: #666666; margin-top: 12px; }\n.stage { font-size: 12px; color: #aaaaaa; margin-top: 8px; }",
    latexPre: "\\documentclass[12pt]{article}\n\\special{papersize=3in,5in}\n\\usepackage[utf8]{inputenc}\n\\usepackage{amssymb,amsmath}\n\\pagestyle{empty}\n\\setlength{\\parindent}{0in}\n\\begin{document}\n",
    latexPost: "\\end{document}",
    latexsvg: false,
    req: [[0, "any", [0, 1, 2, 3, 4, 5]]],
  };

  return JSON.stringify({ "1690944000": model });
}

// ── Build the decks JSON ──
function buildDecksJSON() {
  const decks = {
    "1": {
      id: 1,
      name: "Lumen Export",
      extendRev: 50,
      usn: -1,
      collapsed: false,
      browserCollapsed: false,
      newToday: [0, 0],
      revToday: [0, 0],
      lrnToday: [0, 0],
      timeToday: [0, 0],
      dyn: 0,
      extendNew: 10,
      conf: 1,
      desc: "Exported from Lumen English Learning App",
      mod: 1690944000,
    },
  };
  return JSON.stringify(decks);
}

// ── Build the deck config JSON ──
function buildDConfJSON() {
  const dconf = {
    "1": {
      id: 1,
      name: "Default",
      new: {
        delays: [1, 10],
        ints: [1, 4, 7],
        initialFactor: 2500,
        separate: true,
        order: 1,
        perDay: 20,
        bury: true,
      },
      lapse: {
        delays: [10],
        mult: 0,
        minInt: 1,
        leechFails: 8,
        leechAction: 0,
      },
      rev: {
        perDay: 200,
        ease4: 1.3,
        fuzz: 0.05,
        minSpace: 1,
        ivlFct: 1,
        maxIvl: 36500,
        bury: true,
        hardFactor: 1.2,
      },
      maxTaken: 60,
      timer: 0,
      autoplay: true,
      replayq: true,
      mod: 0,
      usn: -1,
    },
  };
  return JSON.stringify(dconf);
}

// ── Compute a simple checksum (sfld hash) ──
function checksum(str) {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const ch = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + ch;
    hash = hash | 0;
  }
  return hash;
}

// ── Generate a GUID for Anki notes ──
function generateGUID() {
  return crypto.randomBytes(10).toString("hex");
}

// ── Format timestamp for Anki (seconds since epoch) ──
function ankiTimestamp() {
  return Math.floor(Date.now() / 1000);
}

/**
 * Generate an .apkg buffer from user words data.
 *
 * @param {Array} userWords - Array of objects with: word, definition, phonetic, pos, stage, examples
 * @returns {Promise<Buffer>} .apkg file buffer
 */
export async function generateAnkiAPKG(userWords) {
  const ts = ankiTimestamp();

  // ── Step 1: Create in-memory SQLite database for collection.anki2 ──
  const tmpDir = os.tmpdir();
  const tmpFile = path.join(tmpDir, `lumen-anki-${Date.now()}.anki2`);

  let db;
  try {
    db = new Database(tmpFile);
    db.pragma("journal_mode = OFF");

    // Create Anki schema
    db.exec(ANKI_SCHEMA);

    // Insert collection row
    const colStmt = db.prepare(
      `INSERT INTO col (id, crt, mod, scm, ver, dty, usn, ls, conf, models, decks, dconf, tags)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );
    colStmt.run(
      1,                   // id
      ts,                  // crt
      ts,                  // mod
      ts,                  // scm
      2,                   // ver (collection version)
      0,                   // dty
      -1,                  // usn
      0,                   // ls
      "{}",                // conf (empty JSON)
      buildModelsJSON(),   // models
      buildDecksJSON(),    // decks
      buildDConfJSON(),    // dconf
      "{}"                 // tags (empty JSON)
    );

    // Insert notes and cards
    const insertNote = db.prepare(
      `INSERT INTO notes (id, guid, mid, mod, usn, tags, flds, sfld, csum, flags, data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const insertCard = db.prepare(
      `INSERT INTO cards (id, nid, did, ord, mod, usn, type, queue, due, ivl, factor, reps, lapses, left, odue, odid, flags, data)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`
    );

    const MODEL_ID = 1690944000;
    const DECK_ID = 1;

    let noteId = ts;
    let cardId = ts;

    const insertAll = db.transaction(() => {
      for (const uw of userWords) {
        const examples = (uw.examples || [])
          .map((ex) => ex.sentence || ex)
          .filter(Boolean)
          .join(" | ");

        const stageLabel = uw.stage === 6
          ? "Mastered"
          : uw.stage > 0
            ? `Learning (${uw.stage}/5)`
            : "New";

        // Anki note fields are separated by \x1f
        const flds = [
          uw.word || "",
          uw.definition || "",
          uw.phonetic || "",
          uw.pos || "",
          examples,
          `Stage ${uw.stage}: ${stageLabel}`,
        ].join("\x1f");

        const sfld = uw.word || "";
        const csum = checksum(sfld);
        const guid = generateGUID();

        noteId++;
        insertNote.run(
          noteId,     // id
          guid,       // guid
          MODEL_ID,   // mid
          ts,         // mod
          -1,         // usn
          "",         // tags
          flds,       // flds
          sfld,       // sfld
          csum,       // csum
          0,          // flags
          ""          // data
        );

        // Create 2 cards per note (ord: 0 = Word→Def, 1 = Def→Word)
        for (let ord = 0; ord < 2; ord++) {
          cardId++;
          insertCard.run(
            cardId,    // id
            noteId,    // nid (note id)
            DECK_ID,   // did (deck id)
            ord,       // ord (card template index)
            ts,        // mod
            -1,        // usn
            0,         // type (0 = new)
            0,         // queue (0 = new)
            noteId,    // due (note id for new cards)
            0,         // ivl
            0,         // factor
            0,         // reps
            0,         // lapses
            0,         // left
            0,         // odue
            0,         // odid
            0,         // flags
            ""         // data
          );
        }
      }
    });

    insertAll();

    // Close the database
    db.close();
    db = null;

    // Read the SQLite file
    const collectionBuffer = fs.readFileSync(tmpFile);

    // ── Step 2: Create the .apkg zip ──
    const zip = new JSZip();
    zip.file("collection.anki2", collectionBuffer, { binary: true, compression: "DEFLATE" });
    zip.file("media", JSON.stringify({}), { compression: "DEFLATE" });

    const zipBuffer = await zip.generateAsync({
      type: "nodebuffer",
      compression: "DEFLATE",
      compressionOptions: { level: 6 },
    });

    return zipBuffer;
  } finally {
    // Clean up
    if (db) {
      try { db.close(); } catch (_) { /* ignore */ }
    }
    try { fs.unlinkSync(tmpFile); } catch (_) { /* ignore */ }
  }
}
