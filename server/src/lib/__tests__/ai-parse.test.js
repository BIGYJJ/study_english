import { describe, it, expect, beforeEach, vi } from "vitest";

// Import the functions we need to test
// After fix: safeParseJSON will be exported from ai.js
// Before fix: we test the behavior we want

describe("safeParseJSON", () => {
  // This test will FAIL until safeParseJSON is implemented in ai.js
  it("parses valid JSON", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON('{"key": "value"}');
    expect(result).toEqual({ key: "value" });
  });

  it("parses JSON wrapped in markdown code fences", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON('```json\n{"key": "value"}\n```');
    expect(result).toEqual({ key: "value" });
  });

  it("returns error object for malformed JSON instead of throwing", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON('{"key": invalid}');
    expect(result).toHaveProperty("error");
    expect(result.error).toContain("AI 返回格式异常");
  });

  it("handles empty string gracefully", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON("");
    expect(result).toHaveProperty("error");
  });

  it("parses JSON arrays", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON('[{"a": 1}, {"b": 2}]');
    expect(result).toEqual([{ a: 1 }, { b: 2 }]);
  });

  it("strips leading/trailing whitespace before parsing", async () => {
    const { safeParseJSON } = await import("../ai.js");
    const result = safeParseJSON('  \n  {"valid": true}  \n  ');
    expect(result).toEqual({ valid: true });
  });
});

describe("isAIConfigured", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "";
    process.env.OPENAI_API_KEY = "";
  });

  it("returns false when anthropic key is placeholder", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "your-anthropic-api-key";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(false);
  });

  it("returns false when openai key is placeholder", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "your-openai-api-key";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(false);
  });

  it("returns true when anthropic key is properly set", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-real-key-123";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(true);
  });

  it("returns true when openai key is properly set", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "sk-real-openai-key";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(true);
  });

  it("returns false when key is empty string", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(false);
  });

  it("returns false when deepseek key is placeholder", async () => {
    process.env.AI_PROVIDER = "deepseek";
    process.env.DEEPSEEK_API_KEY = "your-deepseek-api-key";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(false);
  });

  it("returns true when deepseek key is properly set", async () => {
    process.env.AI_PROVIDER = "deepseek";
    process.env.DEEPSEEK_API_KEY = "sk-deepseek-real-key";
    const { isAIConfigured } = await import("../ai.js");
    expect(isAIConfigured()).toBe(true);
  });
});

describe("explainWord", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  });

  it("parses valid AI response into word data", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"definition_cn":"测试","definition_en":"test","pos":"n.","mnemonic":"记忆法","synonyms":["exam"],"antonyms":[]}' }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    const result = await explainWord("test");

    expect(result).toHaveProperty("definition_cn", "测试");
    expect(result).toHaveProperty("pos", "n.");
    expect(result).toHaveProperty("synonyms");
  });

  it("returns error object when AI returns malformed JSON", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: 'not valid json {{{' }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    const result = await explainWord("test");

    expect(result).toHaveProperty("error");
  });
});

describe("generateExamples", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  });

  it("parses valid AI response into example array", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '[{"sentence":"This is a test.","translation":"这是一个测试。"}]' }],
      }),
    });

    const { generateExamples } = await import("../ai.js");
    const result = await generateExamples("test", 1);

    expect(Array.isArray(result)).toBe(true);
    expect(result[0]).toHaveProperty("sentence");
    expect(result[0]).toHaveProperty("translation");
  });
});

describe("generateReadingQuestion", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  });

  it("parses AI response into question object", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"question":"What is the main idea?","options":["A","B","C","D"],"answer":0,"explanation":"解释"}' }],
      }),
    });

    const { generateReadingQuestion } = await import("../ai.js");
    const result = await generateReadingQuestion("Some paragraph text.");

    expect(result).toHaveProperty("question");
    expect(result).toHaveProperty("options");
    expect(result.options).toHaveLength(4);
    expect(result).toHaveProperty("answer", 0);
  });
});

describe("reviewWriting", () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";
  });

  it("parses AI response into feedback object", async () => {
    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"score":7.5,"scores":{"taskResponse":8,"coherence":7,"vocabulary":8,"grammar":7},"feedback":[],"summary":"不错"}' }],
      }),
    });

    const { reviewWriting } = await import("../ai.js");
    const result = await reviewWriting("My essay.");

    expect(result).toHaveProperty("score", 7.5);
    expect(result).toHaveProperty("scores");
    expect(result.scores).toHaveProperty("grammar", 7);
    expect(result).toHaveProperty("feedback");
    expect(result).toHaveProperty("summary");
  });
});

describe("callAI", () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it("calls Claude API by default when provider is claude", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"ok":true}' }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    const result = await explainWord("test");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.anthropic.com/v1/messages",
      expect.objectContaining({
        headers: expect.objectContaining({ "x-api-key": "sk-ant-test" }),
      })
    );
  });

  it("calls OpenAI API when provider is openai", async () => {
    process.env.AI_PROVIDER = "openai";
    process.env.OPENAI_API_KEY = "sk-openai-test";

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        choices: [{ message: { content: '{"ok":true}' } }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    const result = await explainWord("test");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.openai.com/v1/chat/completions",
      expect.objectContaining({
        headers: expect.objectContaining({ Authorization: "Bearer sk-openai-test" }),
      })
    );
  });

  it("handles API error responses gracefully", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";

    global.fetch = vi.fn().mockResolvedValue({
      ok: false,
      status: 500,
      text: vi.fn().mockResolvedValue("Internal Server Error"),
    });

    const { explainWord } = await import("../ai.js");
    await expect(explainWord("test")).rejects.toThrow("Claude API error 500");
  });

  it("handles fetch network failure", async () => {
    process.env.AI_PROVIDER = "claude";
    process.env.ANTHROPIC_API_KEY = "sk-ant-test";

    global.fetch = vi.fn().mockRejectedValue(new Error("Network error"));

    const { explainWord } = await import("../ai.js");
    await expect(explainWord("test")).rejects.toThrow("Network error");
  });

  it("calls DeepSeek Anthropic-compatible endpoint when provider is deepseek", async () => {
    process.env.AI_PROVIDER = "deepseek";
    process.env.DEEPSEEK_API_KEY = "sk-deepseek-test";
    process.env.DEEPSEEK_BASE_URL = "https://api.deepseek.com/anthropic";

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"ok":true}' }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    await explainWord("test");

    expect(global.fetch).toHaveBeenCalledWith(
      "https://api.deepseek.com/anthropic/v1/messages",
      expect.objectContaining({
        headers: expect.objectContaining({ "x-api-key": "sk-deepseek-test" }),
        body: expect.stringContaining('"system"'),
      })
    );
  });

  it("uses deepseek model from config in Anthropic format request", async () => {
    process.env.AI_PROVIDER = "deepseek";
    process.env.DEEPSEEK_API_KEY = "sk-deepseek-test";
    process.env.DEEPSEEK_MODEL = "deepseek-v4-pro[1m]";

    global.fetch = vi.fn().mockResolvedValue({
      ok: true,
      json: vi.fn().mockResolvedValue({
        content: [{ text: '{"ok":true}' }],
      }),
    });

    const { explainWord } = await import("../ai.js");
    await explainWord("test");

    expect(global.fetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({
        body: expect.stringContaining("deepseek-v4-pro[1m]"),
      })
    );
  });
});
