// Mistakes — error notebook with real data
function MistakesPage() {
  const { user } = useAuth();
  const [groups, setGroups] = useState({});
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("");
  const [favSet, setFavSet] = useState(new Set());

  async function loadFavorites() {
    try {
      const data = await window.api.favorites();
      const mistakeFavs = (data.grouped.mistake || []);
      const set = new Set();
      for (const f of mistakeFavs) {
        set.add(f.itemId);
      }
      setFavSet(set);
    } catch (e) {
      console.warn("loadFavorites failed:", e.message);
    }
  }

  async function handleToggleFav(mistakeId, e) {
    e.stopPropagation();
    try {
      await window.api.toggleFavorite("mistake", mistakeId);
      loadFavorites();
    } catch (err) {
      console.warn("toggle fav error:", err.message);
    }
  }
    setLoading(true);
    try {
      const params = categoryFilter ? { category: categoryFilter } : {};
      const data = await window.api.mistakes(params);
      setGroups(data.groups);
      setStats(data.stats);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { load(); loadFavorites(); }, [categoryFilter]);

  const categoryLabel = { grammar: "语法", spelling: "拼写", "word-choice": "用词", collocation: "搭配", logic: "逻辑衔接" };
  const categoryTone = { grammar: "rose", spelling: "amber", "word-choice": "coral", collocation: "sky", logic: "sage" };

  return (
    <AppShell active="mistakes" user={user} topbar={
      <TopBar title="错题本" right={
        <button className="btn outline sm" onClick={() => alert("导出 Anki 功能即将上线")}><Icon name="refresh" size={12} /> 导出 Anki</button>
      }/>
    }>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 36px 60px" }}>
        {/* Stats bar */}
        {stats && (
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 12, marginBottom: 24 }}>
            <Card padding={16}>
              <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500 }}>累计错题</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 500, color: "var(--coral)", marginTop: 4 }}>{stats.total}</div>
            </Card>
            <Card padding={16}>
              <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500 }}>已巩固</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 500, color: "var(--sage)", marginTop: 4 }}>{stats.reviewed}</div>
            </Card>
            <Card padding={16}>
              <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500 }}>高频错点</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 500, color: "var(--rose)", marginTop: 4 }}>
                {stats.topCategory ? categoryLabel[stats.topCategory] || stats.topCategory : "-"}
              </div>
            </Card>
          </div>
        )}

        {/* Category filter */}
        <div style={{ display: "flex", gap: 6, marginBottom: 16, flexWrap: "wrap" }}>
          {[
            { k: "", l: "全部" },
            { k: "grammar", l: "语法" },
            { k: "spelling", l: "拼写" },
            { k: "word-choice", l: "用词" },
            { k: "collocation", l: "搭配" },
            { k: "logic", l: "逻辑衔接" },
          ].map(c => (
            <span key={c.k} onClick={() => setCategoryFilter(c.k)} style={{
              padding: "6px 12px", borderRadius: 8, fontSize: 12.5, cursor: "pointer",
              background: categoryFilter === c.k ? "var(--paper-2)" : "transparent",
              color: categoryFilter === c.k ? "var(--ink)" : "var(--ink-3)",
              fontWeight: categoryFilter === c.k ? 500 : 400,
            }}>{c.l}{c.k === "" ? ` (${stats?.total || 0})` : ""}</span>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ padding: 40 }}><SkeletonLines /></div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--rose)" }}>
            {error} <button className="btn ghost sm" onClick={load}>重试</button>
          </div>
        ) : Object.keys(groups).length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ width: 64, height: 64, borderRadius: "50%", background: "var(--sage-soft)", color: "var(--sage)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Icon name="check" size={28} />
            </div>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>错题本为空，继续保持！</h3>
            <p style={{ color: "var(--ink-3)", fontSize: 13 }}>阅读、听写、写作中的错误会自动归档</p>
          </div>
        ) : (
          Object.entries(groups).map(([cat, items]) => (
            <div key={cat} style={{ marginBottom: 24 }}>
              <div style={{ display: "flex", alignItems: "baseline", gap: 8, marginBottom: 10 }}>
                <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0 }}>{categoryLabel[cat] || cat}</h3>
                <Pill tone={categoryTone[cat] || "neutral"} size="xs">{items.length} 次</Pill>
              </div>
              <Card padding={0}>
                {items.map((m, i) => (
                  <div key={m.id} style={{
                    display: "grid", gridTemplateColumns: "1fr 1fr 200px 80px 36px",
                    alignItems: "center", gap: 14, padding: "12px 18px",
                    borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                  }}>
                    <div className="serif" style={{ fontSize: 14, color: "var(--ink-3)", textDecoration: "line-through", textDecorationColor: "var(--rose)" }}>{m.fromText}</div>
                    <div className="serif" style={{ fontSize: 14, color: "var(--ink)" }}>{m.toText}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-4)" }}>{m.source}</div>
                    <div style={{ fontSize: 11.5, color: "var(--ink-4)" }}>{m.createdAt?.slice(0, 10)}</div>
                    <button className="btn ghost sm" onClick={(e) => handleToggleFav(m.id, e)}
                      style={{ padding: "2px 4px", justifyContent: "center" }}>
                      <Icon name="heart" size={16} fill={favSet.has(m.id) ? "var(--coral)" : "none"} />
                    </button>
                  </div>
                ))}
              </Card>
            </div>
          ))
        )}
      </div>
    </AppShell>
  );
}
