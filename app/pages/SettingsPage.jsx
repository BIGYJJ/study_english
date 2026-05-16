// Settings — basic preferences page
function SettingsPage() {
  const { user, logout } = useAuth();

  return (
    <AppShell active="settings" user={user} topbar={<TopBar title="设置" />}>
      <div style={{ maxWidth: 720, margin: "0 auto", padding: "32px 40px 60px" }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 24px" }}>设置</h1>

        <Card style={{ marginBottom: 16 }}>
          <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 12 }}>账户</div>
          <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 12 }}>
            <Avatar name={user?.name || "U"} size={48} bg="var(--coral-tint)" color="var(--coral)" />
            <div>
              <div style={{ fontSize: 15, fontWeight: 500 }}>{user?.name || "用户"}</div>
              <div style={{ fontSize: 12, color: "var(--ink-4)" }}>{user?.email || ""}</div>
            </div>
          </div>
          <button className="btn outline sm" onClick={logout}>
            <Icon name="cross" size={12} /> 退出登录
          </button>
        </Card>

        <Card>
          <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 12 }}>更多设置</div>
          <p style={{ fontSize: 13, color: "var(--ink-3)", lineHeight: 1.6 }}>
            完整的偏好设置（学习目标、AI 模型、音频、数据同步、外观）即将在后续版本中上线。
          </p>
        </Card>
      </div>
    </AppShell>
  );
}
