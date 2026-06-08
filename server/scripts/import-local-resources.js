import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import Database from "better-sqlite3";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const serverRoot = path.resolve(__dirname, "..");
const dbPath = process.env.DATABASE_URL || path.join(serverRoot, "data", "lumen.db");

fs.mkdirSync(path.dirname(dbPath), { recursive: true });

const sqlite = new Database(dbPath);
sqlite.pragma("journal_mode = WAL");
sqlite.pragma("foreign_keys = ON");

function ensureTables() {
  sqlite.exec(`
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
    CREATE TABLE IF NOT EXISTS articles (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      content TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      word_count INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE TABLE IF NOT EXISTS listening_episodes (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      title TEXT NOT NULL,
      source TEXT DEFAULT '',
      audio_url TEXT DEFAULT '',
      transcript TEXT NOT NULL,
      level TEXT DEFAULT 'B1',
      duration_seconds INTEGER DEFAULT 0,
      created_at TEXT DEFAULT (datetime('now'))
    );
    CREATE INDEX IF NOT EXISTS idx_words_word ON words(word);
    CREATE INDEX IF NOT EXISTS idx_articles_level ON articles(level);
    CREATE INDEX IF NOT EXISTS idx_listening_level ON listening_episodes(level);
  `);
}

const curatedWords = [
  ["ability", "n.", "能力；才能", "A2"],
  ["absorb", "v.", "吸收；理解；使全神贯注", "B1"],
  ["access", "n./v.", "入口；使用权；获取", "B1"],
  ["accurate", "adj.", "准确的；精确的", "B1"],
  ["achieve", "v.", "实现；达到", "B1"],
  ["adapt", "v.", "适应；改编", "B2"],
  ["adequate", "adj.", "足够的；合格的", "B2"],
  ["adjust", "v.", "调整；适应", "B1"],
  ["advocate", "v./n.", "提倡；拥护者", "C1"],
  ["allocate", "v.", "分配；拨出", "C1"],
  ["alternative", "n./adj.", "可选方案；替代的", "B1"],
  ["analyse", "v.", "分析", "B1"],
  ["approach", "n./v.", "方法；接近；处理", "B1"],
  ["appropriate", "adj.", "合适的；恰当的", "B2"],
  ["assess", "v.", "评估；评价", "B2"],
  ["assume", "v.", "假定；承担", "B2"],
  ["available", "adj.", "可用的；有空的", "A2"],
  ["aware", "adj.", "意识到的；知道的", "B1"],
  ["benefit", "n./v.", "好处；受益", "B1"],
  ["brief", "adj./n.", "简短的；摘要", "B1"],
  ["capacity", "n.", "容量；能力；职位", "B2"],
  ["challenge", "n./v.", "挑战；质疑", "B1"],
  ["clarify", "v.", "澄清；说明", "B2"],
  ["coherent", "adj.", "连贯的；一致的", "C1"],
  ["collaborate", "v.", "合作；协作", "B2"],
  ["commit", "v.", "承诺；投入；犯错", "B2"],
  ["community", "n.", "社区；群体", "A2"],
  ["compare", "v.", "比较；对照", "A2"],
  ["complex", "adj.", "复杂的", "B1"],
  ["component", "n.", "组成部分；组件", "B2"],
  ["concentrate", "v.", "集中注意力；浓缩", "B1"],
  ["concept", "n.", "概念；观念", "B2"],
  ["concern", "n./v.", "担忧；涉及；关心", "B1"],
  ["conduct", "v./n.", "实施；行为", "B2"],
  ["confirm", "v.", "确认；证实", "B1"],
  ["consequence", "n.", "结果；后果", "B2"],
  ["consistent", "adj.", "一致的；持续的", "B2"],
  ["context", "n.", "背景；语境", "B1"],
  ["contrast", "n./v.", "对比；形成对照", "B2"],
  ["contribute", "v.", "贡献；促成", "B2"],
  ["convenient", "adj.", "方便的", "B1"],
  ["credible", "adj.", "可信的", "C1"],
  ["crucial", "adj.", "关键的；至关重要的", "B2"],
  ["culture", "n.", "文化；培养", "A2"],
  ["decline", "v./n.", "下降；拒绝", "B2"],
  ["define", "v.", "定义；界定", "B1"],
  ["demonstrate", "v.", "证明；展示", "B2"],
  ["derive", "v.", "获得；起源于", "C1"],
  ["design", "n./v.", "设计；方案", "A2"],
  ["detect", "v.", "发现；察觉", "B2"],
  ["device", "n.", "设备；装置", "A2"],
  ["discipline", "n.", "学科；纪律", "B2"],
  ["distinct", "adj.", "明显不同的；清楚的", "B2"],
  ["diverse", "adj.", "多样的；不同的", "B2"],
  ["efficient", "adj.", "高效的", "B2"],
  ["emerge", "v.", "出现；浮现", "B2"],
  ["emphasis", "n.", "强调；重点", "B2"],
  ["enable", "v.", "使能够；启用", "B2"],
  ["encounter", "v./n.", "遇到；遭遇", "B2"],
  ["enhance", "v.", "提高；增强", "B2"],
  ["ensure", "v.", "确保；保证", "B2"],
  ["evaluate", "v.", "评价；评估", "B2"],
  ["evidence", "n.", "证据；迹象", "B1"],
  ["expand", "v.", "扩大；扩展", "B1"],
  ["factor", "n.", "因素；因子", "B1"],
  ["feature", "n./v.", "特征；以……为特色", "B1"],
  ["flexible", "adj.", "灵活的；可变通的", "B2"],
  ["focus", "n./v.", "焦点；集中", "A2"],
  ["generate", "v.", "产生；生成", "B2"],
  ["identify", "v.", "识别；确认", "B1"],
  ["illustrate", "v.", "说明；阐明", "B2"],
  ["impact", "n./v.", "影响；冲击", "B1"],
  ["implement", "v.", "实施；执行", "B2"],
  ["imply", "v.", "暗示；意味着", "B2"],
  ["improve", "v.", "改善；提高", "A2"],
  ["incentive", "n.", "激励；诱因", "C1"],
  ["income", "n.", "收入", "B1"],
  ["indicate", "v.", "表明；指出", "B1"],
  ["individual", "n./adj.", "个人；单独的", "B1"],
  ["influence", "n./v.", "影响；作用", "B1"],
  ["initiative", "n.", "倡议；主动性", "B2"],
  ["insight", "n.", "洞察；见解", "B2"],
  ["integrate", "v.", "整合；融入", "B2"],
  ["interpret", "v.", "解释；口译", "B2"],
  ["issue", "n.", "问题；议题；期号", "B1"],
  ["justify", "v.", "证明……合理；辩护", "B2"],
  ["maintain", "v.", "维持；保养；坚持认为", "B2"],
  ["method", "n.", "方法；方式", "A2"],
  ["monitor", "v./n.", "监测；显示器", "B2"],
  ["obtain", "v.", "获得；取得", "B2"],
  ["occur", "v.", "发生；出现", "B1"],
  ["option", "n.", "选择；选项", "A2"],
  ["participate", "v.", "参加；参与", "B1"],
  ["perspective", "n.", "视角；观点", "B2"],
  ["policy", "n.", "政策；方针", "B1"],
  ["potential", "adj./n.", "潜在的；潜力", "B2"],
  ["predict", "v.", "预测；预言", "B1"],
  ["principle", "n.", "原则；原理", "B2"],
  ["priority", "n.", "优先事项；优先权", "B2"],
  ["process", "n./v.", "过程；处理", "A2"],
  ["promote", "v.", "促进；推广；晋升", "B2"],
  ["proportion", "n.", "比例；部分", "B2"],
  ["pursue", "v.", "追求；从事", "B2"],
  ["range", "n./v.", "范围；变化", "B1"],
  ["reliable", "adj.", "可靠的；可信赖的", "B1"],
  ["require", "v.", "需要；要求", "B1"],
  ["resource", "n.", "资源；资料", "B1"],
  ["respond", "v.", "回应；作出反应", "B1"],
  ["restrict", "v.", "限制；约束", "B2"],
  ["retain", "v.", "保留；保持", "B2"],
  ["significant", "adj.", "重要的；显著的", "B2"],
  ["source", "n.", "来源；出处", "A2"],
  ["specific", "adj.", "具体的；特定的", "B1"],
  ["strategy", "n.", "策略；战略", "B2"],
  ["structure", "n./v.", "结构；组织", "B1"],
  ["sustain", "v.", "维持；支撑", "C1"],
  ["technical", "adj.", "技术的；专业的", "B1"],
  ["transform", "v.", "转变；改造", "B2"],
  ["valid", "adj.", "有效的；合理的", "B2"],
  ["vary", "v.", "变化；不同", "B1"],
  ["version", "n.", "版本；说法", "B1"],
  ["welfare", "n.", "福利；幸福", "B2"],
];

