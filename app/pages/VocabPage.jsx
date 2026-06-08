// Vocab — word list with real data
function VocabPage() {
  const { user } = useAuth();
  const [view, setView] = useState("review");
  const [words, setWords] = useState([]);
  const [total, setTotal] = useState(0);
  const [dueCount, setDueCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const [page, setPage] = useState(1);
  const [showAddWord, setShowAddWord] = useState(false);
  const [newWord, setNewWord] = useState("");
  const [addingWord, setAddingWord] = useState(false);
  const [warnings, setWarnings] = useState(null);
  const limit = 30;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  async function loadWords() {
    setLoading(true);
    setError("");
    try {
      const params = { search, page: String(page), limit: String(limit) };
      const data = view === "dictionary"
        ? await window.api.dictionaryWords(params)
        : await window.api.words(params);
      setWords(data.words);
      setTotal(data.total);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function loadDueCount() {
    try {
      const data = await window.api.reviewDue(100);
      setDueCount(data.total);
    } catch (e) {
      console.warn("loadDueCount failed:", e.message);
    }
  }

  useEffect(() => { loadWords(); loadDueCount(); }, [page, search, view]);

  function handleSearch() {
    setPage(1);
    setSearch(searchInput.trim());
  }

  function handleSearchKey(e) {
    if (e.key === "Enter") handleSearch();
  }

  async function handleAddWord() {
    if (!newWord.trim()) return;
    setAddingWord(true);
    try {
      const result = await window.api.addWord(newWord.trim(), true);
      setNewWord("");
      setShowAddWord(false);
      setAddingWord(false);
      if (result.warnings && result.warnings.length > 0) {
        setWarnings(result.warnings);
      } else {
        setWarnings(null);
      }
      loadWords();
      loadDueCount();
    } catch (e) {
      alert("添加失败: " + e.message);
      setAddingWord(false);
    }
  }

  async function handleAddDictionaryWord(word, event) {
    event.stopPropagation();
    setAddingWord(true);
    try {
      await window.api.addWord(word.word, false);
      await loadWords();
      await loadDueCount();
    } catch (e) {
      alert("加入复习失败: " + e.message);
    } finally {
      setAddingWord(false);
    }
  }

  return (
    <AppShell active="vocab" user={user} topbar={
      <TopBar title="词汇" right={
        <>
          <div style={{ display: "flex", background: "var(--paper-2)", padding: 3, borderRadius: 9 }}>
            {[
              ["review", "我的复习"],
              ["dictionary", "本地词典"],
            ].map(([key, label]) => (
              <button key={key} className="btn ghost sm" onClick={() => { setView(key); setPage(1); }}
                style={{
                  height: 28,
                  padding: "0 10px",
                  borderRadius: 7,
                  background: view === key ? "var(--surface)" : "transparent",
                  boxShadow: view === key ? "var(--shadow-sm)" : "none",
                  color: view === key ? "var(--ink)" : "var(--ink-3)",
                }}>
                {label}
              </button>
            ))}
          </div>
          <button className="btn outline sm" onClick={() => setShowAddWord(v => !v)}>
            <Icon name="plus" size={12} /> 添加单词
          </button>
          <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
            <input type="text" value={searchInput} onChange={e => setSearchInput(e.target.value)}
              onKeyDown={handleSearchKey} placeholder="搜索..."
              style={{
                height: 32, padding: "0 10px", borderRadius: 8, border: "1px solid var(--border)",
                background: "var(--surface)", fontSize: 12.5, color: "var(--ink)", outline: "none", width: 120,
              }} />
            <button className="btn ghost sm" onClick={handleSearch} aria-label="搜索"><Icon name="search" size={14} /></button>
          </div>
          <button className="btn primary sm" onClick={() => navigate("/vocab/review")}>
            <Icon name="play" size={11} /> 开始复习 ({dueCount})
          </button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
        {/* Due banner */}
        {view === "review" && dueCount > 0 && (
          <Card padding={18} style={{ background: "linear-gradient(120deg, #FFFCF6 30%, #F1D9CC 130%)", border: "none", marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
              <div>
                <div style={{ fontSize: 11.5, color: "var(--coral)", fontWeight: 600, letterSpacing: 1, textTransform: "uppercase" }}>今日到期</div>
                <span className="serif" style={{ fontSize: 40, fontWeight: 500, letterSpacing: -1 }}>{dueCount}</span>
                <span style={{ fontSize: 13, color: "var(--ink-3)", marginLeft: 8 }}>张卡片</span>
              </div>
              <button className="btn primary" onClick={() => navigate("/vocab/review")}>开始复习</button>
            </div>
          </Card>
        )}

        {/* Inline add-word — always accessible */}
        {showAddWord && (
          <Card padding={16} style={{ marginBottom: 16, background: "var(--coral-tint)", border: "1px dashed var(--coral)" }}>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <span style={{ fontSize: 13, fontWeight: 500, color: "var(--coral)" }}>添加新单词</span>
              <input type="text" value={newWord} onChange={e => setNewWord(e.target.value)}
                onKeyDown={e => e.key === "Enter" && handleAddWord()}
                placeholder="输入英文单词，AI 自动释义..."
                autoFocus
                style={{
                  flex: 1, height: 36, padding: "0 12px", borderRadius: 9, border: "1px solid var(--border)",
                  background: "var(--surface)", fontSize: 13.5, color: "var(--ink)", outline: "none",
                }} />
              <button className="btn primary sm" onClick={handleAddWord} disabled={addingWord || !newWord.trim()}>
                {addingWord ? "添加中..." : "添加"}
              </button>
              <button className="btn ghost sm" onClick={() => { setShowAddWord(false); setNewWord(""); }}>取消</button>
            </div>
          </Card>
        )}

        {warnings && warnings.length > 0 && (
          <div style={{
            marginTop: 12, padding: "8px 14px", borderRadius: 10,
            background: "var(--amber-soft)", color: "#7A5824", fontSize: 12,
            display: "flex", alignItems: "center", gap: 8
          }}>
            <Icon name="zap" size={13} /> AI 注解部分缺失：{warnings.join(", ")}
          </div>
        )}

        {/* Word list */}
        {loading ? (
          <div><SkeletonLines /></div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--rose)" }}>
            {error} <button className="btn ghost sm" onClick={loadWords}>重试</button>
          </div>
        ) : words.length === 0 && !search ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ width: 64, height: 64, borderRadius: 14, background: "var(--coral-soft)", color: "var(--coral)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Icon name="layers" size={28} />
            </div>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>{view === "dictionary" ? "本地词典为空" : "还没有词书"}</h3>
            <p style={{ color: "var(--ink-3)", fontSize: 13, marginBottom: 16 }}>
              {view === "dictionary" ? "请运行 npm run resources:import 导入本地词典资源" : "点击上方“添加单词”按钮导入词库"}
            </p>
            {view === "review" && <button className="btn primary sm" onClick={() => setShowAddWord(true)}>添加第一个单词</button>}
          </div>
        ) : words.length === 0 && search ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <p style={{ color: "var(--ink-3)", fontSize: 14 }}>未找到匹配 “{search}” 的单词</p>
            <button className="btn ghost sm" onClick={() => { setSearch(""); setSearchInput(""); }}>清除搜索</button>
          </div>
        ) : (
          <>
            <Card padding={0}>
              {words.map((w, i) => (
                <div key={w.id} style={{
                  display: "grid", gridTemplateColumns: "var(--table-vocab-cols)",
                  alignItems: "center", gap: 14, padding: "14px 18px",
                  borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                  cursor: "pointer",
                }} onClick={() => navigate(`/vocab/${w.id}`)}>
                  <div>
                    <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                      <span className="serif" style={{ fontSize: 17, fontWeight: 500 }}>{w.word}</span>
                      <span style={{ fontSize: 11, color: "var(--ink-4)", fontStyle: "italic" }}>{w.pos}</span>
                    </div>
                    <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-4)", marginTop: 2 }}>{w.phonetic}</div>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink-2)", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                    {w.definition}
                  </div>
                  <Pill tone={w.inReview || w.stage != null ? (w.stage >= 6 ? "sage" : w.stage > 0 ? "coral" : "neutral") : "sky"} size="xs">
                    {view === "dictionary"
                      ? (w.inReview ? (w.stage >= 6 ? "已掌握" : w.stage > 0 ? `阶段 ${w.stage}` : "已加入") : w.level)
                      : (w.stage >= 6 ? "已掌握" : w.stage > 0 ? `阶段 ${w.stage}` : "新")}
                  </Pill>
                  {view === "dictionary" && !w.inReview ? (
                    <button className="btn ghost sm" onClick={(e) => handleAddDictionaryWord(w, e)} disabled={addingWord}
                      style={{ justifySelf: "end" }}>
                      加入复习
                    </button>
                  ) : (
                    <span style={{ fontSize: 12, color: w.nextReviewAt && w.nextReviewAt <= new Date().toISOString() ? "var(--coral)" : "var(--ink-3)", textAlign: "right", fontWeight: w.nextReviewAt && w.nextReviewAt <= new Date().toISOString() ? 500 : 400 }}>
                      {w.nextReviewAt ? (new Date(w.nextReviewAt) <= new Date() ? "今天" : w.nextReviewAt.slice(0, 10)) : (view === "dictionary" ? "已在复习" : "从未复习")}
                    </span>
                  )}
                </div>
              ))}
            </Card>
            {/* Pagination */}
            {totalPages > 1 && (
              <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 20 }}>
                <button className="btn ghost sm" onClick={() => setPage(p => Math.max(1, p - 1))} disabled={page <= 1}>
                  <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 上一页
                </button>
                <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>{page} / {totalPages}</span>
                <button className="btn ghost sm" onClick={() => setPage(p => Math.min(totalPages, p + 1))} disabled={page >= totalPages}>
                  下一页 <Icon name="chevron" size={12} />
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </AppShell>
  );
}
