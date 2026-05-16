// Bug 3 regression tests: AI enrichment must never block word insertion
import { describe, it, expect, vi, beforeEach } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";

let sqlite, db;

beforeEach(async () => {
  vi.resetModules();

  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL, target_level TEXT DEFAULT 'B2', daily_goal_minutes INTEGER DEFAULT 30,
      daily_new_words INTEGER DEFAULT 20, created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT, word TEXT NOT NULL, pos TEXT DEFAULT '',
      definition TEXT NOT NULL, phonetic TEXT DEFAULT '', level TEXT DEFAULT 'B1',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS word_examples (
      id INTEGER PRIMARY KEY AUTOINCREMENT, word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
      sentence TEXT NOT NULL, translation TEXT DEFAULT ''
    );
    CREATE TABLE IF NOT EXISTS user_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT, user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE, stage INTEGER DEFAULT 0,
      ease_factor REAL DEFAULT 2.5, interval_days INTEGER DEFAULT 0, repetitions INTEGER DEFAULT 0,
      next_review_at TEXT DEFAULT (datetime('now')), last_review_at TEXT, created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();
  db = drizzle(sqlite, { schema });
  vi.doMock("../../db/index.js", () => ({ db, schema }));
});

// Helper: mock AI module with controlled returns
async function testAddWord(aiMocks, opts = {}) {
  const { explainReturns, examplesReturns, isConfigured = true } = aiMocks;

  vi.doMock("../../lib/ai.js", () => ({
    explainWord: vi.fn().mockResolvedValue(explainReturns),
    generateExamples: vi.fn().mockResolvedValue(examplesReturns),
    isAIConfigured: vi.fn().mockReturnValue(isConfigured),
  }));

  const { default: router } = await import("../../routes/words.js");
  const handler = router.stack.find(
    (s) => s.route && s.route.path === "/" && s.route.methods.post
  );

  const req = {
    body: { word: opts.word || "testword", autoEnrich: opts.autoEnrich !== false },
    userId: 1,
  };
  const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
  const next = vi.fn();

  await handler.route.stack[0].handle(req, res, next);
  await handler.route.stack[1].handle(req, res);
  return { res, json: res.json.mock.calls[0]?.[0] };
}

describe("Bug 3: AI failure must never break add-word", () => {
  it("A: generateExamples returns error object → word still inserts, warning present", async () => {
    const { json } = await testAddWord({
      explainReturns: { definition_cn: "短暂的", pos: "adj.", phonetic: "/ɪˈfemərəl/" },
      examplesReturns: { error: "AI 返回格式异常：无法解析 JSON" },
    });

    expect(json).toHaveProperty("wordId");
    expect(json.error).toBeUndefined();
    expect(json.warnings).toBeDefined();
    expect(json.warnings.length).toBeGreaterThan(0);
    expect(json.warnings.some((w) => w.includes("example"))).toBe(true);
  });

  it("B: explainWord returns undefined → word inserts with fallback, warning present", async () => {
    const { json } = await testAddWord({
      explainReturns: undefined,
      examplesReturns: [],
    });

    expect(json).toHaveProperty("wordId");
    expect(json.error).toBeUndefined();
    // Should fall back to word itself as definition
    expect(json.warnings).toBeDefined();
    expect(json.warnings.some((w) => w.includes("explain") || w.includes("释义"))).toBe(true);
  });

  it("C: both AI calls fail → word still inserts, two warnings", async () => {
    const { json } = await testAddWord({
      explainReturns: { error: "AI timeout" },
      examplesReturns: { error: "AI timeout" },
    });

    expect(json).toHaveProperty("wordId");
    expect(json.error).toBeUndefined();
    expect(json.warnings).toBeDefined();
    expect(json.warnings.length).toBeGreaterThanOrEqual(2);
  });
});