const readingTopics = [
  ["urban gardens", "neighborhood volunteers", "fresh food", "shared spaces", "local councils"],
  ["public transport", "commuters", "cleaner air", "daily routines", "city planners"],
  ["remote work", "small teams", "flexible schedules", "clear communication", "digital tools"],
  ["climate adaptation", "coastal towns", "flood barriers", "risk maps", "community drills"],
  ["library renewal", "students", "quiet study", "public programs", "digital access"],
  ["healthy sleep", "teenagers", "screen habits", "regular routines", "family support"],
  ["food waste", "restaurants", "smart menus", "donation networks", "kitchen planning"],
  ["financial literacy", "young adults", "budget choices", "long-term goals", "practical lessons"],
  ["language learning", "adult learners", "daily practice", "listening habits", "confidence"],
  ["renewable energy", "engineers", "solar panels", "storage systems", "local investment"],
  ["museum design", "visitors", "interactive exhibits", "clear stories", "cultural memory"],
  ["water conservation", "farmers", "efficient irrigation", "weather data", "soil health"],
  ["online privacy", "families", "strong passwords", "data choices", "safer habits"],
  ["sports science", "coaches", "recovery plans", "training data", "injury prevention"],
  ["workplace feedback", "managers", "specific comments", "trust", "better performance"],
  ["school projects", "teachers", "group roles", "research skills", "presentation practice"],
  ["mental health", "employees", "rest breaks", "open conversations", "balanced workloads"],
  ["wildlife corridors", "researchers", "safe routes", "habitat maps", "long-term monitoring"],
  ["local history", "residents", "old photographs", "oral interviews", "shared identity"],
  ["technology ethics", "designers", "fair systems", "human judgement", "clear rules"],
];

