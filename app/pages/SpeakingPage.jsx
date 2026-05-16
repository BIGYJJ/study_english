// Speaking — placeholder page (API not yet available)
function SpeakingPage() {
  const { user } = useAuth();

  return (
    <AppShell active="speaking" user={user} topbar={<TopBar title="口语" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: "24px 36px 60px" }}>
        <EmptyState
          icon="mic"
          title="口语模块即将上线"
          description="角色扮演对话、语音转写和 AI 发音反馈正在准备中"
          actionLabel="回到今日"
          onAction={() => navigate("/")}
        />
      </div>
    </AppShell>
  );
}
