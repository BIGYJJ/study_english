// API client — wraps fetch with JWT auth

const BASE = "/api";

function getToken() {
  return localStorage.getItem("lumen_token");
}

function setToken(token) {
  localStorage.setItem("lumen_token", token);
}

function clearToken() {
  localStorage.removeItem("lumen_token");
}

async function request(method, path, body) {
  const headers = { "Content-Type": "application/json" };
  const token = getToken();
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(BASE + path, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });

  const data = await res.json();

  if (!res.ok) {
    if (res.status === 401) {
      clearToken();
      window.location.hash = "#/login";
    }
    throw new Error(data.error || "请求失败");
  }
  return data;
}

window.api = {
  setToken,
  clearToken,

  // Auth
  login: (email, password) => request("POST", "/auth/login", { email, password }),
  register: (name, email, password) => request("POST", "/auth/register", { name, email, password }),
  me: () => request("GET", "/auth/me"),

  // Words
  words: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/words?${qs}`);
  },
  wordDetail: (id) => request("GET", `/words/${id}`),
  addWord: (word, autoEnrich = true) => request("POST", "/words", { word, autoEnrich }),
  reviewDue: (limit = 20) => request("GET", `/words/review/due?limit=${limit}`),
  submitReview: (userWordId, quality) => request("POST", "/words/review", { userWordId, quality }),

  // Articles
  articles: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/articles?${qs}`);
  },
  articleDetail: (id) => request("GET", `/articles/${id}`),
  createArticle: (title, source, content, level) =>
    request("POST", "/articles", { title, source, content, level }),

  // Mistakes
  mistakes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/mistakes?${qs}`);
  },
  addMistake: (category, fromText, toText, source) =>
    request("POST", "/mistakes", { category, fromText, toText, source }),
  deleteMistake: (id) => request("DELETE", `/mistakes/${id}`),

  // Stats
  stats: () => request("GET", "/stats"),
  radar: () => request("GET", "/stats/radar"),
  heatmap: () => request("GET", "/stats/heatmap"),

  // AI
  explainWord: (word) => request("POST", "/ai/explain", { word }),
  generateExamples: (word, count = 2) => request("POST", "/ai/examples", { word, count }),
  readingQuestion: (paragraph) => request("POST", "/ai/reading-question", { paragraph }),
  reviewWriting: (essay, topic = "") => request("POST", "/ai/review-writing", { essay, topic }),

  // Listening
  listeningEpisodes: (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request("GET", `/listening/episodes?${qs}`);
  },
  listeningEpisodeDetail: (id) => request("GET", `/listening/episodes/${id}`),
  submitDictation: (episodeId, sentenceIndex, userInput, correctText) =>
    request("POST", "/listening/dictation", { episodeId, sentenceIndex, userInput, correctText }),

  // Speaking
  speakingScenarios: () => request("GET", "/speaking/scenarios"),
  speakingScenario: (id) => request("GET", `/speaking/scenarios/${id}`),
  startSpeakingSession: (scenarioId) => request("POST", "/speaking/sessions", { scenarioId }),
  sendSpeakingMessage: (sessionId, text) => request("POST", `/speaking/sessions/${sessionId}/message`, { text }),
  endSpeakingSession: (sessionId) => request("POST", `/speaking/sessions/${sessionId}/end`),

  // Settings
  getProfile: () => request("GET", "/settings/profile"),
  updateProfile: (data) => request("PUT", "/settings/profile", data),
  changePassword: (currentPassword, newPassword) =>
    request("PUT", "/settings/password", { currentPassword, newPassword }),
  getPreferences: () => request("GET", "/settings/preferences"),
  updatePreferences: (data) => request("PUT", "/settings/preferences", data),
  exportData: () => request("GET", "/settings/export"),
  deleteAccount: () => request("POST", "/settings/delete-account"),
  exportAnki: async () => {
    const token = getToken();
    const res = await fetch("/api/settings/export-anki", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("导出失败");
    return res.blob();
  },
  exportAnkiApkg: async () => {
    const token = getToken();
    const res = await fetch("/api/settings/export-anki-apkg", {
      method: "POST",
      headers: { "Content-Type": "application/json", "Authorization": `Bearer ${token}` },
    });
    if (!res.ok) throw new Error("导出 .apkg 失败");
    return res.blob();
  },
};
