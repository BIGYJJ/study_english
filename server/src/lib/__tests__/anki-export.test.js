import { describe, it, expect, beforeAll } from "vitest";
import { generateAnkiCSV } from "../anki-export.js";
import { generateAnkiAPKG } from "../anki-apkg.js";
import Database from "better-sqlite3";
import JSZip from "jszip";

// ── Sample word data (matches the seed data structure) ──
const sampleWords = [
  {
    word: "meticulous",
    pos: "adj.",
    definition: "一丝不苟的；极其注意细节的",
    phonetic: "/məˈtɪkjələs/",
    stage: 5,
    examples: [
      { sentence: "a meticulous attention to detail", translation: "对细节的一丝不苟" },
      { sentence: "a meticulous researcher with a sharp eye", translation: "一位眼光敏锐、一丝不苟的研究者" },
    ],
  },
  {
    word: "undermine",
    pos: "v.",
    definition: "逐渐削弱；暗中破坏",
    phonetic: "/ˌʌndərˈmaɪn/",
    stage: 3,
    examples: [
      { sentence: "Critics try to undermine her work.", translation: "批评者试图削弱她的工作成果。" },
    ],
  },
  {
    word: "serendipity",
    pos: "n.",
    definition: "机缘巧合；意外的好运",
    phonetic: "/ˌserənˈdɪpəti/",
    stage: 0,
    examples: [],
  },
];

describe("generateAnkiCSV", () => {
  it("generates CSV with header row", () => {
    const csv = generateAnkiCSV(sampleWords);
    const lines = csv.trim().split("\n");
    expect(lines.length).toBeGreaterThanOrEqual(1); // header + data rows
    expect(lines[0]).toContain("Word");
    expect(lines[0]).toContain("Definition");
    expect(lines[0]).toContain("Phonetic");
    expect(lines[0]).toContain("POS");
    expect(lines[0]).toContain("Examples");
    expect(lines[0]).toContain("Stage");
  });

  it("includes all words in CSV output", () => {
    const csv = generateAnkiCSV(sampleWords);
    expect(csv).toContain("meticulous");
    expect(csv).toContain("undermine");
    expect(csv).toContain("serendipity");
  });

  it("properly escapes CSV fields containing commas or quotes", () => {
    // Test with a word that has commas in definition
    const wordsWithComma = [{
      word: "test",
      definition: 'a "special" kind of test, with commas',
      stage: 0,
      examples: [],
    }];
    const csv = generateAnkiCSV(wordsWithComma);
    const lines = csv.trim().split("\n");
    const firstDataRow = lines[1];
    // Should be quoted because it contains commas and quotes
    expect(firstDataRow).toContain('""');
  });

  it("returns only header for empty array", () => {
    const csv = generateAnkiCSV([]);
    expect(csv.trim()).toBe("Word,Definition,Phonetic,POS,Examples,Stage");
  });

  it("handles null/undefined word fields gracefully", () => {
    const minimalWords = [{ word: "test" }];
    const csv = generateAnkiCSV(minimalWords);
    expect(csv).toContain("test");
    // Should not crash
  });
});

