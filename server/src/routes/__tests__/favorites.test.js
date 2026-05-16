import { describe, it, expect, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";
import { eq, and } from "drizzle-orm";

let sqlite, db;

beforeEach(async () => {
  vi.resetModules();

  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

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
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      content TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      word_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS mistakes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      from_text TEXT NOT NULL,
      to_text TEXT NOT NULL,
      source TEXT DEFAULT '',
      review_count INTEGER DEFAULT 0,
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS favorites (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      item_type TEXT NOT NULL,
      item_id INTEGER NOT NULL,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Insert test user
  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();
  // Insert test data
  sqlite.prepare("INSERT INTO words (id, word, pos, definition, phonetic, level) VALUES (1, 'test', 'n.', '测试', '/test/', 'B1')").run();
  sqlite.prepare("INSERT INTO words (id, word, pos, definition, phonetic, level) VALUES (2, 'hello', 'int.', '你好', '/həlo/', 'A1')").run();
  sqlite.prepare("INSERT INTO articles (id, title, source, content, level, word_count) VALUES (1, 'Test Article', 'BBC', 'This is a test article.', 'B1', 5)").run();
  sqlite.prepare("INSERT INTO mistakes (id, user_id, category, from_text, to_text, source) VALUES (1, 1, 'spelling', 'err', 'error', '作文')").run();
  // Insert a pre-existing favorite
  sqlite.prepare("INSERT INTO favorites (id, user_id, item_type, item_id) VALUES (1, 1, 'word', 1)").run();

  db = drizzle(sqlite, { schema });

  vi.doMock("../../db/index.js", () => ({
    db,
    schema,
  }));
});

describe("Favorites route handlers", () => {
  it("GET /api/favorites returns favorites with grouped detail", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg).toHaveProperty("items");
    expect(callArg).toHaveProperty("grouped");
    expect(callArg).toHaveProperty("total");
    expect(callArg.total).toBe(1);
    // Check that word detail was joined
    expect(callArg.items[0].detail).toBeTruthy();
    expect(callArg.items[0].detail.word).toBe("test");
    expect(callArg.grouped.word).toHaveLength(1);
  });

  it("POST /api/favorites/toggle inserts a new favorite", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/toggle" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    const req = { body: { itemType: "article", itemId: 1 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.favorited).toBe(true);
    expect(callArg.id).toBeTruthy();

    // Verify it was actually inserted
    const row = db.select().from(schema.favorites)
      .where(and(
        eq(schema.favorites.userId, 1),
        eq(schema.favorites.itemType, "article"),
        eq(schema.favorites.itemId, 1)
      ))
      .get();
    expect(row).toBeTruthy();
  });

  it("POST /api/favorites/toggle deletes an existing favorite (toggle off)", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/toggle" && s.route.methods.post
    );

    // Toggle off the pre-existing favorite (word id=1)
    const req = { body: { itemType: "word", itemId: 1 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.favorited).toBe(false);
    expect(callArg.id).toBe(1);

    // Verify it was removed
    const row = db.select().from(schema.favorites).where(eq(schema.favorites.id, 1)).get();
    expect(row).toBeUndefined();
  });

  it("POST /api/favorites/toggle returns 400 for missing parameters", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/toggle" && s.route.methods.post
    );

    const req = { body: {}, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("POST /api/favorites/toggle returns 400 for invalid itemType", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/toggle" && s.route.methods.post
    );

    const req = { body: { itemType: "invalid", itemId: 1 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  it("DELETE /api/favorites/:id removes a specific favorite", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/:id" && s.route.methods.delete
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
    expect(callArg.success).toBe(true);

    // Verify it was removed
    const row = db.select().from(schema.favorites).where(eq(schema.favorites.id, 1)).get();
    expect(row).toBeUndefined();
  });

  it("DELETE /api/favorites/:id returns 404 for non-existent favorite", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/:id" && s.route.methods.delete
    );

    const req = { params: { id: "999" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("DELETE /api/favorites/:id returns 404 when trying to delete another user's favorite", async () => {
    const { default: router } = await import("../../routes/favorites.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/:id" && s.route.methods.delete
    );

    // Favorite id=1 belongs to userId=1, try with userId=2
    const req = { params: { id: "1" }, userId: 2 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });
});
