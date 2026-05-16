// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { validate } from "../middleware/validation.js";
import { dictationSchema } from "../lib/validation.js";
import { eq, sql } from "drizzle-orm";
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
    const { page = "1", limit = "10" } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const total = db
      .select()
      .from(schema.listeningEpisodes)
      .all().length;

    const episodes = db
      .select()
      .from(schema.listeningEpisodes)
      .orderBy(schema.listeningEpisodes.createdAt)
      .limit(parseInt(limit))
      .offset(offset)
      .all();

    res.json({
      episodes,
      total,
      page: parseInt(page),
      limit: parseInt(limit),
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
