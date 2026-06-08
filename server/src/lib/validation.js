import { z } from "zod";

// ── Auth ──
export const registerSchema = z.object({
  name: z.string().min(1, "昵称不能为空").max(100),
  email: z.string().email("邮箱格式不正确"),
  password: z
    .string()
    .min(8, "密码至少需要 8 位")
    .regex(/[a-zA-Z]/, "密码必须包含字母")
    .regex(/[0-9]/, "密码必须包含数字"),
});

export const loginSchema = z.object({
  email: z.string().email("邮箱格式不正确"),
  password: z.string().min(1, "请输入密码"),
});

export const localLoginSchema = z.object({
  name: z.string().trim().min(1, "昵称不能为空").max(100).default("本地学习者"),
});

// ── Words ──
export const addWordSchema = z.object({
  word: z.string().min(1, "请输入单词").max(100, "单词过长").transform((s) => s.trim().toLowerCase()),
  autoEnrich: z.boolean().default(true),
});

export const reviewWordSchema = z.object({
  userWordId: z.number().int().positive(),
  quality: z.number().int().min(0).max(3),
});

// ── Articles ──
const cefrLevels = /** @type {[string, ...string[]]} */ (["A1", "A2", "B1", "B2", "C1", "C2"]);

export const createArticleSchema = z.object({
  title: z.string().min(1, "请输入标题").max(200),
  source: z.string().max(200).default(""),
  content: z.string().min(1, "请输入内容"),
  level: z.enum(cefrLevels).default("B1"),
});

// ── Mistakes ──
const mistakeCategories = /** @type {[string, ...string[]]} */ ([
  "grammar",
  "spelling",
  "word-choice",
  "collocation",
  "logic",
]);

export const addMistakeSchema = z.object({
  category: z.enum(mistakeCategories, {
    errorMap: () => ({ message: "无效的错误类型" }),
  }),
  fromText: z.string().min(1, "请输入错误原文").max(500),
  toText: z.string().min(1, "请输入订正文本").max(500),
  source: z.string().max(200).default(""),
});

// ── AI ──
export const aiExplainSchema = z.object({
  word: z.string().min(1, "请输入单词").max(100),
});

export const aiExamplesSchema = z.object({
  word: z.string().min(1, "请输入单词").max(100),
  count: z.number().int().min(1).max(10).default(2),
});

export const aiReadingQuestionSchema = z.object({
  paragraph: z.string().min(1, "请提供段落内容").max(5000),
});

export const aiReviewWritingSchema = z.object({
  essay: z.string().min(1, "请提供作文内容").max(10000),
  topic: z.string().max(500).default(""),
});

// ── Listening ──
export const dictationSchema = z.object({
  episodeId: z.number().int().positive("无效的节目ID"),
  sentenceIndex: z.number().int().min(0, "无效的句子索引"),
  userInput: z.string().min(1, "请输入听写内容"),
  correctText: z.string().min(1, "正确文本不能为空"),
});

// ── Speaking ──
export const startSpeakingSessionSchema = z.object({
  scenarioId: z.number().int().positive("无效的场景ID"),
});

export const sendSpeakingMessageSchema = z.object({
  text: z.string().min(1, "请输入消息").max(2000),
});

// ── AI deep dive ──
export const wordDeepDiveSchema = z.object({
  word: z.string().min(1).max(100),
  definition: z.string().max(500).optional(),
});

export const analyzeSegmentSchema = z.object({
  text: z.string().min(1).max(500),
  context: z.string().max(2000).optional(),
  articleId: z.number().int().positive().optional(),
});
