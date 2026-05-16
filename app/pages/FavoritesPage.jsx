// FavoritesPage — aggregated view of all favorited items
function FavoritesPage() {
  const { user } = useAuth();
  const [grouped, setGrouped] = useState({});
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [activeTab, setActiveTab] = useState("word");

  async function loadFavorites() {
    setLoading(true);
    setError("");
    try {
      const data = await window.api.favorites();
      setItems(data.items || []);
      setGrouped(data.grouped || {});
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => { loadFavorites(); }, []);

  async function handleRemoveFav(id) {
    try {
      await window.api.removeFavorite(id);
      loadFavorites();
    } catch (e) {
      alert("取消失败: " + e.message);
    }
  }

  async function handleToggleFav(itemType, itemId) {
    try {
      await window.api.toggleFavorite(itemType, itemId);
      loadFavorites();
    } catch (e) {
      alert("操作失败: " + e.message);
    }
  }

  const tabs = [
    { k: "word", l: "词汇", icon: "layers", count: (grouped.word || []).length },
    { k: "article", l: "文章", icon: "book", count: (grouped.article || []).length },
    { k: "mistake", l: "错题", icon: "pulse", count: (grouped.mistake || []).length },
  ];

  const currentItems = (grouped[activeTab] || []).filter((f) => f.detail);

  return (
    <AppShell active="favorites" user={user} topbar={<TopBar title="我的收藏" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 36px 60px" }}>
        {/* Tab bar */}
        <div style={{ display: "flex", gap: 4, marginBottom: 24 }}>
          {tabs.map((tab) => (
            <button
              key={tab.k}
              className={`btn ${activeTab === tab.k ? "primary" : "ghost"} sm`}
              onClick={() => setActiveTab(tab.k)}
              style={{ fontSize: 13, gap: 6 }}
            >
              <Icon name={tab.icon} size={14} />
              {tab.l} ({tab.count})
            </button>
          ))}
        </div>

        {/* Content */}
        {loading ? (
          <div style={{ padding: 40 }}><SkeletonLines /></div>
        ) : error ? (
          <div style={{ textAlign: "center", padding: 40, color: "var(--rose)" }}>
            {error} <button className="btn ghost sm" onClick={loadFavorites}>重试</button>
          </div>
        ) : currentItems.length === 0 ? (
          <div style={{ textAlign: "center", padding: 60 }}>
            <div style={{ width: 64, height: 64, borderRadius: 14, background: "var(--coral-soft)", color: "var(--coral)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" }}>
              <Icon name="heart" size={28} />
            </div>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>暂无收藏</h3>
            <p style={{ color: "var(--ink-3)", fontSize: 13 }}>
              {activeTab === "word" ? "在词汇列表中点击心形图标收藏单词"
                : activeTab === "article" ? "在文章详情中点击心形图标收藏文章"
                : "在错题详情中点击心形图标收藏错题"}
            </p>
          </div>
        ) : activeTab === "word" ? (
          <Card padding={0}>
            {currentItems.map((fav, i) => (
              <div key={fav.id} style={{
                display: "grid", gridTemplateColumns: "1fr 1fr 80px 40px",
                alignItems: "center", gap: 14, padding: "14px 18px",
                borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                cursor: "pointer",
              }} onClick={() => navigate(`/vocab/${fav.detail.id}`)}>
                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 8 }}>
                    <span className="serif" style={{ fontSize: 17, fontWeight: 500 }}>{fav.detail.word}</span>
                    <span style={{ fontSize: 11, color: "var(--ink-4)", fontStyle: "italic" }}>{fav.detail.pos}</span>
                  </div>
                  <div className="mono" style={{ fontSize: 10.5, color: "var(--ink-4)", marginTop: 2 }}>{fav.detail.phonetic}</div>
                </div>
                <div style={{ fontSize: 13, color: "var(--ink-2)" }}>{fav.detail.definition}</div>
                <Pill tone="neutral" size="xs">{fav.detail.level}</Pill>
                <button className="btn ghost sm" onClick={(e) => { e.stopPropagation(); handleRemoveFav(fav.id); }}
                  style={{ padding: "2px 4px", color: "var(--coral)" }}>
                  <Icon name="heart" size={16} fill="var(--coral)" />
                </button>
              </div>
            ))}
          </Card>
        ) : activeTab === "article" ? (
          <Card padding={0}>
            {currentItems.map((fav, i) => (
              <div key={fav.id} style={{
                display: "grid", gridTemplateColumns: "1fr 100px 80px 40px",
                alignItems: "center", gap: 14, padding: "16px 20px",
                borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                cursor: "pointer",
              }} onClick={() => navigate(`/reading/${fav.detail.id}`)}>
                <div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                    <span className="serif" style={{ fontSize: 16, fontWeight: 500 }}>{fav.detail.title}</span>
                    <Pill tone="neutral" size="xs">{fav.detail.level}</Pill>
                  </div>
                  {fav.detail.source && <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 4 }}>来源: {fav.detail.source}</div>}
                </div>
                <span style={{ fontSize: 12, color: "var(--ink-3)" }}>{fav.detail.wordCount || 0} 词</span>
                <span style={{ fontSize: 11.5, color: "var(--ink-4)" }}>{fav.createdAt?.slice(0, 10)}</span>
                <button className="btn ghost sm" onClick={(e) => { e.stopPropagation(); handleRemoveFav(fav.id); }}
                  style={{ padding: "2px 4px", color: "var(--coral)" }}>
                  <Icon name="heart" size={16} fill="var(--coral)" />
                </button>
              </div>
            ))}
          </Card>
        ) : activeTab === "mistake" ? (
          currentItems.map((fav) => (
            <Card key={fav.id} padding={18} style={{ marginBottom: 12 }}>
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 200px 40px", alignItems: "center", gap: 14 }}>
                <div>
                  <div className="serif" style={{ fontSize: 14, color: "var(--ink-3)", textDecoration: "line-through", textDecorationColor: "var(--rose)" }}>{fav.detail.fromText}</div>
                </div>
                <div className="serif" style={{ fontSize: 14, color: "var(--ink)" }}>{fav.detail.toText}</div>
                <div style={{ display: "flex", flexDirection: "column", gap: 2 }}>
                  <div style={{ fontSize: 11.5, color: "var(--ink-4)" }}>{fav.detail.source}</div>
                  <div style={{ fontSize: 11, color: "var(--ink-4)" }}>收藏于 {fav.createdAt?.slice(0, 10)}</div>
                </div>
                <button className="btn ghost sm" onClick={(e) => { e.stopPropagation(); handleRemoveFav(fav.id); }}
                  style={{ padding: "2px 4px", color: "var(--coral)" }}>
                  <Icon name="heart" size={16} fill="var(--coral)" />
                </button>
              </div>
            </Card>
          ))
        ) : null}
      </div>
    </AppShell>
  );
}
