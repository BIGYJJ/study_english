// Listening — placeholder page (API not yet available)
function ListeningPage() {
  const { user } = useAuth();

  return (
    <AppShell active="listening" user={user} topbar={<TopBar title="听力" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 36px 60px" }}>
        <EmptyState
          icon="ear"
          title="听力模块即将上线"
          description="逐句听写、BBC 新闻和播客节目正在准备中"
          actionLabel="回到今日"
          onAction={() => navigate("/")}
        />
      </div>
    </AppShell>
  );
}
