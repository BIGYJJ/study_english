import { describe, it, expect, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";

// Set up a real in-memory test database with Drizzle
let sqlite, db;

beforeEach(async () => {
  vi.resetModules();

  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

  // Create all tables
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_level TEXT DEFAULT 'B2',
      daily_goal_minutes INTEGER DEFAULT 30,
      daily_new_words INTEGER DEFAULT 20,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      pos TEXT DEFAULT '',
      definition TEXT NOT NULL,
      phonetic TEXT DEFAULT '',
      level TEXT DEFAULT 'B1',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS word_examples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
      sentence TEXT NOT NULL,
      translation TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS user_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
      stage INTEGER DEFAULT 0,
      ease_factor REAL DEFAULT 2.5,
      interval_days INTEGER DEFAULT 0,
      repetitions INTEGER DEFAULT 0,
      next_review_at TEXT DEFAULT (datetime('now')),
      last_review_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Insert test user
  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();

  // Insert test word
  sqlite.prepare("INSERT INTO words (id, word, pos, definition, phonetic, level) VALUES (1, 'test', 'n.', '测试', '/test/', 'B1')").run();
  sqlite.prepare("INSERT INTO word_examples (id, word_id, sentence, translation) VALUES (1, 1, 'This is a test.', '这是一个测试。')").run();
  sqlite.prepare("INSERT INTO user_words (id, user_id, word_id, stage, ease_factor, interval_days, repetitions, next_review_at) VALUES (1, 1, 1, 0, 2.5, 0, 0, datetime('now'))").run();

  db = drizzle(sqlite, { schema });

  // Mock the db module that words.js imports
  vi.doMock("../../db/index.js", () => ({
    db,
    schema,
  }));
});

describe("Words route handlers", () => {
  it("GET /api/words returns paginated list", async () => {
    const { default: router } = await import("../../routes/words.js");

    // Simulate the route handler by calling it directly via the router stack
    const wordListHandler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.get
    );

    expect(wordListHandler).toBeTruthy();

    // Create mock req/res
    const req = { query: { page: "1", limit: "50" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await wordListHandler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();
  });

  it("GET /api/words/review/due returns due cards with examples", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/review/due" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { query: { limit: "20" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg).toHaveProperty("cards");
    expect(callArg).toHaveProperty("total");
    expect(callArg.cards.length).toBeGreaterThan(0);
    // Verify examples are attached (this tests the inArray fix path)
    expect(callArg.cards[0]).toHaveProperty("examples");
  });

  it("POST /api/words/review rejects invalid quality", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/review" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    // quality=5 is caught by zod validation (stack[0])
    const req = { body: { userWordId: 1, quality: 5 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("POST /api/words/review returns 404 for non-existent card", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/review" && s.route.methods.post
    );

    // quality=2 is valid, will pass validation and reach handler (stack[1])
    const req = { body: { userWordId: 999, quality: 2 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    // Validation passed, should have called next
    expect(next).toHaveBeenCalled();
    // And body should be parsed by zod
    expect(req.body.userWordId).toBe(999);
    expect(req.body.quality).toBe(2);

    // Now call the actual handler (stack[1])
    await handler.route.stack[1].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("POST /api/words/review processes valid quality=2 correctly", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/review" && s.route.methods.post
    );

    const req = { body: { userWordId: 1, quality: 2 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.success).toBe(true);
    expect(callArg.intervalDays).toBe(1);
  });

  it("GET /api/words/:id returns word detail with examples", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/:id" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { params: { id: "1" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.word.word).toBe("test");
    expect(callArg.examples.length).toBeGreaterThan(0);
    expect(callArg).toHaveProperty("userWord");
  });

  it("GET /api/words/:id returns 404 for non-existent word", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/:id" && s.route.methods.get
    );

    const req = { params: { id: "999" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
});

// Bug 3 regression: word insertion must work without AI enrichment
describe("Word insertion resilience", () => {
  it("POST /api/words inserts word with autoEnrich=false (no AI dependency)", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.post
    );

    const req = {
      body: { word: "resilient", autoEnrich: false },
      userId: 1,
    };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();
    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();
    const body = res.json.mock.calls[0][0];
    expect(body).toHaveProperty("wordId");
    expect(body.existed).toBe(false);
    expect(body.error).toBeUndefined();
  });

  it("POST /api/words can add same word again without crash", async () => {
    const { default: router } = await import("../../routes/words.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.post
    );

    // First add
    const req1 = { body: { word: "duplicate", autoEnrich: false }, userId: 1 };
    const res1 = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    await handler.route.stack[0].handle(req1, res1, vi.fn());
    await handler.route.stack[1].handle(req1, res1);
    expect(res1.json.mock.calls[0][0].existed).toBe(false);

    // Second add of same word
    const req2 = { body: { word: "duplicate", autoEnrich: false }, userId: 1 };
    const res2 = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    await handler.route.stack[0].handle(req2, res2, vi.fn());
    await handler.route.stack[1].handle(req2, res2);
    const body = res2.json.mock.calls[0][0];
    expect(body.existed).toBe(true);
    expect(body.error).toBeUndefined();
  });
});
