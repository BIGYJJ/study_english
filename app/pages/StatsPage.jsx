// Stats — learning analytics with real data
function StatsPage() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [radar, setRadar] = useState(null);
  const [heatmap, setHeatmap] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    Promise.all([
      window.api.stats(),
      window.api.radar(),
      window.api.heatmap(),
    ])
      .then(([statsData, radarData, heatmapData]) => {
        setStats(statsData);
        setRadar(radarData.radar);
        setHeatmap(heatmapData.weeks);
      })
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppShell active="stats" user={user} topbar={<TopBar title="分析" />}>
    <div style={{ padding: `0 var(--page-px)` }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="stats" user={user} topbar={<TopBar title="分析" />}>
    <div style={{ textAlign: "center", padding: 60, color: "var(--rose)" }}>
      {error} <button className="btn ghost sm" onClick={() => window.location.reload()}>重试</button>
    </div>
  </AppShell>;

  const { totalWords, mastered, dueToday, streak, last30Minutes, moduleBreakdown } = stats || {};

  const moduleMap = {};
  if (moduleBreakdown) {
    for (const m of moduleBreakdown) moduleMap[m.module] = m.totalMinutes;
  }

  return (
    <AppShell active="stats" user={user} streak={streak} topbar={<TopBar title="分析" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 6px" }}>
          学习概览
        </h1>
        <p style={{ fontSize: 13, color: "var(--ink-3)", margin: "0 0 24px" }}>
          总学习时长 <strong>{Math.floor((last30Minutes || 0) / 60)} 小时 {Math.round((last30Minutes || 0) % 60)} 分</strong> · 连续 <strong>{streak}</strong> 天
        </p>

        {/* KPIs */}
        <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-4)", gap: 12, marginBottom: 24 }}>
          <KpiCard label="词库总量" value={totalWords} tone="coral" />
          <KpiCard label="已掌握" value={mastered || 0} tone="sage" />
          <KpiCard label="待复习" value={dueToday} tone="amber" />
          <KpiCard label="连续天数" value={streak} tone="sky" />
        </div>

        {/* Radar chart */}
        {radar && (
          <Card style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 14 }}>能力雷达</div>
            <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-6)", gap: 8, textAlign: "center" }}>
              {[
                { k: "listening", l: "听力" },
                { k: "speaking", l: "口语" },
                { k: "reading", l: "阅读" },
                { k: "writing", l: "写作" },
                { k: "vocabulary", l: "词汇" },
                { k: "grammar", l: "语法" },
              ].map(d => {
                const score = radar[d.k] || 0;
                return (
                  <div key={d.k}>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", marginBottom: 4 }}>{d.l}</div>
                    <div style={{ height: 6, background: "var(--paper-3)", borderRadius: 3, overflow: "hidden" }}>
                      <div style={{ width: `${score}%`, height: "100%", background: "var(--coral)", borderRadius: 3 }} />
                    </div>
                    <div className="mono" style={{ fontSize: 10, color: "var(--ink-3)", marginTop: 2 }}>{score}</div>
                  </div>
                );
              })}
            </div>
          </Card>
        )}

        {/* Heatmap */}
        {heatmap && (
          <Card style={{ marginBottom: 16 }}>
            <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 14 }}>12 周活动热力图</div>
            <div style={{ display: "flex", gap: 4 }}>
              {heatmap.slice(0, 12).map((week, wi) => (
                <div key={wi} style={{ display: "flex", flexDirection: "column", gap: 3 }}>
                  {week.map((day, di) => (
                    <div key={di} title={day.date} style={{
                      width: 12, height: 12, borderRadius: 3,
                      background: day.count > 3 ? "var(--coral)" : day.count > 1 ? "var(--coral-soft)" : day.count > 0 ? "var(--paper-3)" : "var(--paper-2)",
                    }} />
                  ))}
                </div>
              ))}
            </div>
            <div style={{ display: "flex", justifyContent: "space-between", marginTop: 8, fontSize: 10, color: "var(--ink-4)" }}>
              <span>12 周前</span><span>本周</span>
            </div>
          </Card>
        )}

        {/* Module breakdown */}
        <Card>
          <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 14 }}>各模块用时（最近 30 天）</div>
          {[
            { l: "词汇", k: "vocab", c: "var(--coral)" },
            { l: "阅读", k: "reading", c: "var(--sage)" },
            { l: "听力", k: "listening", c: "var(--sky)" },
            { l: "口语", k: "speaking", c: "var(--amber)" },
            { l: "写作", k: "writing", c: "var(--rose)" },
          ].map(r => {
            const mins = moduleMap[r.k] || 0;
            const maxMins = Math.max(...Object.values(moduleMap || { vocab: 1 }), 1);
            const pct = (mins / maxMins) * 100;
            return (
              <div key={r.k} style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 10 }}>
                <span style={{ width: 48, fontSize: 12, color: "var(--ink-2)" }}>{r.l}</span>
                <div style={{ flex: 1, height: 14, background: "var(--paper-3)", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: r.c, borderRadius: 4, opacity: .85 }} />
                </div>
                <span className="mono" style={{ width: 56, fontSize: 11, color: "var(--ink-3)", textAlign: "right" }}>
                  {mins > 0 ? `${Math.floor(mins / 60)}h ${Math.round(mins % 60)}m` : "-"}
                </span>
              </div>
            );
          })}
        </Card>
      </div>
    </AppShell>
  );
}

function KpiCard({ label, value, tone }) {
  return (
    <Card padding={16}>
      <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500 }}>{label}</div>
      <div className="serif" style={{ fontSize: 28, fontWeight: 500, color: `var(--${tone})`, marginTop: 4, letterSpacing: -0.4 }}>{value}</div>
    </Card>
  );
}
