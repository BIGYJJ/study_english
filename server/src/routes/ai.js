import { Router } from "express";
import { explainWord, generateExamples, generateReadingQuestion, reviewWriting, isAIConfigured, wordDeepDive, analyzeSegment } from "../lib/ai.js";
import { validate } from "../middleware/validation.js";
import { aiExplainSchema, aiExamplesSchema, aiReadingQuestionSchema, aiReviewWritingSchema, wordDeepDiveSchema, analyzeSegmentSchema } from "../lib/validation.js";
import { db, schema } from "../db/index.js";
import { eq } from "drizzle-orm";

const router = Router();

// POST /api/ai/explain — explain a word + generate mnemonic
router.post("/explain", validate(aiExplainSchema), async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置，请在设置中配置 API Key" });
  }

  try {
    const { word } = req.body;

    const result = await explainWord(word);
    res.json(result);
  } catch (err) {
    console.error("ai explain error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/examples — generate example sentences
router.post("/examples", validate(aiExamplesSchema), async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { word, count } = req.body;

    const examples = await generateExamples(word, count);
    res.json({ examples });
  } catch (err) {
    console.error("ai examples error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/reading-question — generate reading comprehension question
router.post("/reading-question", validate(aiReadingQuestionSchema), async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { paragraph } = req.body;

    const question = await generateReadingQuestion(paragraph);
    res.json(question);
  } catch (err) {
    console.error("ai question error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/review-writing — review an essay
router.post("/review-writing", validate(aiReviewWritingSchema), async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { essay, topic } = req.body;

    const feedback = await reviewWriting(essay, topic);
    res.json(feedback);
  } catch (err) {
    console.error("ai review error:", err);
    res.status(500).json({ error: "AI 批改失败: " + err.message });
  }
});

// POST /api/ai/word-deep-dive — deep analysis with SQLite cache
router.post("/word-deep-dive", validate(wordDeepDiveSchema), async (req, res) => {
  const { word: rawWord, definition } = req.body;
  const word = rawWord.trim().toLowerCase();

  // Find word in DB
  const wordRow = db.select().from(schema.words).where(eq(schema.words.word, word)).get();
  if (!wordRow) {
    return res.status(404).json({ error: "单词不存在，请先添加到词库" });
  }

  // Check cache
  const cached = db.select().from(schema.wordDeepDives)
    .where(eq(schema.wordDeepDives.wordId, wordRow.id)).get();

  if (cached) {
    try {
      return res.json({ wordId: wordRow.id, cached: true, ...JSON.parse(cached.payload) });
    } catch {
      // Corrupted cache, regenerate
    }
  }

  // Not in cache → call AI
  const warnings = [];
  let deepDive = {};

  if (isAIConfigured()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 120000); // 2min for deep dive
    try {
      deepDive = await wordDeepDive(word, definition || wordRow.definition, ctrl.signal);
      if (deepDive._error) warnings.push(deepDive._error);
    } catch (err) {
      warnings.push("AI deep dive failed: " + err.message);
    }
    clearTimeout(timer);
  } else {
    warnings.push("AI not configured");
  }

  // Build response with defaults for missing fields
  const result = {
    wordId: wordRow.id,
    cached: false,
    senses: deepDive.senses || [],
    example_sentences: deepDive.example_sentences || [],
    collocations: deepDive.collocations || [],
    etymology: deepDive.etymology || "",
    cultural_notes: deepDive.cultural_notes || "",
    related_words: deepDive.related_words || [],
    warnings: warnings.length > 0 ? warnings : undefined,
  };

  // Cache to DB
  if (!deepDive._error) {
    try {
      const payload = JSON.stringify({
        senses: result.senses,
        example_sentences: result.example_sentences,
        collocations: result.collocations,
        etymology: result.etymology,
        cultural_notes: result.cultural_notes,
        related_words: result.related_words,
      });
      db.insert(schema.wordDeepDives).values({ wordId: wordRow.id, payload }).run();
    } catch (err) {
      logger?.warn?.({ word, err: err.message }, "Failed to cache deep dive");
    }
  }

  res.json(result);
});

// POST /api/ai/word-deep-dive/refresh — force refresh cache
router.post("/word-deep-dive/refresh", validate(wordDeepDiveSchema), async (req, res) => {
  const { word: rawWord, definition } = req.body;
  const w = rawWord.trim().toLowerCase();

  const wordRow = db.select().from(schema.words).where(eq(schema.words.word, w)).get();
  if (!wordRow) return res.status(404).json({ error: "单词不存在" });

  // Delete old cache
  db.delete(schema.wordDeepDives).where(eq(schema.wordDeepDives.wordId, wordRow.id)).run();

  // Generate fresh
  const warnings = [];
  let deepDive = {};
  if (isAIConfigured()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 120000);
    try {
      deepDive = await wordDeepDive(w, definition || wordRow.definition, ctrl.signal);
      if (deepDive._error) warnings.push(deepDive._error);
    } catch (err) {
      warnings.push("AI deep dive failed: " + err.message);
    }
    clearTimeout(timer);
  }

  const result = {
    wordId: wordRow.id, cached: false,
    senses: deepDive.senses || [], example_sentences: deepDive.example_sentences || [],
    collocations: deepDive.collocations || [], etymology: deepDive.etymology || "",
    cultural_notes: deepDive.cultural_notes || "", related_words: deepDive.related_words || [],
    warnings: warnings.length > 0 ? warnings : undefined,
  };

  if (!deepDive._error) {
    const payload = JSON.stringify({
      senses: result.senses, example_sentences: result.example_sentences,
      collocations: result.collocations, etymology: result.etymology,
      cultural_notes: result.cultural_notes, related_words: result.related_words,
    });
    db.insert(schema.wordDeepDives).values({ wordId: wordRow.id, payload }).run();
  }

  res.json(result);
});

// POST /api/ai/analyze-segment — analyze selected text
router.post("/analyze-segment", validate(analyzeSegmentSchema), async (req, res) => {
  const { text, context } = req.body;
  const warnings = [];
  let result = {};

  if (isAIConfigured()) {
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 120000);
    try {
      result = await analyzeSegment(text, context || "", ctrl.signal);
      if (result._error) warnings.push(result._error);
    } catch (err) {
      warnings.push("AI analysis failed: " + err.message);
    }
    clearTimeout(timer);
  } else {
    warnings.push("AI not configured");
  }

  res.json({
    translation: result.translation || "",
    synonyms: result.synonyms || [],
    similar_expressions: result.similar_expressions || [],
    grammar_notes: result.grammar_notes || "",
    cultural_references: result.cultural_references || "",
    warnings: warnings.length > 0 ? warnings : undefined,
  });
});

export default router;
