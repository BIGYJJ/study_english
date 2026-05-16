// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { startSpeakingSessionSchema, sendSpeakingMessageSchema } from "../lib/validation.js";
import { roleplayReply, scoreSpeech, isAIConfigured } from "../lib/ai.js";
import { eq, and } from "drizzle-orm";
import { logger } from "../lib/logger.js";

const router = Router();

// In-memory store for session conversation history (ephemeral)
// Key: sessionId, Value: array of { role: "user"|"ai", text: string }
const sessionMessages = new Map();

// GET /api/speaking/scenarios — list all scenarios
router.get("/scenarios", (req, res) => {
  try {
    const scenarios = db
      .select()
      .from(schema.speakingScenarios)
      .orderBy(schema.speakingScenarios.id)
      .all();

    res.json({ scenarios });
  } catch (err) {
    logger.error({ err }, "get speaking scenarios error");
    res.status(500).json({ error: "获取口语场景失败" });
  }
});

// GET /api/speaking/scenarios/:id — scenario detail
router.get("/scenarios/:id", (req, res) => {
  try {
    const scenario = db
      .select()
      .from(schema.speakingScenarios)
      .where(eq(schema.speakingScenarios.id, parseInt(req.params.id)))
      .get();

    if (!scenario) return res.status(404).json({ error: "场景不存在" });

    res.json(scenario);
  } catch (err) {
    logger.error({ err }, "get speaking scenario error");
    res.status(500).json({ error: "获取场景详情失败" });
  }
});

// POST /api/speaking/sessions — start a new session
router.post("/sessions", validate(startSpeakingSessionSchema), async (req, res) => {
  try {
    const { scenarioId } = req.body;

    const scenario = db
      .select()
      .from(schema.speakingScenarios)
      .where(eq(schema.speakingScenarios.id, scenarioId))
      .get();

    if (!scenario) return res.status(404).json({ error: "场景不存在" });

    // Insert the session record
    const result = db
      .insert(schema.speakingSessions)
      .values({
        userId: req.userId,
        scenarioId,
      })
      .run();

    const sessionId = result.lastInsertRowid;

    // Initialize message history
    sessionMessages.set(sessionId, []);

    // Generate AI greeting
    let greeting = "Hello! Let's start our conversation.";
    if (isAIConfigured()) {
      try {
        const aiResult = await roleplayReply(scenario.contextPrompt, "Hello", []);
        greeting = aiResult.reply || greeting;
      } catch (aiErr) {
        logger.warn({ err: aiErr }, "AI greeting failed, using default");
      }
    }

    // Store greeting in history
    sessionMessages.get(sessionId).push({ role: "ai", text: greeting });

    res.json({
      sessionId,
      scenarioId,
      greeting,
      scenarioTitle: scenario.title,
    });
  } catch (err) {
    logger.error({ err }, "start speaking session error");
    res.status(500).json({ error: "创建口语会话失败" });
  }
});

// POST /api/speaking/sessions/:id/message — send a message
router.post("/sessions/:id/message", validate(sendSpeakingMessageSchema), async (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);
    const { text } = req.body;

    const session = db
      .select()
      .from(schema.speakingSessions)
      .where(
        and(
          eq(schema.speakingSessions.id, sessionId),
          eq(schema.speakingSessions.userId, req.userId)
        )
      )
      .get();

    if (!session) return res.status(404).json({ error: "会话不存在" });

    const scenario = db
      .select()
      .from(schema.speakingScenarios)
      .where(eq(schema.speakingScenarios.id, session.scenarioId))
      .get();

    if (!scenario) return res.status(404).json({ error: "场景不存在" });

    // Get or initialize history
    const history = sessionMessages.get(sessionId) || [];

    // Add user message to history
    history.push({ role: "user", text });

    // Get AI reply
    let reply = "I see. That's interesting!";
    let correction = null;

    if (isAIConfigured()) {
      try {
        const aiResult = await roleplayReply(scenario.contextPrompt, text, history);
        reply = aiResult.reply || reply;
        correction = aiResult.correction || null;
      } catch (aiErr) {
        logger.warn({ err: aiErr }, "AI reply failed, using default");
      }
    }

    // Add AI reply to history
    history.push({ role: "ai", text: reply });
    sessionMessages.set(sessionId, history);

    res.json({
      reply,
      correction,
    });
  } catch (err) {
    logger.error({ err }, "send speaking message error");
    res.status(500).json({ error: "发送消息失败" });
  }
});

// POST /api/speaking/sessions/:id/end — end session with scoring
router.post("/sessions/:id/end", async (req, res) => {
  try {
    const sessionId = parseInt(req.params.id);

    const session = db
      .select()
      .from(schema.speakingSessions)
      .where(eq(schema.speakingSessions.id, sessionId))
      .get();

    if (!session) return res.status(404).json({ error: "会话不存在" });

    // Horizontal auth: ensure session belongs to user
    if (session.userId !== req.userId) {
      return res.status(403).json({ error: "无权访问此会话" });
    }

    const scenario = db
      .select()
      .from(schema.speakingScenarios)
      .where(eq(schema.speakingScenarios.id, session.scenarioId))
      .get();

    // Build transcript from history (or empty if no history)
    const history = sessionMessages.get(sessionId) || [];
    const transcript = history
      .map((h) => `${h.role === "user" ? "User" : "AI"}: ${h.text}`)
      .join("\n");

    // Default scores if AI is not configured
    let scores = {
      score: 70,
      pronunciation: 70,
      fluency: 70,
      vocabulary: 70,
      completeness: 70,
      feedback: "会话完成！继续练习，你的英语会越来越好！",
    };

    if (isAIConfigured() && transcript.length > 0) {
      try {
        const aiScore = await scoreSpeech(transcript, scenario?.contextPrompt || "");
        if (!aiScore.error) {
          scores = {
            score: aiScore.score || 70,
            pronunciation: aiScore.pronunciation || 70,
            fluency: aiScore.fluency || 70,
            vocabulary: aiScore.vocabulary || 70,
            completeness: aiScore.completeness || 70,
            feedback: aiScore.feedback || "不错的练习！",
          };
        }
      } catch (aiErr) {
        logger.warn({ err: aiErr }, "AI scoring failed, using defaults");
      }
    }

    // Update session with score
    db.update(schema.speakingSessions)
      .set({
        score: scores.score,
        feedback: scores.feedback,
      })
      .where(eq(schema.speakingSessions.id, sessionId))
      .run();

    // Create study session record
    db.insert(schema.studySessions)
      .values({
        userId: req.userId,
        module: "speaking",
        durationMinutes: Math.max(1, Math.round(history.length / 4)),
      })
      .run();

    // Clean up message history
    sessionMessages.delete(sessionId);

    res.json(scores);
  } catch (err) {
    logger.error({ err }, "end speaking session error");
    res.status(500).json({ error: "结束会话评分失败" });
  }
});

export default router;
