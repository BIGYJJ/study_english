// Reading — article list + detail
function ReadingPage({ id }) {
  const { user } = useAuth();

  if (id) {
    return <ReadingDetail id={id} user={user} />;
  }
  return <ReadingList user={user} />;
}

function ReadingList({ user }) {
  const [articles, setArticles] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [showImport, setShowImport] = useState(false);
  const [importUrl, setImportUrl] = useState("");
  const [importText, setImportText] = useState("");
  const [importTitle, setImportTitle] = useState("");
  const [importTab, setImportTab] = useState("url");
  const [importing, setImporting] = useState(false);
  const [showDiscover, setShowDiscover] = useState(false);
  const [discoverTopic, setDiscoverTopic] = useState("");
  const [discoverResults, setDiscoverResults] = useState(null);
  const [discovering, setDiscovering] = useState(false);
  const limit = 20;
  const totalPages = Math.max(1, Math.ceil(total / limit));

  useEffect(() => {
    setLoading(true);
    setError("");
    window.api.articles({ page: String(page), limit: String(limit) })
      .then(data => { setArticles(data.articles); setTotal(data.total); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [page]);

  if (loading) return <AppShell active="reading" user={user} topbar={<TopBar title="阅读" />}>
    <div style={{ padding: `0 var(--page-px)` }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="reading" user={user} topbar={<TopBar title="阅读" />}>
    <ErrorState message={error} onRetry={() => window.location.reload()} />
  </AppShell>;

  async function handleImportUrl() {
    if (!importUrl.trim()) return;
    setImporting(true);
    try {
      const resp = await fetch("/api/articles/import-url", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("lumen_token") },
        body: JSON.stringify({ url: importUrl.trim() }),
      });
      const data = await resp.json();
      if (!resp.ok) throw new Error(data.error);
      setShowImport(false);
      navigate(`/reading/${data.articleId}`);
    } catch (e) {
      alert("导入失败: " + e.message);
    } finally {
      setImporting(false);
    }
  }

  async function handleImportText() {
    if (!importTitle.trim() || !importText.trim()) return;
    setImporting(true);
    try {
      const data = await window.api.createArticle(importTitle.trim(), "manual", importText.trim(), "B1");
      setShowImport(false);
      navigate(`/reading/${data.id}`);
    } catch (e) {
      alert("导入失败: " + e.message);
    } finally {
      setImporting(false);
    }
  }

  async function handleDiscover() {
    if (!discoverTopic.trim()) return;
    setDiscovering(true);
    try {
      const resp = await fetch("/api/articles/discover", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("lumen_token") },
        body: JSON.stringify({ topic: discoverTopic.trim() }),
      });
      const data = await resp.json();
      if (resp.ok) setDiscoverResults(data.results || []);
      else throw new Error(data.error);
    } catch (e) {
      alert("搜索失败: " + e.message);
    } finally {
      setDiscovering(false);
    }
  }

  return (
    <AppShell active="reading" user={user} topbar={<TopBar title="阅读" right={
      <div style={{ display: "flex", gap: 6 }}>
        <button className="btn ghost sm" onClick={() => setShowDiscover(true)}>
          <Icon name="search" size={13} /> AI 发现
        </button>
        <button className="btn primary sm" onClick={() => setShowImport(true)}>
          <Icon name="plus" size={13} /> 导入
        </button>
      </div>
    } />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>

        {/* Import Modal */}
        {showImport && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.3)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowImport(false); }}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 28, width: 520, maxHeight: "80%", overflow: "auto", boxShadow: "0 8px 40px rgba(0,0,0,.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 20 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}>导入文章</span>
                <button className="btn ghost sm" onClick={() => setShowImport(false)}><Icon name="cross" size={14} /></button>
              </div>
              <div style={{ display: "flex", gap: 4, marginBottom: 16, borderBottom: "1px solid var(--border)" }}>
                {["url", "paste"].map(t => (
                  <button key={t} className="btn ghost sm"
                    onClick={() => setImportTab(t)}
                    style={{ padding: "8px 16px", borderRadius: "8px 8px 0 0", fontWeight: importTab === t ? 600 : 400, color: importTab === t ? "var(--coral)" : "var(--ink-3)", borderBottom: importTab === t ? "2px solid var(--coral)" : "none" }}>
                    {t === "url" ? "URL 导入" : "粘贴文本"}
                  </button>
                ))}
              </div>
              {importTab === "url" ? (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <input type="url" value={importUrl} onChange={e => setImportUrl(e.target.value)} placeholder="https://example.com/article"
                    style={{ height: 40, padding: "0 14px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none" }} />
                  <button className="btn primary" onClick={handleImportUrl} disabled={importing || !importUrl.trim()}>{importing ? "导入中..." : "导入 URL"}</button>
                </div>
              ) : (
                <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                  <input type="text" value={importTitle} onChange={e => setImportTitle(e.target.value)} placeholder="文章标题"
                    style={{ height: 40, padding: "0 14px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none" }} />
                  <textarea value={importText} onChange={e => setImportText(e.target.value)} placeholder="粘贴文章正文..."
                    style={{ width: "100%", height: 200, padding: 14, borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none", resize: "vertical", fontFamily: "var(--font-display)", lineHeight: 1.7 }} />
                  <button className="btn primary" onClick={handleImportText} disabled={importing || !importTitle.trim() || !importText.trim()}>{importing ? "导入中..." : "粘贴导入"}</button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Discover Modal */}
        {showDiscover && (
          <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,.3)", zIndex: 200, display: "flex", alignItems: "center", justifyContent: "center" }}
            onClick={(e) => { if (e.target === e.currentTarget) setShowDiscover(false); }}>
            <div style={{ background: "var(--surface)", borderRadius: 16, padding: 28, width: 600, maxHeight: "80%", overflow: "auto", boxShadow: "0 8px 40px rgba(0,0,0,.2)" }}>
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
                <span style={{ fontSize: 16, fontWeight: 600 }}><Icon name="search" size={15} /> AI 发现文章</span>
                <button className="btn ghost sm" onClick={() => setShowDiscover(false)}><Icon name="cross" size={14} /></button>
              </div>
              <div style={{ display: "flex", gap: 8, marginBottom: 16 }}>
                <input value={discoverTopic} onChange={e => setDiscoverTopic(e.target.value)} placeholder="搜索主题，如 climate change B2"
                  onKeyDown={e => e.key === "Enter" && handleDiscover()}
                  style={{ flex: 1, height: 40, padding: "0 14px", borderRadius: 10, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none" }} />
                <button className="btn primary sm" onClick={handleDiscover} disabled={discovering}
                  style={{ borderRadius: 10, height: 40 }}>{discovering ? "搜索中..." : "搜索"}</button>
              </div>
              {discoverResults && discoverResults.length > 0 && (
                <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
                  {discoverResults.map((r, i) => (
                    <div key={i} style={{ padding: "14px 16px", borderRadius: 10, border: "1px solid var(--border)" }}>
                      <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 4 }}>
                        <span style={{ fontWeight: 600, fontSize: 14 }}>{r.title}</span>
                        <Pill size="xs" tone="neutral">{r.estimatedLevel || "B2"}</Pill>
                        {r.source === "AI-generated" && <Pill size="xs" tone="amber">AI 生成</Pill>}
                      </div>
                      <div style={{ fontSize: 12, color: "var(--ink-3)" }}>{r.summary}</div>
                      <div style={{ display: "flex", gap: 6, marginTop: 6 }}>
                        {r.url && (
                          <button className="btn ghost sm" onClick={() => { setImportUrl(r.url); setImportTab("url"); setShowDiscover(false); setShowImport(true); }}>
                            <Icon name="plus" size={11} /> 导入
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
              {discoverResults && discoverResults.length === 0 && (
                <div style={{ textAlign: "center", padding: 40, color: "var(--ink-3)" }}>未找到结果，换一个主题试试</div>
              )}
            </div>
          </div>
        )}

        {articles.length === 0 ? (
          <EmptyState icon="book" title="文库为空" description="点击'导入'粘贴文章或通过 URL 导入" />
        ) : (
          <>
            <Card padding={0}>
              {articles.map((a, i) => (
                <div key={a.id} style={{
                  padding: "16px 20px", borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                  cursor: "pointer",
                }} onClick={() => navigate(`/reading/${a.id}`)}>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <span className="serif" style={{ fontSize: 16, fontWeight: 500 }}>{a.title}</span>
                    <Pill tone="neutral" size="xs">{a.level}</Pill>
                    <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--ink-4)" }}>{a.wordCount} 词</span>
                  </div>
                  {a.source && <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 4 }}>来源: {a.source}</div>}
                </div>
              ))}
            </Card>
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

function ReadingDetail({ id, user }) {
  const [article, setArticle] = useState(null);
  const [words, setWords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selection, setSelection] = useState(null);
  const [drawer, setDrawer] = useState(null);
  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    setLoading(true);
    window.api.articleDetail(id)
      .then(data => { setArticle(data.article); setWords(data.words); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  function handleMouseUp(e) {
    setTimeout(() => {
      const sel = window.getSelection();
      const text = (sel && sel.toString() || "").trim();
      if (text.length < 2 || text.length > 500) { setSelection(null); return; }
      const range = sel.getRangeAt(0);
      const rect = range.getBoundingClientRect();
      setSelection({
        text,
        context: (article?.content || "").slice(0, 2000),
        x: rect.left + rect.width / 2,
        y: rect.top - 8,
      });
    }, 50);
  }

  async function handleAnalyze() {
    if (!selection) return;
    setAnalyzing(true);
    setDrawer({ loading: true, text: selection.text });
    try {
      const resp = await fetch("/api/ai/analyze-segment", {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: "Bearer " + localStorage.getItem("lumen_token") },
        body: JSON.stringify({ text: selection.text, context: selection.context, articleId: parseInt(id) }),
      });
      const data = await resp.json();
      setDrawer({ ...data, text: selection.text, loading: false });
      setSelection(null);
    } catch (e) {
      setDrawer({ error: e.message, text: selection.text, loading: false });
      setSelection(null);
    } finally {
      setAnalyzing(false);
    }
  }

  if (loading) return <AppShell active="reading" user={user} topbar={<TopBar breadcrumbs={["阅读", "..."]} />}>
    <div style={{ padding: `0 var(--page-px)` }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="reading" user={user} topbar={<TopBar breadcrumbs={["阅读", "详情"]} />}>
    <ErrorState message={error} onRetry={() => window.location.reload()} />
  </AppShell>;

  return (
    <AppShell active="reading" user={user} topbar={
      <TopBar breadcrumbs={["阅读", article?.title]} right={
        <button className="btn ghost sm" onClick={() => navigate("/reading")}>
          <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 返回列表
        </button>
      }/>
    }>
      <div style={{ display: "flex", height: "100%", position: "relative" }}>
        {/* Main content */}
        <div style={{ flex: 1, overflow: "auto", maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, marginBottom: 8 }}>{article.title}</h1>
          <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
            <Pill tone="neutral" size="xs">{article.level}</Pill>
            <span style={{ fontSize: 12, color: "var(--ink-4)" }}>{article.wordCount} 词</span>
            {article.source && <span style={{ fontSize: 12, color: "var(--ink-4)" }}>来源: {article.source}</span>}
          </div>
          <div onMouseUp={handleMouseUp} style={{ fontSize: 15, lineHeight: 1.9, color: "var(--ink)", fontFamily: "var(--font-display)", userSelect: "text", cursor: "text" }}>
            {article.content?.split("\n").map((p, i) => (
              <p key={i} style={{ margin: "0 0 14px" }}>{p}</p>
            ))}
          </div>
          {words.length > 0 && (
            <Card style={{ marginTop: 24 }}>
              <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 10 }}>文章词汇</div>
              <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                {words.map(w => (
                  <Pill key={w.id} tone="coral" size="sm">{w.word} · {w.definition?.slice(0, 12)}</Pill>
                ))}
              </div>
            </Card>
          )}
        </div>

        {/* Floating AI button */}
        {selection && (
          <div style={{ position: "fixed", left: selection.x, top: selection.y, transform: "translate(-50%, -100%)", zIndex: 100 }}>
            <button className="btn primary sm" onClick={handleAnalyze} disabled={analyzing}
              style={{ boxShadow: "0 4px 20px rgba(0,0,0,.15)", borderRadius: 20, padding: "6px 16px", fontSize: 13 }}>
              <Icon name="sparkle" size={14} /> {analyzing ? "分析中..." : "AI 分析"}
            </button>
          </div>
        )}

        {/* Drawer */}
        {drawer && (
          <div style={{
            width: 380, flex: "0 0 380px", borderLeft: "1px solid var(--border)",
            background: "var(--surface)", overflow: "auto", padding: "20px 24px",
            position: "relative",
          }}>
            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
              <span style={{ fontSize: 14, fontWeight: 600 }}>AI 分析</span>
              <button className="btn ghost sm" onClick={() => setDrawer(null)}><Icon name="cross" size={14} /></button>
            </div>

            {drawer.loading ? (
              <SkeletonLines />
            ) : drawer.error ? (
              <ErrorState message={drawer.error} onRetry={handleAnalyze} />
            ) : (
              <div style={{ display: "flex", flexDirection: "column", gap: 18 }}>
                <Block label="原文" text={drawer.text} />
                {drawer.translation && <Block label="翻译" text={drawer.translation} />}
                {(drawer.synonyms || []).length > 0 && (
                  <Section label="同义表达">
                    {drawer.synonyms.map((s, i) => (
                      <div key={i} style={{ fontSize: 13, marginBottom: 4 }}>
                        <span style={{ fontWeight: 500 }}>{s.phrase}</span>
                        {s.meaning && <span style={{ color: "var(--ink-3)", marginLeft: 8 }}>{s.meaning}</span>}
                      </div>
                    ))}
                  </Section>
                )}
                {(drawer.similar_expressions || []).length > 0 && (
                  <Section label="类似句型">
                    {drawer.similar_expressions.map((s, i) => (
                      <div key={i} style={{ fontSize: 13, marginBottom: 6, padding: "8px 12px", background: "var(--paper-2)", borderRadius: 8 }}>
                        <div style={{ fontWeight: 500 }}>{s.phrase}</div>
                        {s.example && <div style={{ color: "var(--ink-3)", fontSize: 12, marginTop: 2 }}>{s.example}</div>}
                      </div>
                    ))}
                  </Section>
                )}
                {drawer.grammar_notes && <Block label="语法说明" text={drawer.grammar_notes} />}
                {drawer.cultural_references && <Block label="文化典故" text={drawer.cultural_references} />}
                {drawer.warnings && drawer.warnings.length > 0 && (
                  <div style={{ padding: "8px 12px", borderRadius: 8, background: "var(--amber-soft)", color: "#7A5824", fontSize: 12 }}>
                    <Icon name="zap" size={12} /> {drawer.warnings.join("; ")}
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </div>
    </AppShell>
  );
}

function Block({ label, text }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--ink-4)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 4 }}>{label}</div>
      <div style={{ fontSize: 14, lineHeight: 1.7 }}>{text}</div>
    </div>
  );
}

function Section({ label, children }) {
  return (
    <div>
      <div style={{ fontSize: 10, color: "var(--ink-4)", textTransform: "uppercase", letterSpacing: 1, marginBottom: 6 }}>{label}</div>
      {children}
    </div>
  );
}
