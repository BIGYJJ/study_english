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
    <div style={{ padding: 36 }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="reading" user={user} topbar={<TopBar title="阅读" />}>
    <ErrorState message={error} onRetry={() => window.location.reload()} />
  </AppShell>;

  return (
    <AppShell active="reading" user={user} topbar={<TopBar title="阅读" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 36px 60px" }}>
        {articles.length === 0 ? (
          <EmptyState icon="book" title="文库为空" description="粘贴文章或让 AI 推荐适合你水平的阅读材料" />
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
  const [isFav, setIsFav] = useState(false);

  async function loadFavorites() {
    try {
      const data = await window.api.favorites();
      const articleFavs = (data.grouped.article || []);
      setIsFav(articleFavs.some((f) => f.itemId === parseInt(id)));
    } catch (e) {
      console.warn("loadFavorites failed:", e.message);
    }
  }

  async function handleToggleFav() {
    try {
      await window.api.toggleFavorite("article", parseInt(id));
      setIsFav((v) => !v);
    } catch (e) {
      console.warn("toggle fav error:", e.message);
    }
  }

  useEffect(() => {
    setLoading(true);
    window.api.articleDetail(id)
      .then(data => { setArticle(data.article); setWords(data.words); })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [id]);

  useEffect(() => { if (id) loadFavorites(); }, [id]);

  if (loading) return <AppShell active="reading" user={user} topbar={<TopBar breadcrumbs={["阅读", "..."]} />}>
    <div style={{ padding: 36 }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="reading" user={user} topbar={<TopBar breadcrumbs={["阅读", "详情"]} />}>
    <ErrorState message={error} onRetry={() => window.location.reload()} />
  </AppShell>;

  return (
    <AppShell active="reading" user={user} topbar={
      <TopBar breadcrumbs={["阅读", article?.title]} right={
        <>
          <button className="btn ghost sm" onClick={handleToggleFav} style={{ gap: 4 }}>
            <Icon name="heart" size={16} fill={isFav ? "var(--coral)" : "none"} />
          </button>
          <button className="btn ghost sm" onClick={() => navigate("/reading")}>
            <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 返回列表
          </button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: "24px 36px 60px" }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, marginBottom: 8 }}>{article.title}</h1>
        <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 20 }}>
          <Pill tone="neutral" size="xs">{article.level}</Pill>
          <span style={{ fontSize: 12, color: "var(--ink-4)" }}>{article.wordCount} 词</span>
          {article.source && <span style={{ fontSize: 12, color: "var(--ink-4)" }}>来源: {article.source}</span>}
        </div>
        <div style={{ fontSize: 15, lineHeight: 1.9, color: "var(--ink)", fontFamily: "var(--font-display)" }}>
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
    </AppShell>
  );
}
