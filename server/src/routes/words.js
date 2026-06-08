// @ts-nocheck — Drizzle ORM generic inference not compatible with checkJs
import { Router } from "express";
import { db, schema } from "../db/index.js";
import { sm2, nextReviewDate } from "../lib/srs.js";
import { explainWord, generateExamples, isAIConfigured } from "../lib/ai.js";
import { logger } from "../lib/logger.js";

function withTimeout(promise, ms) {
  return Promise.race([
    promise,
    new Promise((_, reject) => setTimeout(() => reject(new Error("AI_TIMEOUT")), ms)),
  ]);
}
import { validate } from "../middleware/validation.js";
import { addWordSchema, reviewWordSchema } from "../lib/validation.js";
import { eq, and, lte, desc, like, or, sql, inArray } from "drizzle-orm";

const router = Router();

// GET /api/words — word list with filters
router.get("/", (req, res) => {
  try {
    const { search, level, status, sort = "next_review", page = "1", limit = "50" } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    const conditions = [eq(schema.userWords.userId, req.userId)];
    if (search) conditions.push(like(schema.words.word, `%${search}%`));
    if (level) conditions.push(eq(schema.words.level, level));
    if (status === "due") {
      conditions.push(lte(schema.userWords.nextReviewAt, sql`datetime('now')`));
    } else if (status === "mastered") {
      conditions.push(eq(schema.userWords.stage, 6));
    } else if (status === "learning") {
      conditions.push(sql`${schema.userWords.stage} > 0 AND ${schema.userWords.stage} < 6`);
    }

    let query = db
      .select({
        id: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        level: schema.words.level,
        stage: schema.userWords.stage,
        easeFactor: schema.userWords.easeFactor,
        intervalDays: schema.userWords.intervalDays,
        nextReviewAt: schema.userWords.nextReviewAt,
      })
      .from(schema.userWords)
      .innerJoin(schema.words, eq(schema.userWords.wordId, schema.words.id))
      .where(and(...conditions));

    if (sort === "next_review") {
      query = query.orderBy(schema.userWords.nextReviewAt);
    } else if (sort === "stage") {
      query = query.orderBy(desc(schema.userWords.stage));
    }

    const total = query.all().length;
    const rows = query.limit(parseInt(limit)).offset(offset).all();

    res.json({ words: rows, total, page: parseInt(page), limit: parseInt(limit) });
  } catch (err) {
    console.error("get words error:", err);
    res.status(500).json({ error: "获取词库失败" });
  }
});

// GET /api/words/dictionary - global local dictionary, not limited to a user's review deck
router.get("/dictionary", (req, res) => {
  try {
    const { search = "", level, page = "1", limit = "50" } = req.query;
    const pageNum = Math.max(1, parseInt(page) || 1);
    const limitNum = Math.min(100, Math.max(1, parseInt(limit) || 50));
    const offset = (pageNum - 1) * limitNum;

    const conditions = [];
    if (search && String(search).trim()) {
      const q = `%${String(search).trim()}%`;
      conditions.push(or(
        like(schema.words.word, q),
        like(schema.words.definition, q)
      ));
    }
    if (level) {
      conditions.push(eq(schema.words.level, String(level)));
    }

    let query = db
      .select({
        id: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        level: schema.words.level,
        userWordId: schema.userWords.id,
        stage: schema.userWords.stage,
        nextReviewAt: schema.userWords.nextReviewAt,
      })
      .from(schema.words)
      .leftJoin(
        schema.userWords,
        and(
          eq(schema.userWords.wordId, schema.words.id),
          eq(schema.userWords.userId, req.userId)
        )
      );

    if (conditions.length) query = query.where(and(...conditions));

    const total = query.all().length;
    const words = query
      .orderBy(schema.words.word)
      .limit(limitNum)
      .offset(offset)
      .all()
      .map((row) => ({
        ...row,
        inReview: !!row.userWordId,
      }));

    res.json({ words, total, page: pageNum, limit: limitNum });
  } catch (err) {
    console.error("get dictionary error:", err);
    res.status(500).json({ error: "获取本地词典失败" });
  }
});

// GET /api/words/review/due — cards due for review today
router.get("/review/due", (req, res) => {
  try {
    const { limit = "20" } = req.query;

    const rows = db
      .select({
        userWordId: schema.userWords.id,
        wordId: schema.words.id,
        word: schema.words.word,
        pos: schema.words.pos,
        definition: schema.words.definition,
        phonetic: schema.words.phonetic,
        stage: schema.userWords.stage,
        easeFactor: schema.userWords.easeFactor,
        intervalDays: schema.userWords.intervalDays,
        repetitions: schema.userWords.repetitions,
      })
      .from(schema.userWords)
      .innerJoin(schema.words, eq(schema.userWords.wordId, schema.words.id))
      .where(
        and(
          eq(schema.userWords.userId, req.userId),
          lte(schema.userWords.nextReviewAt, sql`datetime('now')`)
        )
      )
      .orderBy(schema.userWords.nextReviewAt)
      .limit(parseInt(limit))
      .all();

    // Get examples for each word
    const wordIds = rows.map((r) => r.wordId);
    const examples = wordIds.length
      ? db
          .select()
          .from(schema.wordExamples)
          .where(inArray(schema.wordExamples.wordId, wordIds))
          .all()
      : [];

    const examplesByWord = {};
    for (const ex of examples) {
      if (!examplesByWord[ex.wordId]) examplesByWord[ex.wordId] = [];
      examplesByWord[ex.wordId].push(ex);
    }

    const cards = rows.map((r) => ({
      ...r,
      examples: examplesByWord[r.wordId] || [],
    }));

    res.json({ cards, total: rows.length });
  } catch (err) {
    console.error("get review cards error:", err);
    res.status(500).json({ error: "获取复习卡片失败" });
  }
});

