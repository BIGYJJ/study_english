import { sqliteTable, text, integer, real } from "drizzle-orm/sqlite-core";

// ── users ──
export const users = sqliteTable("users", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  name: text("name").notNull(),
  email: text("email").notNull().unique(),
  passwordHash: text("password_hash").notNull(),
  targetLevel: text("target_level").default("B2"),
  dailyGoalMinutes: integer("daily_goal_minutes").default(30),
  dailyNewWords: integer("daily_new_words").default(20),
  deletedAt: text("deleted_at"),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── words ──
export const words = sqliteTable("words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  word: text("word").notNull(),
  pos: text("pos").default(""),
  definition: text("definition").notNull(),
  phonetic: text("phonetic").default(""),
  level: text("level").default("B1"),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── word_examples ──
export const wordExamples = sqliteTable("word_examples", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wordId: integer("word_id").notNull().references(() => words.id, { onDelete: "cascade" }),
  sentence: text("sentence").notNull(),
  translation: text("translation").default(""),
});

// ── user_words (SRS state per user per word) ──
export const userWords = sqliteTable("user_words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  wordId: integer("word_id").notNull().references(() => words.id, { onDelete: "cascade" }),
  stage: integer("stage").default(0),          // 0=new, 1-5=learning, 6=mastered
  easeFactor: real("ease_factor").default(2.5), // SM-2 ease factor
  intervalDays: integer("interval_days").default(0),
  repetitions: integer("repetitions").default(0),
  nextReviewAt: text("next_review_at").default("(datetime('now'))"),
  lastReviewAt: text("last_review_at"),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── articles ──
export const articles = sqliteTable("articles", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  source: text("source").default(""),
  content: text("content").notNull(),
  level: text("level").default("B1"),
  wordCount: integer("word_count").default(0),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── article_words (highlighted words in articles) ──
export const articleWords = sqliteTable("article_words", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  articleId: integer("article_id").notNull().references(() => articles.id, { onDelete: "cascade" }),
  wordId: integer("word_id").notNull().references(() => words.id, { onDelete: "cascade" }),
});

// ── mistakes ──
export const mistakes = sqliteTable("mistakes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  category: text("category").notNull(),          // grammar / spelling / word-choice / collocation / logic
  fromText: text("from_text").notNull(),
  toText: text("to_text").notNull(),
  source: text("source").default(""),            // e.g. "作文 · slow reading · §2"
  reviewCount: integer("review_count").default(0),
  reviewedAt: text("reviewed_at"),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── study_sessions ──
export const studySessions = sqliteTable("study_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  module: text("module").notNull(),              // vocab / reading / listening / speaking / writing
  durationMinutes: integer("duration_minutes").default(0),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── speaking_scenarios ──
export const speakingScenarios = sqliteTable("speaking_scenarios", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  description: text("description").default(""),
  contextPrompt: text("context_prompt").notNull(),
  level: text("level").default("B1"),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── speaking_sessions ──
export const speakingSessions = sqliteTable("speaking_sessions", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  scenarioId: integer("scenario_id").notNull().references(() => speakingScenarios.id),
  score: integer("score").default(0),
  feedback: text("feedback").default(""),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── listening_episodes ──
export const listeningEpisodes = sqliteTable("listening_episodes", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  title: text("title").notNull(),
  source: text("source").default(""),
  audioUrl: text("audio_url").default(""),
  transcript: text("transcript").notNull(),
  level: text("level").default("B1"),
  durationSeconds: integer("duration_seconds").default(0),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── favorites ──
export const favorites = sqliteTable("favorites", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  itemType: text("item_type").notNull(),
  itemId: integer("item_id").notNull(),
  createdAt: text("created_at").default("(datetime('now'))"),
});

// ── word_deep_dives (AI cache) ──
export const wordDeepDives = sqliteTable("word_deep_dives", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  wordId: integer("word_id").notNull().references(() => words.id, { onDelete: "cascade" }),
  payload: text("payload").notNull(),   // JSON string
  generatedAt: text("generated_at").default("(datetime('now'))"),
});

// ── settings ──
export const settings = sqliteTable("settings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  userId: integer("user_id").notNull().references(() => users.id, { onDelete: "cascade" }),
  key: text("key").notNull(),
  value: text("value").notNull(),
});