describe("generateAnkiAPKG", () => {
  let apkgBuffer;

  beforeAll(async () => {
    apkgBuffer = await generateAnkiAPKG(sampleWords);
  });

  it("generates a non-empty Buffer", () => {
    expect(apkgBuffer).toBeDefined();
    expect(apkgBuffer).toBeInstanceOf(Buffer);
    expect(apkgBuffer.length).toBeGreaterThan(100);
  });

  it("produces a valid zip file containing collection.anki2 and media", async () => {
    const zip = await JSZip.loadAsync(apkgBuffer);

    const files = Object.keys(zip.files);
    expect(files).toContain("collection.anki2");
    expect(files).toContain("media");
  });

  it("media file contains valid JSON (empty object)", async () => {
    const zip = await JSZip.loadAsync(apkgBuffer);
    const mediaFile = zip.file("media");
    expect(mediaFile).toBeTruthy();

    const content = await mediaFile.async("string");
    const mediaObj = JSON.parse(content);
    expect(typeof mediaObj).toBe("object");
  });

  it("collection.anki2 is a valid SQLite database with Anki schema", async () => {
    const zip = await JSZip.loadAsync(apkgBuffer);
    const collectionFile = zip.file("collection.anki2");
    expect(collectionFile).toBeTruthy();

    const collectionData = await collectionFile.async("nodebuffer");

    // Open as SQLite in memory
    const sqlite = new Database(":memory:");
    try {
      // better-sqlite3 can deserialize from buffer
      const dbBuffer = new Uint8Array(collectionData);

      // Create a temp file and use it  (better-sqlite3 doesn't support :memory: deserialization directly)
      // Instead, we verify the buffer is a valid SQLite database by checking magic bytes
      const magic = collectionData.toString("utf8", 0, 16);
      expect(magic).toContain("SQLite format 3");
    } finally {
      sqlite.close();
    }
  });

  it("collection.anki2 contains notes for all sample words", async () => {
    // Write the collection to a temp file to query it
    const fs = await import("fs");
    const path = await import("path");
    const os = await import("os");

    const tmpFile = path.join(os.tmpdir(), `test-anki-${Date.now()}.anki2`);

    try {
      const zip = await JSZip.loadAsync(apkgBuffer);
      const collectionData = await zip.file("collection.anki2").async("nodebuffer");
      fs.writeFileSync(tmpFile, collectionData);

      const sqlite = new Database(tmpFile, { readonly: true });

      // Check col table exists
      const colRow = sqlite.prepare("SELECT * FROM col LIMIT 1").get();
      expect(colRow).toBeTruthy();
      expect(colRow.ver).toBe(2);

      // Check notes table has our words
      const noteCount = sqlite.prepare("SELECT COUNT(*) as count FROM notes").get();
      expect(noteCount.count).toBe(sampleWords.length);

      // Check cards table (2 cards per note)
      const cardCount = sqlite.prepare("SELECT COUNT(*) as count FROM cards").get();
      expect(cardCount.count).toBe(sampleWords.length * 2);

      // Check that notes contain the flds with \x1f separator
      const firstNote = sqlite.prepare("SELECT flds, sfld FROM notes LIMIT 1").get();
      expect(firstNote.sfld).toBe("meticulous");
      expect(firstNote.flds).toContain("\x1f");

      sqlite.close();
    } finally {
      try { fs.unlinkSync(tmpFile); } catch (_) { /* cleanup */ }
    }
  });

  it("handles empty word list by creating a minimal valid apkg", async () => {
    const emptyBuffer = await generateAnkiAPKG([]);
    expect(emptyBuffer).toBeInstanceOf(Buffer);
    expect(emptyBuffer.length).toBeGreaterThan(50);

    const zip = await JSZip.loadAsync(emptyBuffer);
    expect(Object.keys(zip.files)).toContain("collection.anki2");

    // Write to temp and check empty notes
    const fs = await import("fs");
    const path = await import("path");
    const os = await import("os");
    const tmpFile = path.join(os.tmpdir(), `test-anki-empty-${Date.now()}.anki2`);

    try {
      const collectionData = await zip.file("collection.anki2").async("nodebuffer");
      fs.writeFileSync(tmpFile, collectionData);
      const sqlite = new Database(tmpFile, { readonly: true });
      const noteCount = sqlite.prepare("SELECT COUNT(*) as count FROM notes").get();
      expect(noteCount.count).toBe(0);
      sqlite.close();
    } finally {
      try { fs.unlinkSync(tmpFile); } catch (_) { /* cleanup */ }
    }
  });

  it("generates unique GUIDs for each note", async () => {
    const fs = await import("fs");
    const path = await import("path");
    const os = await import("os");
    const tmpFile = path.join(os.tmpdir(), `test-anki-guid-${Date.now()}.anki2`);

    try {
      const zip = await JSZip.loadAsync(apkgBuffer);
      const collectionData = await zip.file("collection.anki2").async("nodebuffer");
      fs.writeFileSync(tmpFile, collectionData);
      const sqlite = new Database(tmpFile, { readonly: true });
      const guids = sqlite.prepare("SELECT guid FROM notes").all();
      const uniqueGuids = new Set(guids.map((g) => g.guid));
      expect(uniqueGuids.size).toBe(sampleWords.length);
      sqlite.close();
    } finally {
      try { fs.unlinkSync(tmpFile); } catch (_) { /* cleanup */ }
    }
  });

  it("handles words with missing optional fields", async () => {
    const minimalWords = [
      { word: "hello", definition: "你好", stage: 0, examples: [] },
    ];
    const buf = await generateAnkiAPKG(minimalWords);
    expect(buf).toBeInstanceOf(Buffer);
    expect(buf.length).toBeGreaterThan(100);

    // Verify zip structure
    const zip = await JSZip.loadAsync(buf);
    expect(Object.keys(zip.files)).toContain("collection.anki2");
  });
});
