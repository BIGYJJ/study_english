// Dashboard — "Today" hub with real data
function DashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    window.api.stats()
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppShell active="home" topbar={<TopBar title="今日" />} user={user} streak={stats?.streak}>
    <div style={{ padding: `0 var(--page-px)` }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="home" topbar={<TopBar title="今日" />} user={user} streak={stats?.streak}>
    <div style={{ padding: `0 var(--page-px)`, textAlign: "center" }}>
      <div style={{ color: "var(--rose)", fontSize: 15, marginBottom: 12 }}>加载失败: {error}</div>
      <button className="btn primary sm" onClick={() => window.location.reload()}>重试</button>
    </div>
  </AppShell>;

  const { totalWords, mastered, dueToday, streak } = stats || {};

  return (
    <AppShell active="home" topbar={
      <TopBar title="今日" right={
        <button className="btn ghost sm" onClick={logout}>退出</button>
      }/>
    } user={user} streak={streak}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: `32px var(--page-px) 60px` }}>
        {/* Greeting */}
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 6px" }}>
          你好，{user?.name || "同学"}。
          {dueToday > 0 ? (
            <span style={{ color: "var(--ink-3)" }}> 今天有 <em style={{ color: "var(--coral)", fontStyle: "normal", fontWeight: 600 }}>{dueToday} 个单词</em> 等你复习。</span>
          ) : (
            <span style={{ color: "var(--sage)" }}> 已完成今天的复习！</span>
          )}
        </h1>

        {/* Top stats */}
        <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-4)", gap: 12, margin: "28px 0" }}>
          <StatCard label="连续天数" value={streak} unit="天" icon="flame" tone="coral" />
          <StatCard label="掌握词汇" value={mastered || 0} unit="个" icon="layers" tone="sage" />
          <StatCard label="待复习" value={dueToday} unit="张" icon="clock" tone="amber" />
          <StatCard label="词库总量" value={totalWords} unit="词" icon="book" tone="sky" />
        </div>

        {/* Quick actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn primary" onClick={() => navigate("/vocab/review")}>
            <Icon name="play" size={13} /> 开始复习 ({dueToday} 张)
          </button>
          <button className="btn outline" onClick={() => navigate("/vocab")}>
            <Icon name="layers" size={13} /> 词库管理
          </button>
          <button className="btn outline" onClick={() => navigate("/mistakes")}>
            <Icon name="pulse" size={13} /> 错题本
          </button>
        </div>
      </div>
    </AppShell>
  );
}

function StatCard({ label, value, unit, icon, tone }) {
  return (
    <Card padding={18}>
      <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 32, height: 32, borderRadius: 9, background: `var(--${tone}-soft, var(--paper-2))`, display: "flex", alignItems: "center", justifyContent: "center", color: `var(--${tone})` }}>
          <Icon name={icon} size={16} />
        </div>
        <span style={{ fontSize: 13, color: "var(--ink-3)", fontWeight: 500 }}>{label}</span>
      </div>
      <div style={{ display: "flex", alignItems: "baseline", gap: 6, marginTop: 14 }}>
        <span className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -1, lineHeight: 1 }}>{value}</span>
        <span style={{ fontSize: 11.5, color: "var(--ink-4)" }}>{unit}</span>
      </div>
    </Card>
  );
}

function SkeletonLines() {
  return (
    <div>
      <div style={{ height: 24, width: "60%", background: "var(--paper-3)", borderRadius: 6, marginBottom: 12 }} />
      <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-4)", gap: 12, marginBottom: 16 }}>
        {[1,2,3,4].map(i => <div key={i} style={{ height: 88, background: "var(--paper-2)", borderRadius: 14 }} />)}
      </div>
    </div>
  );
}
