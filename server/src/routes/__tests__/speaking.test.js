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

  // Create all tables needed for speaking tests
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
    CREATE TABLE IF NOT EXISTS speaking_scenarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      context_prompt TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS speaking_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scenario_id INTEGER NOT NULL REFERENCES speaking_scenarios(id),
      score INTEGER DEFAULT 0,
      feedback TEXT DEFAULT '',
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

  // Insert test scenarios
  sqlite.prepare("INSERT INTO speaking_scenarios (id, title, description, context_prompt, level) VALUES (1, 'Cafe', 'Order at a cafe', 'You are a barista. Greet the customer.', 'A2')").run();
  sqlite.prepare("INSERT INTO speaking_scenarios (id, title, description, context_prompt, level) VALUES (2, 'Interview', 'Job interview', 'You are an interviewer for a tech company.', 'B2')").run();

  // Mock AI functions
  vi.doMock("../../lib/ai.js", () => ({
    roleplayReply: vi.fn().mockResolvedValue({
      reply: "Good morning! What can I get for you today?",
      correction: null,
    }),
    scoreSpeech: vi.fn().mockResolvedValue({
      score: 85,
      pronunciation: 80,
      fluency: 85,
      vocabulary: 90,
      completeness: 85,
      feedback: "你的表现很好！继续保持练习，注意个别单词的发音。",
    }),
    isAIConfigured: vi.fn().mockReturnValue(true),
  }));

  db = drizzle(sqlite, { schema });

  // Mock the db module that routes import
  vi.doMock("../../db/index.js", () => ({
    db,
    schema,
  }));
});

describe("Speaking route handlers", () => {
  // 1. GET /api/speaking/scenarios — list all scenarios
  it("GET /api/speaking/scenarios returns all scenarios", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/scenarios" && s.route.methods.get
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
    expect(callArg).toHaveProperty("scenarios");
    expect(callArg.scenarios.length).toBe(2);
    expect(callArg.scenarios[0].title).toBe("Cafe");
  });

  // 2. GET /api/speaking/scenarios/:id — scenario detail
  it("GET /api/speaking/scenarios/:id returns scenario detail", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/scenarios/:id" && s.route.methods.get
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
    expect(callArg.title).toBe("Cafe");
    expect(callArg.level).toBe("A2");
  });

  // 3. GET /api/speaking/scenarios/:id — 404 for non-existent scenario
  it("GET /api/speaking/scenarios/:id returns 404 for non-existent scenario", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/scenarios/:id" && s.route.methods.get
    );

    const req = { params: { id: "999" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  // 4. POST /api/speaking/sessions — start session, returns AI greeting
  it("POST /api/speaking/sessions starts a session with AI greeting", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    const req = { body: { scenarioId: 1 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    // First middleware = validation (stack[0])
    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    // Second middleware = handler (stack[1])
    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg).toHaveProperty("sessionId");
    expect(callArg).toHaveProperty("greeting");
    expect(callArg.greeting).toBeTruthy();
  });

  // 5. POST /api/speaking/sessions — rejects invalid scenarioId (validation)
  it("POST /api/speaking/sessions rejects invalid scenarioId", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions" && s.route.methods.post
    );

    const req = { body: { scenarioId: 0 }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    await handler.route.stack[0].handle(req, res, next);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(next).not.toHaveBeenCalled();
  });

  // 6. POST /api/speaking/sessions/:id/message — send message, get AI reply
  it("POST /api/speaking/sessions/:id/message returns AI reply", async () => {
    // Pre-create a session
    sqlite.prepare("INSERT INTO speaking_sessions (id, user_id, scenario_id) VALUES (1, 1, 1)").run();

    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/message" && s.route.methods.post
    );

    expect(handler).toBeTruthy();

    const req = { params: { id: "1" }, body: { text: "I'd like a coffee please." }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    // validation middleware
    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    // handler
    await handler.route.stack[1].handle(req, res);
    expect(res.json).toHaveBeenCalled();

    const callArg = res.json.mock.calls[0][0];
    expect(callArg).toHaveProperty("reply");
    expect(callArg.reply).toBeTruthy();
    expect(callArg).toHaveProperty("correction");
  });

  // 7. POST /api/speaking/sessions/:id/message — 404 for non-existent session
  it("POST /api/speaking/sessions/:id/message returns 404 for non-existent session", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/message" && s.route.methods.post
    );

    const req = { params: { id: "999" }, body: { text: "Hello" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };
    const next = vi.fn();

    // validation middleware
    await handler.route.stack[0].handle(req, res, next);
    expect(next).toHaveBeenCalled();

    // handler
    await handler.route.stack[1].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  // 8. POST /api/speaking/sessions/:id/end — end session, score and save
  it("POST /api/speaking/sessions/:id/end ends session with scoring", async () => {
    // Pre-create a session
    sqlite.prepare("INSERT INTO speaking_sessions (id, user_id, scenario_id) VALUES (1, 1, 1)").run();

    const { scoreSpeech } = await import("../../lib/ai.js");

    const { default: router } = await import("../../routes/speaking.js");

    // First send a message to populate history
    const msgHandler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/message" && s.route.methods.post
    );
    expect(msgHandler).toBeTruthy();

    const msgReq = { params: { id: "1" }, body: { text: "I'd like a coffee please." }, userId: 1 };
    const msgRes = { json: vi.fn(), status: vi.fn().mockReturnThis() };
    const msgNext = vi.fn();

    await msgHandler.route.stack[0].handle(msgReq, msgRes, msgNext);
    expect(msgNext).toHaveBeenCalled();
    await msgHandler.route.stack[1].handle(msgReq, msgRes);
    expect(msgRes.json).toHaveBeenCalled();

    // Now end the session
    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/end" && s.route.methods.post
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
    expect(callArg).toHaveProperty("score");
    expect(callArg).toHaveProperty("pronunciation");
    expect(callArg).toHaveProperty("fluency");
    expect(callArg).toHaveProperty("vocabulary");
    expect(callArg).toHaveProperty("completeness");
    expect(callArg).toHaveProperty("feedback");
    expect(callArg.score).toBeGreaterThan(0);

    // Verify session was updated with score
    const session = sqlite.prepare("SELECT * FROM speaking_sessions WHERE id = 1").get();
    expect(session.score).toBe(85);
    expect(session.feedback).toBeTruthy();

    // Verify study_sessions record was created
    const studySession = sqlite.prepare("SELECT * FROM study_sessions WHERE user_id = 1 AND module = 'speaking'").get();
    expect(studySession).toBeTruthy();
  });

  // 9. POST /api/speaking/sessions/:id/end — 404 for non-existent session
  it("POST /api/speaking/sessions/:id/end returns 404 for non-existent session", async () => {
    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/end" && s.route.methods.post
    );

    const req = { params: { id: "999" }, userId: 1 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  // 10. POST /api/speaking/sessions/:id/end — 403 for wrong user
  it("POST /api/speaking/sessions/:id/end denies access for wrong user", async () => {
    // Pre-create a session owned by user 1
    sqlite.prepare("INSERT INTO speaking_sessions (id, user_id, scenario_id) VALUES (1, 1, 1)").run();

    const { default: router } = await import("../../routes/speaking.js");

    const handler = router.stack.find(
      (s) => s.route && s.route.path === "/sessions/:id/end" && s.route.methods.post
    );

    const req = { params: { id: "1" }, userId: 999 };
    const res = {
      json: vi.fn(),
      status: vi.fn().mockReturnThis(),
    };

    await handler.route.stack[0].handle(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });
});