// POST /api/words/review — submit review result
router.post("/review", validate(reviewWordSchema), (req, res) => {
  try {
    const { userWordId, quality } = req.body;

    const card = db
      .select()
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.id, userWordId),
          eq(schema.userWords.userId, req.userId)
        )
      )
      .get();

    if (!card) return res.status(404).json({ error: "卡片不存在" });

    const result = sm2(quality, card);
    const nextReview = nextReviewDate(result.intervalDays);

    db.update(schema.userWords)
      .set({
        stage: result.stage,
        easeFactor: result.easeFactor,
        intervalDays: result.intervalDays,
        repetitions: result.repetitions,
        nextReviewAt: nextReview,
        lastReviewAt: sql`datetime('now')`,
      })
      .where(eq(schema.userWords.id, userWordId))
      .run();

    res.json({
      success: true,
      nextReview,
      ...result,
    });
  } catch (err) {
    console.error("review error:", err);
    res.status(500).json({ error: "提交复习失败" });
  }
});

// GET /api/words/:id — word detail + examples
router.get("/:id", (req, res) => {
  try {
    const word = db
      .select()
      .from(schema.words)
      .where(eq(schema.words.id, parseInt(req.params.id)))
      .get();

    if (!word) return res.status(404).json({ error: "单词不存在" });

    const examples = db
      .select()
      .from(schema.wordExamples)
      .where(eq(schema.wordExamples.wordId, word.id))
      .all();

    const userWord = db
      .select()
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.userId, req.userId),
          eq(schema.userWords.wordId, word.id)
        )
      )
      .get();

    res.json({ word, examples, userWord: userWord || null });
  } catch (err) {
    console.error("get word error:", err);
    res.status(500).json({ error: "获取单词详情失败" });
  }
});

// POST /api/words — add a new word (with AI enrichment)
router.post("/", validate(addWordSchema), async (req, res) => {
  try {
    const { word, autoEnrich } = req.body;

    // Check existing (word already word & lowercased by zod transform)
    const existing = db
      .select()
      .from(schema.words)
      .where(eq(schema.words.word, word))
      .get();

    const warnings = [];
    let wordId;
    let aiTimedOut = false;
    if (existing) {
      wordId = existing.id;
    } else {
      let enriched = null;
      let examples = [];

      if (autoEnrich && isAIConfigured()) {
        const ctrl = new AbortController();
        const timer = setTimeout(() => ctrl.abort(), 60000);
        try {
          enriched = await explainWord(word, ctrl.signal);
        } catch (aiErr) {
          warnings.push("AI explain unavailable");
          logger.warn({ word, err: aiErr.message }, "explainWord failed");
        }
        try {
          const raw = await generateExamples(word, 2, ctrl.signal);
          examples = Array.isArray(raw) ? raw : [];
          if (!Array.isArray(raw)) warnings.push("AI examples unavailable");
        } catch (aiErr) {
          warnings.push("AI examples unavailable");
          logger.warn({ word, err: aiErr.message }, "generateExamples failed");
        }
        clearTimeout(timer);
      }

      // Fallback: if enriched is null/undefined/has .error, use minimal shape
      if (!enriched || enriched.error) {
        warnings.push("AI explain unavailable");
        enriched = { definition: "", definition_cn: "", pos: "", phonetic: "" };
      }

      const definition = enriched.definition_cn || enriched.definition || "暂无释义";

      const result = db
        .insert(schema.words)
        .values({
          word: word,
          pos: enriched.pos || "",
          definition: definition,
          phonetic: enriched.phonetic || "",
        })
        .run();

      wordId = result.lastInsertRowid;

      // Insert examples (safe iteration)
      for (const ex of examples) {
        db.insert(schema.wordExamples).values({
          wordId,
          sentence: ex.sentence,
          translation: ex.translation || "",
        }).run();
      }
    }

    // Check if user already has this word
    const existingUserWord = db
      .select()
      .from(schema.userWords)
      .where(
        and(
          eq(schema.userWords.userId, req.userId),
          eq(schema.userWords.wordId, wordId)
        )
      )
      .get();

    if (!existingUserWord) {
      db.insert(schema.userWords).values({
        userId: req.userId,
        wordId,
        stage: 0,
        nextReviewAt: sql`datetime('now')`,
      }).run();
    }

    const response = { wordId, existed: !!existing };
    if (warnings.length > 0) response.warnings = warnings;
    res.json(response);
  } catch (err) {
    console.error("add word error:", err);
    res.status(500).json({ error: "添加单词失败" });
  }
});

export default router;
