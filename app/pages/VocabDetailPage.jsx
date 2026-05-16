// VocabDetailPage — word deep dive with 5 tabs
function VocabDetailPage() {
  const { user } = useAuth();
  const [word, setWord] = useState(null);
  const [deepDive, setDeepDive] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [tab, setTab] = useState("senses");
  const [refreshing, setRefreshing] = useState(false);

  const wordId = parseInt(window.location.hash.split("/")[2] || "0");

  async function loadWord() {
    setLoading(true); setError("");
    try {
      const data = await window.api.wordDetail(wordId);
      setWord(data.word);
      loadDeepDive(data.word.word, data.word.definition);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  async function loadDeepDive(w, def) {
    try {
      const resp = await fetch("/api/ai/word-deep-dive", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("lumen_token") },
        body: JSON.stringify({ word: w, definition: def }),
      });
      const data = await resp.json();
      if (resp.ok) setDeepDive(data);
      else setError(data.error || "加载失败");
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function handleRefresh() {
    setRefreshing(true);
    try {
      const resp = await fetch("/api/ai/word-deep-dive/refresh", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("lumen_token") },
        body: JSON.stringify({ word: word.word, definition: word.definition }),
      });
      const data = await resp.json();
      if (resp.ok) setDeepDive(data);
    } catch (e) { /* keep current data */ }
    finally { setRefreshing(false); }
  }

  useEffect(() => { loadWord(); }, [wordId]);

  if (loading) return (
    <AppShell active="vocab" user={user} topbar={<TopBar title="单词详情" />}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "var(--page-px)" }}>
        <SkeletonLines />
      </div>
    </AppShell>
  );

  if (error || !word) return (
    <AppShell active="vocab" user={user} topbar={<TopBar title="单词详情" />}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "var(--page-px)" }}>
        <ErrorState message={error || "单词不存在"} onRetry={loadWord} />
      </div>
    </AppShell>
  );

  const tabs = [
    { key: "senses", label: "释义", content: deepDive?.senses || [] },
    { key: "examples", label: "例句", content: deepDive?.example_sentences || [] },
    { key: "collocations", label: "用法", content: deepDive?.collocations || [] },
    { key: "culture", label: "典故", text: deepDive?.etymology, extra: deepDive?.cultural_notes },
    { key: "related", label: "相关词", content: deepDive?.related_words || [] },
  ];

  const activeTab = tabs.find(t => t.key === tab) || tabs[0];

  return (
    <AppShell active="vocab" user={user} topbar={<TopBar title="单词详情" />}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "var(--page-px)" }}>
        {/* Hero */}
        <div style={{ display: "flex", alignItems: "baseline", gap: 14, marginBottom: 4 }}>
          <span className="serif" style={{ fontSize: 36, fontWeight: 500, letterSpacing: -0.5 }}>{word.word}</span>
          <span style={{ color: "var(--ink-4)", fontSize: 15 }}>{word.phonetic}</span>
          <Pill tone="coral">{word.pos || "?"}</Pill>
          {deepDive?.cached && <Pill tone="sage">已缓存</Pill>}
          <div style={{ marginLeft: "auto", display: "flex", gap: 6 }}>
            <button className="btn ghost sm" onClick={handleRefresh} disabled={refreshing}>
              <Icon name="refresh" size={13} /> {refreshing ? "中..." : "重新生成"}
            </button>
          </div>
        </div>
        <p style={{ color: "var(--ink-3)", fontSize: 13, margin: "4px 0 16px" }}>{word.definition}</p>

        {deepDive?.warnings && deepDive.warnings.length > 0 && (
          <div style={{ padding: "8px 14px", borderRadius: 10, background: "var(--amber-soft)", color: "#7A5824", fontSize: 12, marginBottom: 14 }}>
            <Icon name="zap" size={13} /> {deepDive.warnings.join("; ")}
          </div>
        )}

        {/* Tabs */}
        <div style={{ display: "flex", gap: 4, borderBottom: "1px solid var(--border)", marginBottom: 18 }}>
          {tabs.map(t => (
            <button key={t.key} className="btn ghost sm"
              onClick={() => setTab(t.key)}
              style={{
                padding: "8px 16px", borderRadius: "8px 8px 0 0", fontSize: 13,
                fontWeight: tab === t.key ? 600 : 400,
                color: tab === t.key ? "var(--coral)" : "var(--ink-3)",
                borderBottom: tab === t.key ? "2px solid var(--coral)" : "2px solid transparent",
              }}>
              {t.label}
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div style={{ minHeight: 200 }}>
          {/* Senses */}
          {tab === "senses" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
              {(deepDive?.senses || []).length === 0 && <EmptyState icon="book" title="暂无详细释义" description="点击上方'重新生成'获取 AI 深度分析" />}
              {(deepDive?.senses || []).map((s, i) => (
                <div key={i} style={{ padding: "12px 16px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: "var(--ink-4)", background: "var(--paper-2)", padding: "1px 6px", borderRadius: 4 }}>{s.register || "neutral"}</span>
                    <span style={{ fontWeight: 500 }}>{s.definition_cn}</span>
                  </div>
                  <div style={{ fontSize: 13, color: "var(--ink-3)" }}>{s.definition_en}</div>
                </div>
              ))}
            </div>
          )}

          {/* Examples */}
          {tab === "examples" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(deepDive?.example_sentences || []).length === 0 && <EmptyState icon="pen" title="暂无疑例句" />}
              {(deepDive?.example_sentences || []).map((ex, i) => (
                <div key={i} style={{ padding: "12px 16px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 14, marginBottom: 4, fontFamily: "var(--font-display)" }}>{ex.sentence}</div>
                  <div style={{ display: "flex", gap: 8, fontSize: 12, color: "var(--ink-3)" }}>
                    <span>{ex.translation}</span>
                    {ex.context && <Pill size="xs" tone="ghost">{ex.context}</Pill>}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Collocations */}
          {tab === "collocations" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
              {(deepDive?.collocations || []).length === 0 && <EmptyState icon="layers" title="暂无用法搭配" />}
              {(deepDive?.collocations || []).map((col, i) => (
                <div key={i} style={{ padding: "12px 16px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontWeight: 500, marginBottom: 2, fontFamily: "var(--font-mono)", fontSize: 13 }}>{col.pattern}</div>
                  <div style={{ fontSize: 12, color: "var(--ink-3)" }}>{col.meaning}</div>
                  {col.example && <div style={{ fontSize: 12, color: "var(--ink-4)", marginTop: 2, fontStyle: "italic" }}>"{col.example}"</div>}
                </div>
              ))}
            </div>
          )}

          {/* Culture tab: etymology + cultural_notes */}
          {tab === "culture" && (
            <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
              {deepDive?.etymology ? (
                <div style={{ padding: "14px 16px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 11, color: "var(--ink-4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>词源</div>
                  <div style={{ fontSize: 14, lineHeight: 1.7 }}>{deepDive.etymology}</div>
                </div>
              ) : <EmptyState icon="clock" title="暂无词源信息" />}
              {deepDive?.cultural_notes ? (
                <div style={{ padding: "14px 16px", background: "var(--surface)", borderRadius: 10, border: "1px solid var(--border)" }}>
                  <div style={{ fontSize: 11, color: "var(--ink-4)", marginBottom: 4, textTransform: "uppercase", letterSpacing: 1 }}>文化典故 / 常见误用</div>
                  <div style={{ fontSize: 14, lineHeight: 1.7 }}>{deepDive.cultural_notes}</div>
                </div>
              ) : null}
            </div>
          )}

          {/* Related words */}
          {tab === "related" && (
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {(deepDive?.related_words || []).length === 0 && <EmptyState icon="globe" title="暂无相关词" />}
              {(deepDive?.related_words || []).map((rw, i) => (
                <div key={i} style={{ padding: "8px 14px", background: "var(--surface)", borderRadius: 20, border: "1px solid var(--border)", display: "flex", alignItems: "center", gap: 8 }}>
                  <span style={{ fontWeight: 500 }}>{rw.word}</span>
                  <Pill size="xs" tone="ghost">{rw.relation}</Pill>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </AppShell>
  );
}
