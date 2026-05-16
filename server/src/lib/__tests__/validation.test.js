import { describe, it, expect } from "vitest";
import {
  registerSchema,
  loginSchema,
  addWordSchema,
  reviewWordSchema,
  createArticleSchema,
  addMistakeSchema,
  aiExplainSchema,
  aiExamplesSchema,
  aiReadingQuestionSchema,
  aiReviewWritingSchema,
} from "../validation.js";

describe("registerSchema", () => {
  it("accepts valid registration input", () => {
    const result = registerSchema.safeParse({
      name: "测试用户",
      email: "test@example.com",
      password: "Password123",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing name", () => {
    const result = registerSchema.safeParse({
      email: "test@example.com",
      password: "Password123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects invalid email", () => {
    const result = registerSchema.safeParse({
      name: "测试",
      email: "not-an-email",
      password: "Password123",
    });
    expect(result.success).toBe(false);
  });

  it("rejects short password (< 8 chars)", () => {
    const result = registerSchema.safeParse({
      name: "测试",
      email: "test@example.com",
      password: "short",
    });
    expect(result.success).toBe(false);
  });

  it("rejects empty name", () => {
    const result = registerSchema.safeParse({
      name: "",
      email: "test@example.com",
      password: "Password123",
    });
    expect(result.success).toBe(false);
  });
});

describe("loginSchema", () => {
  it("accepts valid login input", () => {
    const result = loginSchema.safeParse({
      email: "test@example.com",
      password: "anypassword",
    });
    expect(result.success).toBe(true);
  });

  it("rejects missing email", () => {
    const result = loginSchema.safeParse({ password: "anypassword" });
    expect(result.success).toBe(false);
  });

  it("rejects missing password", () => {
    const result = loginSchema.safeParse({ email: "test@example.com" });
    expect(result.success).toBe(false);
  });
});

describe("addWordSchema", () => {
  it("accepts valid word input", () => {
    const result = addWordSchema.safeParse({ word: "hello", autoEnrich: true });
    expect(result.success).toBe(true);
  });

  it("defaults autoEnrich to true", () => {
    const result = addWordSchema.safeParse({ word: "hello" });
    expect(result.success).toBe(true);
    expect(result.data.autoEnrich).toBe(true);
  });

  it("rejects empty word", () => {
    const result = addWordSchema.safeParse({ word: "" });
    expect(result.success).toBe(false);
  });

  it("rejects word over 100 chars", () => {
    const result = addWordSchema.safeParse({ word: "a".repeat(101) });
    expect(result.success).toBe(false);
  });
});

describe("reviewWordSchema", () => {
  it("accepts valid review input", () => {
    const result = reviewWordSchema.safeParse({ userWordId: 1, quality: 2 });
    expect(result.success).toBe(true);
  });

  it("rejects quality < 0", () => {
    const result = reviewWordSchema.safeParse({ userWordId: 1, quality: -1 });
    expect(result.success).toBe(false);
  });

  it("rejects quality > 3", () => {
    const result = reviewWordSchema.safeParse({ userWordId: 1, quality: 4 });
    expect(result.success).toBe(false);
  });

  it("rejects missing userWordId", () => {
    const result = reviewWordSchema.safeParse({ quality: 2 });
    expect(result.success).toBe(false);
  });
});

describe("createArticleSchema", () => {
  it("accepts valid article input", () => {
    const result = createArticleSchema.safeParse({
      title: "Test Article",
      content: "Article content here.",
      level: "B1",
      source: "Test",
    });
    expect(result.success).toBe(true);
  });

  it("defaults level to B1", () => {
    const result = createArticleSchema.safeParse({
      title: "Test",
      content: "Content",
    });
    expect(result.success).toBe(true);
    expect(result.data.level).toBe("B1");
  });

  it("rejects missing title", () => {
    const result = createArticleSchema.safeParse({ content: "Content" });
    expect(result.success).toBe(false);
  });

  it("rejects missing content", () => {
    const result = createArticleSchema.safeParse({ title: "Test" });
    expect(result.success).toBe(false);
  });

  it("rejects invalid level", () => {
    const result = createArticleSchema.safeParse({
      title: "Test",
      content: "Content",
      level: "INVALID",
    });
    expect(result.success).toBe(false);
  });
});

describe("addMistakeSchema", () => {
  it("accepts valid mistake input", () => {
    const result = addMistakeSchema.safeParse({
      category: "grammar",
      fromText: "ideas settles",
      toText: "ideas settle",
      source: "作文",
    });
    expect(result.success).toBe(true);
  });

  it("rejects invalid category", () => {
    const result = addMistakeSchema.safeParse({
      category: "invalid",
      fromText: "x",
      toText: "y",
    });
    expect(result.success).toBe(false);
  });

  it("defaults source to empty string", () => {
    const result = addMistakeSchema.safeParse({
      category: "spelling",
      fromText: "x",
      toText: "y",
    });
    expect(result.success).toBe(true);
    expect(result.data.source).toBe("");
  });
});

describe("AI input schemas", () => {
  it("aiExplainSchema accepts valid word", () => {
    const result = aiExplainSchema.safeParse({ word: "serendipity" });
    expect(result.success).toBe(true);
  });

  it("aiExplainSchema rejects empty word", () => {
    const result = aiExplainSchema.safeParse({ word: "" });
    expect(result.success).toBe(false);
  });

  it("aiExamplesSchema accepts valid input", () => {
    const result = aiExamplesSchema.safeParse({ word: "hello", count: 3 });
    expect(result.success).toBe(true);
  });

  it("aiExamplesSchema rejects count > 10", () => {
    const result = aiExamplesSchema.safeParse({ word: "hello", count: 11 });
    expect(result.success).toBe(false);
  });

  it("aiReadingQuestionSchema accepts valid paragraph", () => {
    const result = aiReadingQuestionSchema.safeParse({
      paragraph: "This is a paragraph.",
    });
    expect(result.success).toBe(true);
  });

  it("aiReadingQuestionSchema rejects empty paragraph", () => {
    const result = aiReadingQuestionSchema.safeParse({ paragraph: "" });
    expect(result.success).toBe(false);
  });

  it("aiReviewWritingSchema accepts valid essay", () => {
    const result = aiReviewWritingSchema.safeParse({
      essay: "This is an essay.",
      topic: "Optional topic",
    });
    expect(result.success).toBe(true);
  });

  it("aiReviewWritingSchema rejects empty essay", () => {
    const result = aiReviewWritingSchema.safeParse({ essay: "" });
    expect(result.success).toBe(false);
  });
});