const levels = ["A2", "B1", "B2", "C1"];
const adjectives = ["practical", "steady", "thoughtful", "flexible", "reliable", "creative", "careful", "ambitious"];
const transitions = ["At first", "Over time", "In practice", "For many people", "As a result", "The main lesson is"];
const verbs = ["improve", "support", "reduce", "connect", "protect", "organize", "measure", "explain"];

function wordCount(text) {
  return text.trim().split(/\s+/).filter(Boolean).length;
}

function pick(list, index) {
  return list[index % list.length];
}

function estimateLevel(index) {
  return levels[index % levels.length];
}

function createArticle(index) {
  const topic = pick(readingTopics, index);
  const [subject, people, benefit, method, institution] = topic;
  const adj = pick(adjectives, index);
  const verb = pick(verbs, index + 3);
  const level = estimateLevel(index);
  const title = `Local Reading ${String(index + 1).padStart(4, "0")}: ${toTitleCase(subject)}`;
  const focus = pick(curatedWords, index)[0];
  const t1 = pick(transitions, index);
  const t2 = pick(transitions, index + 2);
  const t3 = pick(transitions, index + 4);
  const content = [
    `${t1}, ${subject} can look like a small topic, but it often reveals how a community solves larger problems. In one local project, ${people} studied the situation, wrote down the main constraints, and chose a ${adj} plan that ordinary residents could understand. The first goal was not to create a perfect system. It was to ${verb} daily decisions and make the benefit visible within a few weeks.`,
    `${t2}, the team focused on ${method}. They compared several options, collected evidence, and invited people with different perspectives to test the plan. This process helped them identify what was useful and what was merely attractive on paper. When a plan was too complex, they simplified the structure and explained the reason in plain language.`,
    `${t3}, the project showed that ${benefit} depends on consistent habits as much as new technology. ${institution} provided resources, but the strongest results came from people who maintained small routines and shared feedback. The word "${focus}" is useful here because learners can use it to describe progress, responsibility, and change in a precise way.`,
  ].join("\n\n");

  return {
    title,
    source: "Lumen Local Reading",
    content,
    level,
    wordCount: wordCount(content),
  };
}

