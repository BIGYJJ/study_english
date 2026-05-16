import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import { migrate } from "drizzle-orm/better-sqlite3/migrator";
import * as schema from "./schema.js";
import { config } from "../config.js";
import { logger } from "../lib/logger.js";
import bcrypt from "bcryptjs";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

const sqlite = new Database(config.databaseUrl);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

export const db = drizzle(sqlite, { schema });
export { schema, sqlite };

function runMigrations() {
  const migrationsPath = path.resolve(__dirname, "..", "..", "migrations");
  if (fs.existsSync(migrationsPath)) {
    migrate(db, { migrationsFolder: migrationsPath });
    logger.info("Migrations applied successfully");
  } else {
    logger.warn("No migrations directory found, skipping migrations");
  }
}

async function seedIfEmpty() {
  const row = sqlite.prepare("SELECT COUNT(*) as count FROM users").get();
  if (row.count > 0) return;

  logger.info("Seeding database...");

  const hash = await bcrypt.hash("123456", 10);
  sqlite.prepare(
    "INSERT OR IGNORE INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)"
  ).run(1, "林深", "demo@lumen.app", hash);
  logger.info("  User: demo@lumen.app / 123456");

  const wordData = [
    ["meticulous", "adj.", "一丝不苟的；极其注意细节的", "/məˈtɪkjələs/", "B2"],
    ["undermine", "v.", "逐渐削弱；暗中破坏", "/ˌʌndərˈmaɪn/", "B2"],
    ["serendipity", "n.", "机缘巧合；意外的好运", "/ˌserənˈdɪpəti/", "C1"],
    ["pragmatic", "adj.", "务实的；讲求实际的", "/præɡˈmætɪk/", "B2"],
    ["mitigate", "v.", "减轻；缓和", "/ˈmɪtɪɡeɪt/", "B2"],
    ["eloquent", "adj.", "雄辩的；有说服力的", "/ˈeləkwənt/", "B2"],
    ["linger", "v.", "逗留；徘徊", "/ˈlɪŋɡər/", "B1"],
    ["precarious", "adj.", "不稳定的；危险的", "/prɪˈkeəriəs/", "C1"],
    ["vernacular", "n.", "本地语；方言", "/vərˈnækjələr/", "C1"],
    ["consolidate", "v.", "巩固；合并", "/kənˈsɒlɪdeɪt/", "B2"],
  ];

  const insertWord = sqlite.prepare(
    "INSERT OR IGNORE INTO words (id, word, pos, definition, phonetic, level) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const insertExample = sqlite.prepare(
    "INSERT INTO word_examples (word_id, sentence, translation) VALUES (?, ?, ?)"
  );
  const insertUserWord = sqlite.prepare(
    "INSERT OR IGNORE INTO user_words (user_id, word_id, stage, interval_days, next_review_at) VALUES (?, ?, ?, ?, ?)"
  );

  const exampleData = [
    ["a meticulous attention to detail", "对细节的一丝不苟"],
    ["a meticulous researcher with a sharp eye", "一位眼光敏锐、一丝不苟的研究者"],
    ["Critics try to undermine her work.", "批评者试图削弱她的工作成果。"],
    ["a happy serendipity", "一个愉快的机缘巧合"],
    ["a pragmatic approach to the issue", "一个务实的问题解决方法"],
    ["measures to mitigate the damage", "减轻损害的措施"],
    ["an eloquent speech on equality", "一篇关于平等的雄辩演讲"],
    ["We lingered over coffee until the café closed.", "我们在咖啡厅逗留到打烊。"],
    ["The situation is precarious.", "局势不稳定。"],
    ["He spoke in the local vernacular.", "他用当地方言说话。"],
  ];

  for (let i = 0; i < wordData.length; i++) {
    const [word, pos, def, phonetic, level] = wordData[i];
    insertWord.run(i + 1, word, pos, def, phonetic, level);
  }

  for (let i = 0; i < exampleData.length; i++) {
    const wordId = Math.floor(i / 2) + 1;
    if (wordId > wordData.length) break;
    insertExample.run(wordId, exampleData[i][0], exampleData[i][1]);
  }

  const now = new Date();
  for (let i = 0; i < wordData.length; i++) {
    const daysOffset = i < 6 ? 0 : i < 9 ? 1 : 3;
    const reviewDate = new Date(now);
    reviewDate.setDate(reviewDate.getDate() + daysOffset);
    const dateStr = reviewDate.toISOString().slice(0, 19).replace("T", " ");
    insertUserWord.run(1, i + 1, Math.min(i + 1, 5), i < 3 ? 1 : 3, dateStr);
  }

  const insertMistake = sqlite.prepare(
    "INSERT INTO mistakes (user_id, category, from_text, to_text, source, created_at) VALUES (?, ?, ?, ?, ?, ?)"
  );
  const mistakeData = [
    [1, "grammar", "ideas settles", "ideas settle", "作文 · slow reading · §2", "2026-05-15"],
    [1, "grammar", "each of the students were", "each of the students was", "听写 · BBC", "2026-05-14"],
    [1, "spelling", "dramaticly", "dramatically", "听写 · BBC", "2026-05-15"],
    [1, "spelling", "cognation", "cognition", "作文 · slow reading", "2026-05-15"],
    [1, "word-choice", "antique", "archaic / quaint", "作文 · slow reading · §1", "2026-05-14"],
    [1, "spelling", "recieve", "receive", "作文 · 5月8日", "2026-05-08"],
    [1, "word-choice", "affect / effect", "affect (v.) · effect (n.)", "作文 · 5月10日", "2026-05-10"],
  ];
  for (const m of mistakeData) {
    insertMistake.run(...m);
  }

  const insertSession = sqlite.prepare(
    "INSERT INTO study_sessions (user_id, module, duration_minutes, created_at) VALUES (?, ?, ?, ?)"
  );
  for (let d = 0; d < 30; d++) {
    const date = new Date(now);
    date.setDate(date.getDate() - d);
    const dateStr = date.toISOString().slice(0, 19).replace("T", " ");
    if (Math.random() > 0.2) {
      insertSession.run(1, "vocab", 10 + Math.floor(Math.random() * 20), dateStr);
    }
    if (Math.random() > 0.5) {
      insertSession.run(1, "reading", 15 + Math.floor(Math.random() * 25), dateStr);
    }
    if (Math.random() > 0.7) {
      insertSession.run(1, "listening", 10 + Math.floor(Math.random() * 15), dateStr);
    }
  }

  // Demo listening episodes
  const insertEpisode = sqlite.prepare(
    "INSERT INTO listening_episodes (id, title, source, audio_url, transcript, level, duration_seconds) VALUES (?, ?, ?, ?, ?, ?, ?)"
  );
  const episodeData = [
    [
      1,
      "Daily News: Climate Change",
      "BBC",
      "",
      "Climate change is one of the most pressing issues of our time. Scientists warn that rising temperatures could lead to catastrophic consequences. Governments around the world are taking action to reduce carbon emissions. However, much more needs to be done to meet global targets. Renewable energy sources are becoming more affordable and accessible.",
      "B2",
      180,
    ],
    [
      2,
      "The History of Coffee",
      "Podcast",
      "",
      "Coffee originated in Ethiopia over a thousand years ago. Legend has it that a goat herder discovered coffee after noticing his goats became energetic after eating coffee berries. From Ethiopia, coffee spread to Yemen and then to the rest of the world. Today, coffee is one of the most traded commodities on the planet. Millions of people depend on coffee for their livelihoods.",
      "B1",
      240,
    ],
    [
      3,
      "Introduction to Machine Learning",
      "Tech Talk",
      "",
      "Machine learning is a subset of artificial intelligence. It allows computers to learn from data without being explicitly programmed. There are three main types of machine learning: supervised learning, unsupervised learning, and reinforcement learning. Each type has its own strengths and is suited to different kinds of problems. The field is advancing rapidly and transforming many industries.",
      "C1",
      300,
    ],
  ];
  for (const ep of episodeData) {
    insertEpisode.run(...ep);
  }

  // Demo speaking scenarios
  const insertScenario = sqlite.prepare(
    "INSERT OR IGNORE INTO speaking_scenarios (id, title, description, context_prompt, level) VALUES (?, ?, ?, ?, ?)"
  );
  const scenarioData = [
    [1, "Ordering at a Cafe", "Practice ordering drinks and food at a coffee shop.", "You are a friendly barista. Greet the customer, take their order, confirm it, and tell them the total. Speak clearly at moderate speed.", "A2"],
    [2, "Job Interview", "Practice answering common job interview questions.", "You are a friendly HR interviewer for a junior developer position. Ask about strengths, weaknesses, and experience. Be encouraging but professional.", "B2"],
    [3, "Travel Conversation", "Practice travel English: directions, ordering, hotels.", "You are a helpful local at a tourist destination. Be friendly and give recommendations for attractions, restaurants, and transportation.", "B1"],
  ];
  for (const sc of scenarioData) {
    insertScenario.run(...sc);
  }

  logger.info({ words: wordData.length, examples: exampleData.length, mistakes: mistakeData.length, episodes: episodeData.length, scenarios: scenarioData.length }, "Seed complete");
}

function createIndexes() {
  sqlite.exec(`
    CREATE INDEX IF NOT EXISTS idx_user_words_review ON user_words(user_id, next_review_at);
    CREATE INDEX IF NOT EXISTS idx_mistakes_user ON mistakes(user_id, category);
    CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id, item_type);
    CREATE INDEX IF NOT EXISTS idx_study_sessions_user ON study_sessions(user_id);
    CREATE INDEX IF NOT EXISTS idx_articles_level ON articles(level);
  `);
}

export async function initializeDatabase() {
  runMigrations();
  createIndexes();
  await seedIfEmpty();
}
