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
    CREATE TABLE IF NOT EXISTS users (id INTEGER PRIMARY KEY AUTOINCREMENT, name TEXT NOT NULL, email TEXT NOT NULL UNIQUE, password_hash TEXT NOT NULL, target_level TEXT DEFAULT 'B2', daily_goal_minutes INTEGER DEFAULT 30, daily_new_words INTEGER DEFAULT 20, created_at TEXT DEFAULT (datetime('now')));
  `);
  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();
  db = drizzle(sqlite, { schema });
  vi.doMock("../../db/index.js", () => ({ db, schema }));
});

describe("POST /api/log/client-error", () => {
  it("accepts valid client error report", async () => {
    const { default: router } = await import("../../routes/client-error.js");
    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.post
    );
    expect(handler).toBeTruthy();

    const req = {
      body: { message: "Uncaught TypeError", stack: "at foo.js:10", location: "#/vocab" },
      userId: 1,
    };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();
    await handler.route.stack[1].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith({ ok: true });
  });

  it("rejects missing message", async () => {
    const { default: router } = await import("../../routes/client-error.js");
    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/" && s.route.methods.post
    );

    const req = { body: {}, userId: 1 };
    const res = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });
});