function createListening(index) {
  const topic = pick(readingTopics, index + 7);
  const [subject, people, benefit, method, institution] = topic;
  const level = estimateLevel(index + 1);
  const title = `Local Listening ${String(index + 1).padStart(4, "0")}: ${toTitleCase(subject)}`;
  const transcript = [
    `Today we are looking at ${subject}.`,
    `The story begins with ${people} who noticed a simple problem in their daily life.`,
    `They tried to use ${method} before asking for a larger solution.`,
    `This choice made the project easier to explain and easier to repeat.`,
    `${institution} helped with resources, but the most important change was a habit.`,
    `People checked their progress each week and talked honestly about what did not work.`,
    `In the end, the project created ${benefit} and gave the group more confidence.`,
    `Listen again and notice how the speaker links cause, action, and result.`,
  ].join(" ");

  return {
    title,
    source: "Lumen Local TTS",
    audioUrl: "",
    transcript,
    level,
    durationSeconds: Math.max(45, Math.round(wordCount(transcript) / 2.35)),
  };
}

function toTitleCase(text) {
  return text.replace(/\b\w/g, (m) => m.toUpperCase());
}

function dictionaryCandidates() {
  return [
    process.env.LUMEN_DICTIONARY_PATH,
    "C:\\Program Files\\CodeBlocks\\share\\CodeBlocks\\SpellChecker\\en_US.dic",
    "C:\\Program Files (x86)\\CodeBlocks\\share\\CodeBlocks\\SpellChecker\\en_US.dic",
  ].filter(Boolean);
}

function readDictionaryWords() {
  for (const file of dictionaryCandidates()) {
    if (!fs.existsSync(file)) continue;
    const lines = fs.readFileSync(file, "utf8").split(/\r?\n/);
    const words = new Set();
    for (const line of lines) {
      const raw = line.split("/")[0].trim().toLowerCase();
      if (/^[a-z][a-z-]{1,23}$/.test(raw)) words.add(raw);
    }
    return { file, words: [...words].sort((a, b) => a.localeCompare(b)) };
  }

  const fallback = new Set(curatedWords.map(([word]) => word));
  for (const topic of readingTopics) {
    for (const part of topic.join(" ").split(/\s+/)) {
      const word = part.toLowerCase().replace(/[^a-z-]/g, "");
      if (word.length > 1) fallback.add(word);
    }
  }
  return { file: "built-in fallback", words: [...fallback].sort((a, b) => a.localeCompare(b)) };
}

function genericLevel(word) {
  if (word.length <= 4) return "A1";
  if (word.length <= 6) return "A2";
  if (word.length <= 8) return "B1";
  if (word.length <= 11) return "B2";
  return "C1";
}

function genericDefinition(word) {
  return `本地词典词条：${word}。暂无中文释义，可作为拼写、检索和生词卡片条目。`;
}

function exampleFor(word, definition) {
  return [
    `A clear example can help you remember the word "${word}" in context.`,
    `通过语境记忆 "${word}"：${definition}`,
  ];
}

ensureTables();

