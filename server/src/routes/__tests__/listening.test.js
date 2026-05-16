import { describe, it, expect, beforeEach, vi } from "vitest";
import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "../../db/schema.js";

let sqlite, db;

beforeEach(async () => {
  vi.resetModules();

  sqlite = new Database(":memory:");
  sqlite.pragma("foreign_keys = ON");

  // Create all required tables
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
    CREATE TABLE IF NOT EXISTS listening_episodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      audio_url TEXT DEFAULT '',
      transcript TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      duration_seconds INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
  `);

  // Insert test user
  sqlite.prepare("INSERT INTO users (id, name, email, password_hash) VALUES (1, 'Test', 'test@test.com', 'hash')").run();

  // Insert test episodes
  sqlite.prepare(
    "INSERT INTO listening_episodes (id, title, source, audio_url, transcript, level, duration_seconds) VALUES (1, 'Daily News: Climate Change', 'BBC', '/audio/ep1.mp3', 'Climate change is one of the most pressing issues of our time. Scientists warn that rising temperatures could lead to catastrophic consequences. Governments around the world are taking action to reduce carbon emissions.', 'B2', 180)"
  ).run();
  sqlite.prepare(
    "INSERT INTO listening_episodes (id, title, source, audio_url, transcript, level, duration_seconds) VALUES (2, 'The History of Coffee', 'Podcast', '/audio/ep2.mp3', 'Coffee originated in Ethiopia. Legend has it that a goat herder discovered coffee after noticing his goats became energetic after eating coffee berries. From Ethiopia, coffee spread to Yemen and then to the rest of the world.', 'B1', 240)"
  ).run();
  sqlite.prepare(
    "INSERT INTO listening_episodes (id, title, source, audio_url, transcript, level, duration_seconds) VALUES (3, 'Introduction to Machine Learning', 'Tech Talk', '', 'Machine learning is a subset of artificial intelligence. It allows computers to learn from data without being explicitly programmed. There are three main types: supervised learning, unsupervised learning, and reinforcement learning.', 'C1', 300)"
  ).run();

  db = drizzle(sqlite, { schema });

  vi.doMock("../../db/index.js", () => ({
    db,
    schema,
  }));
});

describe("Listening route handlers", () => {
  it("GET /api/listening/episodes returns paginated list", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/episodes" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { query: { page: "1", limit: "10" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg).toHaveProperty("episodes");
    expect(callArg).toHaveProperty("total");
    expect(callArg).toHaveProperty("page");
    expect(callArg.episodes.length).toBe(3);
  });

  it("GET /api/listening/episodes respects pagination limit", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/episodes" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { query: { page: "1", limit: "1" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.episodes.length).toBe(1);
    expect(callArg.total).toBe(3);
  });

  it("GET /api/listening/episodes/:id returns episode detail with sentences", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/episodes/:id" && s.route.methods.get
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
    expect(callArg.episode).toBeTruthy();
    expect(callArg.episode.title).toBe("Daily News: Climate Change");
    expect(callArg.sentences).toBeTruthy();
    expect(callArg.sentences.length).toBeGreaterThan(0);
    // Verify sentences are split from transcript
    expect(Array.isArray(callArg.sentences)).toBe(true);
    const sentence = callArg.sentences[0];
    expect(sentence).toHaveProperty("index");
    expect(sentence).toHaveProperty("text");
  });

  it("GET /api/listening/episodes/:id returns 404 for non-existent episode", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/episodes/:id" && s.route.methods.get
    );

    expect(handler).toBeTruthy();

    const req = { params: { id: "999" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("POST /api/listening/dictation with valid data creates a record", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/dictation" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    // Validation middleware (stack[0]) then handler (stack[1])
    const req = {
      body: { episodeId: 1, sentenceIndex: 0, userInput: "Climate change is the most pressing issue.", correctText: "Climate change is one of the most pressing issues of our time." },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    // Run validation
    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    // Run handler
    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.success).toBe(true);
  });

  it("POST /api/listening/dictation creates a study_sessions record", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/dictation" && s.route.methods.post
    );

    const req = {
      body: { episodeId: 1, sentenceIndex: 1, userInput: "test input", correctText: "Scientists warn that rising temperatures could lead to catastrophic consequences." },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    await handler.route.stack[1].handle(req, res);

    // Verify study session was created
    const sessions = sqlite.prepare(
      "SELECT * FROM study_sessions WHERE user_id = 1 AND module = 'listening'"
    ).all();
    expect(sessions.length).toBeGreaterThan(0);
  });

  it("POST /api/listening/dictation with invalid data returns 400", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/dictation" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    const req = {
      body: { episodeId: "not-a-number", sentenceIndex: "bad", userInput: "", correctText: "" },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  it("POST /api/listening/dictation rejects non-existent episode", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/dictation" && s.route.methods.post
    );

    const req = {
      body: { episodeId: 9999, sentenceIndex: 0, userInput: "test", correctText: "test" },
      userId: 1,
    };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    await handler.route.stack[1].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  it("Episode detail includes transcript split into sentences by boundaries", async () => {
    const { default: router } = await import("../../routes/listening.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/episodes/:id" && s.route.methods.get
    );

    const req = { params: { id: "1" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);

    const callArg = res.json.mock.calls[0][0];
    expect(callArg.sentences.length).toBeGreaterThanOrEqual(3);
    // Check each sentence has proper structure
    for (const s of callArg.sentences) {
      expect(s).toHaveProperty("index");
      expect(s).toHaveProperty("text");
      expect(typeof s.index).toBe("number");
      expect(typeof s.text).toBe("string");
      expect(s.text.length).toBeGreaterThan(0);
    }
    // Verify the sentences are consecutive indices starting from 0
    expect(callArg.sentences[0].index).toBe(0);
    expect(callArg.sentences[1].index).toBe(1);
  });
});
