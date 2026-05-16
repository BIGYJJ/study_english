import { Router } from "express";
import { explainWord, generateExamples, generateReadingQuestion, reviewWriting, isAIConfigured } from "../lib/ai.js";

const router = Router();

// POST /api/ai/explain — explain a word + generate mnemonic
router.post("/explain", async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置，请在设置中配置 API Key" });
  }

  try {
    const { word } = req.body;
    if (!word) return res.status(400).json({ error: "请输入单词" });

    const result = await explainWord(word);
    res.json(result);
  } catch (err) {
    console.error("ai explain error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/examples — generate example sentences
router.post("/examples", async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { word, count = 2 } = req.body;
    if (!word) return res.status(400).json({ error: "请输入单词" });

    const examples = await generateExamples(word, count);
    res.json({ examples });
  } catch (err) {
    console.error("ai examples error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/reading-question — generate reading comprehension question
router.post("/reading-question", async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { paragraph } = req.body;
    if (!paragraph) return res.status(400).json({ error: "请提供段落内容" });

    const question = await generateReadingQuestion(paragraph);
    res.json(question);
  } catch (err) {
    console.error("ai question error:", err);
    res.status(500).json({ error: "AI 请求失败: " + err.message });
  }
});

// POST /api/ai/review-writing — review an essay
router.post("/review-writing", async (req, res) => {
  if (!isAIConfigured()) {
    return res.status(503).json({ error: "AI 未配置" });
  }

  try {
    const { essay, topic = "" } = req.body;
    if (!essay) return res.status(400).json({ error: "请提供作文内容" });

    const feedback = await reviewWriting(essay, topic);
    res.json(feedback);
  } catch (err) {
    console.error("ai review error:", err);
    res.status(500).json({ error: "AI 批改失败: " + err.message });
  }
});

export default router;
