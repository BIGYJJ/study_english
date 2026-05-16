import { describe, it, expect, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";

let sqlite, db;

beforeEach(async () => {
  vi.resetModules();
  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, target_level TEXT DEFAULT 'B2', daily_goal_minutes INTEGER DEFAULT 30, daily_new_words INTEGER DEFAULT 20, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS articles (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT NOT NULL, source TEXT DEFAULT '', content TEXT NOT NULL, level TEXT DEFAULT 'B1', word_count INTEGER DEFAULT 0, created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS words (id INTEGER PRIMARY KEY AUTOINCREMENT, word TEXT NOT NULL, pos TEXT DEFAULT '', definition TEXT NOT NULL, phonetic TEXT DEFAULT '', level TEXT DEFAULT 'B1', created_at TEXT DEFAULT (datetime('now')));
    CREATE TABLE IF NOT EXISTS article_words (id INTEGER PRIMARY KEY AUTOINCREMENT, article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE, word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE);
  `);
  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();
  sqlite.prepare("INSERT INTO articles (id, title, source, content, level, word_count) VALUES (1, 'Test', 'BBC', 'Hello world.', 'B1', 2)").run();
  db = drizzle(sqlite, { schema });
  vi.doMock("../../db/index.js", () => ({ db, schema }));
});

describe("Articles route handlers", () => {
  it("GET /api/articles returns paginated list", async () => {
    const { default: router } = await import("../../routes/articles.js");
    const handler = router.stack.find(s => s.route && s.route.path === "/" && s.route.methods.get);
    const req = { query: { page: "1", limit: "20" }, userId: 1 };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.json.mock.calls[0][0]).toHaveProperty("articles");
  });

  it("GET /api/articles/:id returns article detail", async () => {
    const { default: router } = await import("../../routes/articles.js");
    const handler = router.stack.find(s => s.route && s.route.path === "/:id" && s.route.methods.get);
    const req = { params: { id: "1" }, userId: 1 };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.json.mock.calls[0][0]).toHaveProperty("article");
  });

  it("GET /api/articles/:id returns 404 for non-existent", async () => {
    const { default: router } = await import("../../routes/articles.js");
    const handler = router.stack.find(s => s.route && s.route.path === "/:id" && s.route.methods.get);
    const req = { params: { id: "999" }, userId: 1 };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("POST /api/articles creates article", async () => {
    const { default: router } = await import("../../routes/articles.js");
    const handler = router.stack.find(s => s.route && s.route.path === "/" && s.route.methods.post);
    const req = { body: { title: "New", content: "Content here.", level: "B2", source: "" }, userId: 1 };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    const next = vi.fn();
    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();
    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();
    expect(res.json.mock.calls[0][0]).toHaveProperty("id");
  });
});
