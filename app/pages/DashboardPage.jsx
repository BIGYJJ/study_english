// Dashboard — "Today" hub with real data
function DashboardPage() {
  const { user, logout } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const t = window.i18n.t;

  useEffect(() => {
    window.api.stats()
      .then(setStats)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <AppShell active="home" topbar={<TopBar title={t('nav.home')} />} user={user} streak={stats?.streak}>
    <div style={{ padding: 36 }}><SkeletonLines /></div>
  </AppShell>;

  if (error) return <AppShell active="home" topbar={<TopBar title={t('nav.home')} />} user={user} streak={stats?.streak}>
    <div style={{ padding: 36, textAlign: "center" }}>
      <div style={{ color: "var(--rose)", fontSize: 15, marginBottom: 12 }}>{t('dashboard.loadFailed')}: {error}</div>
      <button className="btn primary sm" onClick={() => window.location.reload()}>{t('common.retry')}</button>
    </div>
  </AppShell>;

  const { totalWords, mastered, dueToday, streak } = stats || {};

  return (
    <AppShell active="home" topbar={
      <TopBar title={t('nav.home')} right={
        <button className="btn ghost sm" onClick={logout}>{t('settings.logout')}</button>
      }/>
    } user={user} streak={streak}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "32px 36px 60px" }}>
        {/* Greeting */}
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 6px" }}>
          {t('dashboard.greeting').replace('{name}', user?.name || '同学')}
          {dueToday > 0 ? (
            <span style={{ color: "var(--ink-3)" }}> {t('dashboard.greetingDue').replace('{count}', dueToday)}</span>
          ) : (
            <span style={{ color: "var(--sage)" }}> {t('dashboard.greetingDone')}</span>
          )}
        </h1>

        {/* Top stats */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, margin: "28px 0" }}>
          <StatCard label={t('dashboard.statStreak')} value={streak} unit={t('dashboard.unitDays')} icon="flame" tone="coral" />
          <StatCard label={t('dashboard.statMastered')} value={mastered || 0} unit={t('dashboard.unitWords')} icon="layers" tone="sage" />
          <StatCard label={t('dashboard.statDue')} value={dueToday} unit={t('dashboard.unitCards')} icon="clock" tone="amber" />
          <StatCard label={t('dashboard.statTotal')} value={totalWords} unit={t('dashboard.unitWord')} icon="book" tone="sky" />
        </div>

        {/* Quick actions */}
        <div style={{ display: "flex", gap: 10 }}>
          <button className="btn primary" onClick={() => navigate("/vocab/review")}>
            <Icon name="play" size={13} /> {t('dashboard.startReview')} ({dueToday} {t('dashboard.unitCards')})
          </button>
          <button className="btn outline" onClick={() => navigate("/vocab")}>
            <Icon name="layers" size={13} /> {t('dashboard.vocabManagement')}
          </button>
          <button className="btn outline" onClick={() => navigate("/mistakes")}>
            <Icon name="pulse" size={13} /> {t('dashboard.errorBook')}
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
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12, marginBottom: 16 }}>
        {[1,2,3,4].map(i => <div key={i} style={{ height: 88, background: "var(--paper-2)", borderRadius: 14 }} />)}
      </div>
    </div>
  );
}