const existingWord = sqlite.prepare("SELECT id, definition FROM words WHERE word = ?");
const insertWord = sqlite.prepare(
  "INSERT INTO words (word, pos, definition, phonetic, level) VALUES (?, ?, ?, ?, ?)"
);
const updateWord = sqlite.prepare(
  "UPDATE words SET pos = ?, definition = ?, phonetic = ?, level = ? WHERE id = ?"
);
const existingExample = sqlite.prepare(
  "SELECT id FROM word_examples WHERE word_id = ? AND sentence = ?"
);
const insertExample = sqlite.prepare(
  "INSERT INTO word_examples (word_id, sentence, translation) VALUES (?, ?, ?)"
);
const existingArticle = sqlite.prepare("SELECT id FROM articles WHERE title = ? AND source = ?");
const insertArticle = sqlite.prepare(
  "INSERT INTO articles (title, source, content, level, word_count) VALUES (?, ?, ?, ?, ?)"
);
const existingEpisode = sqlite.prepare("SELECT id FROM listening_episodes WHERE title = ? AND source = ?");
const insertEpisode = sqlite.prepare(
  "INSERT INTO listening_episodes (title, source, audio_url, transcript, level, duration_seconds) VALUES (?, ?, ?, ?, ?, ?)"
);

let insertedWords = 0;
let updatedWords = 0;
let insertedExamples = 0;
let insertedArticles = 0;
let insertedEpisodes = 0;

const curatedMap = new Map(curatedWords.map((entry) => [entry[0], entry]));
const dictionary = readDictionaryWords();

sqlite.transaction(() => {
  for (const word of dictionary.words) {
    const curated = curatedMap.get(word);
    const pos = curated?.[1] || "";
    const definition = curated?.[2] || genericDefinition(word);
    const level = curated?.[3] || genericLevel(word);
    const row = existingWord.get(word);

    let wordId;
    if (!row) {
      const result = insertWord.run(word, pos, definition, "", level);
      wordId = Number(result.lastInsertRowid);
      insertedWords += 1;
    } else {
      wordId = row.id;
      if (curated && row.definition.startsWith("本地词典词条：")) {
        updateWord.run(pos, definition, "", level, row.id);
        updatedWords += 1;
      }
    }

    if (curated) {
      const [sentence, translation] = exampleFor(word, definition);
      if (!existingExample.get(wordId, sentence)) {
        insertExample.run(wordId, sentence, translation);
        insertedExamples += 1;
      }
    }
  }

  for (const [word, pos, definition, level] of curatedWords) {
    const row = existingWord.get(word);
    let wordId = row?.id;
    if (!wordId) {
      const result = insertWord.run(word, pos, definition, "", level);
      wordId = Number(result.lastInsertRowid);
      insertedWords += 1;
    } else if (row.definition.startsWith("本地词典词条：")) {
      updateWord.run(pos, definition, "", level, row.id);
      updatedWords += 1;
    }
    const [sentence, translation] = exampleFor(word, definition);
    if (!existingExample.get(wordId, sentence)) {
      insertExample.run(wordId, sentence, translation);
      insertedExamples += 1;
    }
  }

  for (let i = 0; i < 1200; i += 1) {
    const article = createArticle(i);
    if (!existingArticle.get(article.title, article.source)) {
      insertArticle.run(article.title, article.source, article.content, article.level, article.wordCount);
      insertedArticles += 1;
    }

    const episode = createListening(i);
    if (!existingEpisode.get(episode.title, episode.source)) {
      insertEpisode.run(
        episode.title,
        episode.source,
        episode.audioUrl,
        episode.transcript,
        episode.level,
        episode.durationSeconds
      );
      insertedEpisodes += 1;
    }
  }
})();

const counts = {
  words: sqlite.prepare("SELECT COUNT(*) AS count FROM words").get().count,
  examples: sqlite.prepare("SELECT COUNT(*) AS count FROM word_examples").get().count,
  articles: sqlite.prepare("SELECT COUNT(*) AS count FROM articles").get().count,
  listeningEpisodes: sqlite.prepare("SELECT COUNT(*) AS count FROM listening_episodes").get().count,
};

try {
  sqlite.pragma("wal_checkpoint(TRUNCATE)");
} catch {
  // A running dev server may keep the WAL open; the data is still committed.
}

console.log(JSON.stringify({
  database: dbPath,
  dictionarySource: dictionary.file,
  imported: {
    words: insertedWords,
    updatedWords,
    examples: insertedExamples,
    articles: insertedArticles,
    listeningEpisodes: insertedEpisodes,
  },
  totals: counts,
}, null, 2));
