import Database from "better-sqlite3";
import { drizzle } from "drizzle-orm/better-sqlite3";
import * as schema from "./schema.js";
import bcrypt from "bcryptjs";

const sqlite = new Database("./data/lumen.db");
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");
const db = drizzle(sqlite, { schema });

async function seed() {
  console.log("Seeding database...");

  // Create tables
  sqlite.exec(`
    CREATE TABLE IF NOT EXISTS users (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      email TEXT NOT NULL UNIQUE,
      password_hash TEXT NOT NULL,
      target_level TEXT DEFAULT 'B2',
      daily_goal_minutes INTEGER DEFAULT 30,
      daily_new_words INTEGER DEFAULT 20,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word TEXT NOT NULL,
      pos TEXT DEFAULT '',
      definition TEXT NOT NULL,
      phonetic TEXT DEFAULT '',
      level TEXT DEFAULT 'B1',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS word_examples (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
      sentence TEXT NOT NULL,
      translation TEXT DEFAULT ''
    );

    CREATE TABLE IF NOT EXISTS user_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE,
      stage INTEGER DEFAULT 0,
      ease_factor REAL DEFAULT 2.5,
      interval_days INTEGER DEFAULT 0,
      repetitions INTEGER DEFAULT 0,
      next_review_at TEXT DEFAULT (datetime('now')),
      last_review_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      content TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      word_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS article_words (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      article_id INTEGER NOT NULL REFERENCES articles(id) ON DELETE CASCADE,
      word_id INTEGER NOT NULL REFERENCES words(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS mistakes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      category TEXT NOT NULL,
      from_text TEXT NOT NULL,
      to_text TEXT NOT NULL,
      source TEXT DEFAULT '',
      review_count INTEGER DEFAULT 0,
      reviewed_at TEXT,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS study_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      module TEXT NOT NULL,
      duration_minutes INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS speaking_scenarios (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      description TEXT DEFAULT '',
      context_prompt TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS speaking_sessions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      scenario_id INTEGER NOT NULL REFERENCES speaking_scenarios(id),
      score INTEGER DEFAULT 0,
      feedback TEXT DEFAULT '',
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
      key TEXT NOT NULL,
      value TEXT NOT NULL
    );
  `);

  // Demo user
  const hash = await bcrypt.hash("123456", 10);
  const userResult = sqlite.prepare(
    "INSERT OR IGNORE INTO users (id, name, email, password_hash) VALUES (?, ?, ?, ?)"
  );
  userResult.run(1, "林深", "demo@lumen.app", hash);
  console.log("  User: demo@lumen.app / 123456");

  // Sample words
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

  // Examples (2 per word, for first 10)
  for (let i = 0; i < exampleData.length; i++) {
    const wordId = Math.floor(i / 2) + 1;
    if (wordId > wordData.length) break;
    insertExample.run(wordId, exampleData[i][0], exampleData[i][1]);
  }

  // User words: some due today, some later
  const now = new Date();
  for (let i = 0; i < wordData.length; i++) {
    const daysOffset = i < 6 ? 0 : i < 9 ? 1 : 3; // 6 due today
    const reviewDate = new Date(now);
    reviewDate.setDate(reviewDate.getDate() + daysOffset);
    const dateStr = reviewDate.toISOString().slice(0, 19).replace("T", " ");
    insertUserWord.run(1, i + 1, Math.min(i + 1, 5), i < 3 ? 1 : 3, dateStr);
  }

  // Sample mistakes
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

  // Sample study sessions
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

  // Speaking scenarios
  const insertScenario = sqlite.prepare(
    "INSERT OR IGNORE INTO speaking_scenarios (id, title, description, context_prompt, level) VALUES (?, ?, ?, ?, ?)"
  );
  const scenarioData = [
    [1, "Ordering at a Cafe", "Practice ordering drinks and food at a coffee shop. Learn common expressions for cafes.", "You are a friendly barista at a busy coffee shop. Greet the customer, take their order (ask what they want to drink and eat), confirm the order, and tell them the total price. Keep the conversation natural and casual. The customer is a Chinese English learner — speak clearly and at moderate speed.", "A2"],
    [2, "Job Interview", "Practice answering common job interview questions in English. Build professional vocabulary.", "You are a friendly HR interviewer at a tech company conducting an interview for a junior software developer position. Ask typical interview questions: introduce yourself, strengths and weaknesses, why this company, experience with projects. Be encouraging but professional. The candidate is a Chinese English learner.", "B2"],
    [3, "Travel Conversation", "Practice travel-related English conversations: asking directions, ordering, checking into hotels.", "You are a helpful local at a popular tourist destination. The traveler (a Chinese English learner) may ask for directions, restaurant recommendations, or local tips. Be friendly and helpful. Speak naturally but clearly. Answer questions about nearby attractions, transportation, and local customs.", "B1"],
  ];
  for (const s of scenarioData) {
    insertScenario.run(...s);
  }
  console.log("  Speaking scenarios:", scenarioData.length);

  console.log("  Words:", wordData.length);
  console.log("  Examples:", exampleData.length);
  console.log("  Mistakes:", mistakeData.length);
  console.log("Seed complete!");
}

seed().catch(console.error);
