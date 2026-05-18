export const config = {
  port: parseInt(process.env.PORT || "3001"),
  jwtSecret: process.env.JWT_SECRET,
  databaseUrl: process.env.DATABASE_URL || "./data/lumen.db",
  corsOrigin: process.env.CORS_ORIGIN || "",
  aiProvider: process.env.AI_PROVIDER || "claude",
  anthropicApiKey: process.env.ANTHROPIC_API_KEY || "",
  openaiApiKey: process.env.OPENAI_API_KEY || "",
  deepseekBaseUrl: process.env.DEEPSEEK_BASE_URL || "https://api.deepseek.com/anthropic",
  deepseekApiKey: process.env.DEEPSEEK_API_KEY || "",
  deepseekModel: process.env.DEEPSEEK_MODEL || "deepseek-chat",
  tavilyApiKey: process.env.TAVILY_API_KEY || "",
};

export function validateConfig() {
  if (!config.jwtSecret) {
    throw new Error("FATAL: JWT_SECRET is not set. Please configure it in your .env file.");
  }
}
