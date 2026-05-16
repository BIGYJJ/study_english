import { describe, it, expect, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import bcrypt from "bcryptjs";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";

// Set JWT_SECRET for token generation in the auth middleware
process.env.JWT_SECRET = "test-settings-secret";

let sqlite, db;

beforeEach(async () => {
  vi.resetModules();

  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

  // Create all tables matching production schema
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_level TEXT DEFAULT 'B2',
      daily_goal_minutes INTEGER DEFAULT 30,
      daily_new_words INTEGER DEFAULT 20,
      deleted_at TEXT,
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
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      content TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      word_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS article_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE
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
    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key TEXT NOT NULL,
      value TEXT NOT NULL
    );
  `);

  // Insert test user with bcrypt-hashed password
  const hash = await bcrypt.hash("testpassword", 10);
  sqlite.prepare(
    "INSERT INTO users (id, name, email, password_hash, target_level, daily_goal_minutes, daily_new_words) VALUES (1, 'Test User', 'test@test.com', ?, 'B2', 30, 20)"
  ).run(hash);

  // Insert test words
  sqlite.prepare(
    "INSERT INTO words (id, word, pos, definition, phonetic, level) VALUES (1, 'meticulous', 'adj.', '一丝不苟的', '/məˈtɪkjələs/', 'B2')"
  ).run();
  sqlite.prepare(
    "INSERT INTO words (id, word, pos, definition, phonetic, level) VALUES (2, 'serendipity', 'n.', '机缘巧合', '/ˌserənˈdɪpəti/', 'C1')"
  ).run();

  // Insert word examples
  sqlite.prepare(
    "INSERT INTO word_examples (word_id, sentence, translation) VALUES (1, 'a meticulous attention to detail', '对细节的一丝不苟')"
  ).run();
  sqlite.prepare(
    "INSERT INTO word_examples (word_id, sentence, translation) VALUES (1, 'a meticulous researcher', '一位一丝不苟的研究者')"
  ).run();

  // Insert user_words
  sqlite.prepare(
    "INSERT INTO user_words (id, user_id, word_id, stage, ease_factor, interval_days, repetitions) VALUES (1, 1, 1, 3, 2.5, 3, 3)"
  ).run();
  sqlite.prepare(
    "INSERT INTO user_words (id, user_id, word_id, stage, ease_factor, interval_days, repetitions) VALUES (2, 1, 2, 0, 2.5, 0, 0)"
  ).run();

  // Insert a mistake
  sqlite.prepare(
    "INSERT INTO mistakes (id, user_id, category, from_text, to_text, source) VALUES (1, 1, 'spelling', 'recieve', 'receive', 'writing')"
  ).run();

  // Insert a study session
  sqlite.prepare(
    "INSERT INTO study_sessions (id, user_id, module, duration_minutes) VALUES (1, 1, 'vocab', 15)"
  ).run();

  // Insert a settings key-value
  sqlite.prepare(
    "INSERT INTO settings (user_id, key, value) VALUES (1, 'theme', 'light')"
  ).run();
  sqlite.prepare(
    "INSERT INTO settings (user_id, key, value) VALUES (1, 'voice_speed', '1.0')"
  ).run();

  db = drizzle(sqlite, { schema });

  // Mock the db module
  vi.doMock("../../db/index.js", () => ({
    db,
    schema,
  }));
});

// Helper: find a handler in the router stack
function findHandler(router, method, path) {
  const layer = router.stack.find(
    (s) => s.route && s.route.path === path && s.route.methods[method]
  );
  if (!layer) return null;
  // Return the actual handler (skip zod validate middleware if present)
  const handlers = layer.route.stack;
  // Find the handler that isn't the validate middleware
  for (const h of handlers) {
    if (h.name !== "<anonymous>" || h.handle.length <= 2) {
      // This is likely the actual route handler (has 2 params: req, res)
      if (h.handle) return h.handle;
    }
  }
  // Fallback: return the last handler
  return handlers[handlers.length - 1].handle;
}

// Helper: find all handlers in order for a route
function getHandlers(router, method, path) {
  const layer = router.stack.find(
    (s) => s.route && s.route.path === path && s.route.methods[method]
  );
  if (!layer) return [];
  return layer.route.stack.map((s) => s.handle);
}

describe("Settings routes", () => {
  // ── 1. GET /api/settings/profile ──
  it("GET /api/settings/profile returns user profile and settings", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "get", "/profile");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.profile).toBeDefined();
    expect(data.profile.name).toBe("Test User");
    expect(data.profile.email).toBe("test@test.com");
    expect(data.profile.targetLevel).toBe("B2");
    expect(data.profile.dailyGoalMinutes).toBe(30);
    expect(data.profile.dailyNewWords).toBe(20);
    expect(data.settings).toBeDefined();
    expect(data.settings.theme).toBe("light");
    expect(data.settings.voice_speed).toBe("1.0");
  });

  // ── 2. PUT /api/settings/profile ──
  it("PUT /api/settings/profile updates user profile fields", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "put", "/profile");
    expect(handlers.length).toBeGreaterThan(0);

    // Call validation middleware first
    const validateMw = handlers[0];
    const req = {
      body: { name: "New Name", targetLevel: "C1", dailyGoalMinutes: 60, dailyNewWords: 30 },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await validateMw(req, res, next);
    expect(next).toHaveBeenCalled();

    // Now call the actual handler
    await handlers[1](req, res);
    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.profile.name).toBe("New Name");
    expect(data.profile.targetLevel).toBe("C1");
    expect(data.profile.dailyGoalMinutes).toBe(60);
    expect(data.profile.dailyNewWords).toBe(30);
  });

  // ── 3. PUT /api/settings/password — wrong current password fails ──
  it("PUT /api/settings/password rejects wrong current_password", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "put", "/password");
    expect(handlers.length).toBeGreaterThan(0);

    const req = {
      body: { currentPassword: "wrongpassword", newPassword: "newpass123" },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    // Validation middleware
    await handlers[0](req, res, next);
    expect(next).toHaveBeenCalled();

    // Actual handler
    await handlers[1](req, res);
    expect(res.status).toHaveBeenCalledWith(401);
    expect(res.json).toHaveBeenCalledWith({ error: "当前密码不正确" });
  });

  // ── 4. PUT /api/settings/password — correct password succeeds ──
  it("PUT /api/settings/password changes password with correct current_password", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "put", "/password");
    expect(handlers.length).toBeGreaterThan(0);

    const req = {
      body: { currentPassword: "testpassword", newPassword: "newpass123456" },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handlers[0](req, res, next);
    expect(next).toHaveBeenCalled();

    await handlers[1](req, res);
    expect(res.json).toHaveBeenCalledWith({ success: true });

    // Verify password was actually changed
    const user = sqlite.prepare("SELECT password_hash FROM users WHERE id = 1").get();
    const valid = await bcrypt.compare("newpass123456", user.password_hash);
    expect(valid).toBe(true);
  });

  // ── 5. GET /api/settings/preferences ──
  it("GET /api/settings/preferences returns all key-value settings", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "get", "/preferences");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.preferences).toBeDefined();
    expect(data.preferences.theme).toBe("light");
    expect(data.preferences.voice_speed).toBe("1.0");
  });

  // ── 6. PUT /api/settings/preferences — bulk update ──
  it("PUT /api/settings/preferences bulk updates settings", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "put", "/preferences");
    expect(handlers.length).toBeGreaterThan(0);

    const req = {
      body: {
        theme: "dark",
        voice_speed: "1.5",
        voice_accent: "UK",
        ai_provider: "openai",
      },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handlers[0](req, res, next);
    expect(next).toHaveBeenCalled();

    await handlers[1](req, res);

    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.preferences.theme).toBe("dark");
    expect(data.preferences.voice_speed).toBe("1.5");
    expect(data.preferences.voice_accent).toBe("UK");
    expect(data.preferences.ai_provider).toBe("openai");
  });

  // ── 7. GET /api/settings/export — returns all user data as JSON ──
  it("GET /api/settings/export returns all user data as JSON", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "get", "/export");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.profile).toBeDefined();
    expect(data.profile.name).toBe("Test User");
    expect(data.words).toBeDefined();
    expect(data.words.length).toBe(2);
    expect(data.mistakes).toBeDefined();
    expect(data.mistakes.length).toBe(1);
    expect(data.studySessions).toBeDefined();
    expect(data.studySessions.length).toBe(1);
    expect(data.settings).toBeDefined();
    // Verify word examples are included
    const meticulousWord = data.words.find((w) => w.word === "meticulous");
    expect(meticulousWord).toBeDefined();
    expect(meticulousWord.examples).toBeDefined();
    expect(meticulousWord.examples.length).toBe(2);
  });

  // ── 8. POST /api/settings/delete-account — soft delete ──
  it("POST /api/settings/delete-account performs soft delete", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "post", "/delete-account");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.json).toHaveBeenCalled();
    const data = res.json.mock.calls[0][0];
    expect(data.message).toBeDefined();

    // Verify deleted_at was set
    const user = sqlite.prepare("SELECT deleted_at FROM users WHERE id = 1").get();
    expect(user.deleted_at).toBeTruthy();
    expect(user.deleted_at).not.toBeNull();
  });

  // ── 9. POST /api/settings/export-anki — CSV format ──
  it("POST /api/settings/export-anki returns CSV with correct columns", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "post", "/export-anki");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      setHeader: vi.fn(),
      send: vi.fn(),
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.setHeader).toHaveBeenCalledWith(
      "Content-Type",
      "text/csv; charset=utf-8"
    );
    expect(res.setHeader).toHaveBeenCalledWith(
      "Content-Disposition",
      "attachment; filename=lumen-anki-export.csv"
    );
    expect(res.send).toHaveBeenCalled();

    const csv = res.send.mock.calls[0][0];
    expect(csv).toContain("Word,Definition,Phonetic,POS,Examples,Stage");
    expect(csv).toContain("meticulous");
    expect(csv).toContain("一丝不苟的");
    expect(csv).toContain("/məˈtɪkjələs/");
    expect(csv).toContain("adj.");
    // Examples should be joined by " | "
    expect(csv).toContain("a meticulous attention to detail | a meticulous researcher");
    expect(csv).toContain("Stage 3");
  });

  // ── 10. GET /api/settings/profile — returns 404 for deleted user ──
  it("GET /api/settings/profile returns 404 for soft-deleted user", async () => {
    // Soft-delete the user first
    sqlite.prepare("UPDATE users SET deleted_at = datetime('now') WHERE id = 1").run();

    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "get", "/profile");
    expect(handlers.length).toBeGreaterThan(0);

    const req = { userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handlers[handlers.length - 1](req, res);

    expect(res.status).toHaveBeenCalledWith(404);
  });

  // ── 11. PUT /api/settings/password — rejects short new password ──
  it("PUT /api/settings/password rejects new password without digit/letter", async () => {
    const { default: router } = await import("../../routes/settings.js");

    const handlers = getHandlers(router, "put", "/password");
    expect(handlers.length).toBeGreaterThan(0);

    const req = {
      body: { currentPassword: "testpassword", newPassword: "short" },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handlers[0](req, res, next);
    // Validation should fail without calling next
    expect(res.status).toHaveBeenCalledWith(400);
  });
});
