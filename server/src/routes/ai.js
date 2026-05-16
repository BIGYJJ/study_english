import { Router } from "express";
import { explainWord, generateExamples, generateReadingQuestion, reviewWriting, isAIConfigured } from "../lib/ai.js";
import { validate } from "../middleware/validation.js";
import { aiExplainSchema, aiExamplesSchema, aiReadingQuestionSchema, aiReviewWritingSchema } from "../lib/validation.js";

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

export default router;
