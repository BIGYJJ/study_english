// Writing — placeholder page with basic AI essay review support
function WritingPage() {
  const { user } = useAuth();
  const [essay, setEssay] = useState("");
  const [topic, setTopic] = useState("");
  const [feedback, setFeedback] = useState(null);
  const [reviewing, setReviewing] = useState(false);
  const [error, setError] = useState("");

  async function handleReview() {
    if (!essay.trim()) return;
    setReviewing(true);
    setError("");
    try {
      const result = await window.api.reviewWriting(essay, topic);
      setFeedback(result);
    } catch (e) {
      setError(e.message);
    } finally {
      setReviewing(false);
    }
  }

  return (
    <AppShell active="writing" user={user} topbar={<TopBar title="写作" />}>
      <div style={{ maxWidth: 960, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
        <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: "0 0 20px" }}>写作练习</h1>

        <div style={{ marginBottom: 16 }}>
          <input type="text" value={topic} onChange={e => setTopic(e.target.value)} placeholder="作文题目（可选）"
            style={{
              height: 40, padding: "0 14px", borderRadius: 10, border: "1px solid var(--border)",
              background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none", width: "100%", maxWidth: 400,
            }} />
        </div>

        <textarea value={essay} onChange={e => setEssay(e.target.value)} placeholder="在此输入你的英文作文..."
          style={{
            width: "100%", height: 240, padding: "14px 16px", borderRadius: 12, border: "1px solid var(--border)",
            background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none", resize: "vertical",
            fontFamily: "var(--font-display)", lineHeight: 1.7,
          }} />

        <div style={{ marginTop: 12, display: "flex", gap: 10 }}>
          <button className="btn primary" onClick={handleReview} disabled={reviewing || !essay.trim()}>
            <Icon name="sparkle" size={13} /> {reviewing ? "AI 批改中..." : "AI 批改"}
          </button>
        </div>

        {error && (
          <div style={{ marginTop: 16, padding: 12, background: "var(--rose-soft)", color: "var(--rose)", borderRadius: 10, fontSize: 13 }}>
            {error}
          </div>
        )}

        {feedback && (
          <Card style={{ marginTop: 20 }}>
            <div style={{ display: "flex", alignItems: "baseline", gap: 12, marginBottom: 16 }}>
              <span className="serif" style={{ fontSize: 36, fontWeight: 500, color: "var(--coral)", letterSpacing: -1 }}>{feedback.score}</span>
              <span style={{ fontSize: 13, color: "var(--ink-3)" }}>分 (雅思评分)</span>
            </div>
            {feedback.scores && (
              <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-4)", gap: 10, marginBottom: 16 }}>
                {Object.entries(feedback.scores).map(([k, v]) => (
                  <div key={k}>
                    <div style={{ fontSize: 10, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase" }}>{k}</div>
                    <div className="serif" style={{ fontSize: 18, fontWeight: 500 }}>{v}</div>
                  </div>
                ))}
              </div>
            )}
            {feedback.feedback && feedback.feedback.length > 0 && (
              <div>
                <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>详细反馈</div>
                {feedback.feedback.map((fb, i) => (
                  <div key={i} style={{ padding: "10px 0", borderTop: "1px solid var(--border-soft)", fontSize: 13 }}>
                    <span style={{ color: "var(--rose)", textDecoration: "line-through", marginRight: 6 }}>{fb.from}</span>
                    <span style={{ color: "var(--sage)", fontWeight: 500 }}>{fb.to}</span>
                    {fb.explanation && <div style={{ color: "var(--ink-3)", fontSize: 11.5, marginTop: 2 }}>{fb.explanation}</div>}
                  </div>
                ))}
              </div>
            )}
            {feedback.summary && (
              <p style={{ marginTop: 14, fontSize: 13, color: "var(--ink-2)", lineHeight: 1.6 }}>{feedback.summary}</p>
            )}
          </Card>
        )}
      </div>
    </AppShell>
  );
}
