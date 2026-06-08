// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { dictationSchema } from "../lib/validation.js";
import { and, desc, eq, like, or, sql } from "drizzle-orm";
import { logger } from "../lib/logger.js";

const router = Router();

// Helper: split transcript into sentences
function splitSentences(transcript) {
  if (!transcript) return [];
  // Split by sentence-ending punctuation (., !, ?) followed by space or end-of-string
  const sentences = transcript
    .split(/(?<=[.?!])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length > 0);
  return sentences;
}

// GET /api/listening/episodes — list episodes with pagination
router.get("/episodes", (req, res) => {
  try {
    const { level, search, page = "1", limit = "10" } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 10));
    const offset = (pageNum - 1) * limitNum;
    const conditions = [];
    if (level) conditions.push(eq(schema.listeningEpisodes.level, level));
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push(or(
        like(schema.listeningEpisodes.title, q),
        like(schema.listeningEpisodes.source, q),
        like(schema.listeningEpisodes.transcript, q)
      ));
    }

    let query = db.select().from(schema.listeningEpisodes);
    if (conditions.length) query = query.where(and(...conditions));

    const total = query.all().length;

    const episodes = query
      .orderBy(desc(schema.listeningEpisodes.createdAt))
      .limit(limitNum)
      .offset(offset)
      .all();

    res.json({
      episodes,
      total,
      page: pageNum,
      limit: limitNum,
    });
  } catch (err) {
    logger.error({ err }, "Failed to fetch listening episodes");
    res.status(500).json({ error: "获取听力节目列表失败" });
  }
});

// GET /api/listening/episodes/:id — episode detail with transcript sentences
router.get("/episodes/:id", (req, res) => {
  try {
    const episode = db
      .select()
      .from(schema.listeningEpisodes)
      .where(eq(schema.listeningEpisodes.id, parseInt(req.params.id)))
      .get();

    if (!episode) {
      return res.status(404).json({ error: "节目不存在" });
    }

    const sentenceTexts = splitSentences(episode.transcript);
    const sentences = sentenceTexts.map((text, index) => ({
      index,
      text,
    }));

    res.json({
      episode,
      sentences,
    });
  } catch (err) {
    logger.error({ err }, "Failed to fetch episode detail");
    res.status(500).json({ error: "获取节目详情失败" });
  }
});

// POST /api/listening/dictation — submit dictation result
router.post("/dictation", validate(dictationSchema), (req, res) => {
  try {
    const { episodeId, sentenceIndex, userInput, correctText } = req.body;

    // Verify episode exists
    const episode = db
      .select()
      .from(schema.listeningEpisodes)
      .where(eq(schema.listeningEpisodes.id, episodeId))
      .get();

    if (!episode) {
      return res.status(404).json({ error: "节目不存在" });
    }

    // Record study session
    db.insert(schema.studySessions)
      .values({
        userId: req.userId,
        module: "listening",
        durationMinutes: 1,
      })
      .run();

    logger.info(
      { userId: req.userId, episodeId, sentenceIndex },
      "Dictation submitted"
    );

    res.json({
      success: true,
      episodeId,
      sentenceIndex,
      userInput,
      correctText,
    });
  } catch (err) {
    logger.error({ err }, "Failed to submit dictation");
    res.status(500).json({ error: "提交听写结果失败" });
  }
});

export default router;
