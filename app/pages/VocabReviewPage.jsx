// VocabReview — SRS flashcard review loop
function VocabReviewPage() {
  const { user } = useAuth();
  const [cards, setCards] = useState([]);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [showAnswer, setShowAnswer] = useState(false);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [finished, setFinished] = useState(false);

  useEffect(() => {
    loadCards();
  }, []);

  async function loadCards() {
    setLoading(true);
    try {
      const data = await window.api.reviewDue(20);
      setCards(data.cards);
      if (data.cards.length === 0) setFinished(true);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  async function rate(quality) {
    const card = cards[currentIndex];
    try {
      await window.api.submitReview(card.userWordId, quality);
    } catch (e) {
      console.error("submitReview failed:", e.message);
      alert("评分提交失败: " + e.message + "\n请检查网络后重试");
      return; // don't advance to next card on failure
    }

    if (currentIndex + 1 >= cards.length) {
      setFinished(true);
    } else {
      setCurrentIndex(i => i + 1);
      setShowAnswer(false);
    }
  }

  // Keyboard shortcuts
  useEffect(() => {
    function onKey(e) {
      if (loading || finished) return;
      if (e.key === " " || e.key === "Spacebar") {
        e.preventDefault();
        if (!showAnswer) setShowAnswer(true);
      }
      if (showAnswer && ["1", "2", "3", "4"].includes(e.key)) {
        rate(parseInt(e.key) - 1);
      }
    }
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [showAnswer, currentIndex, cards, loading, finished]);

  if (loading) {
    return <AppShell active="vocab" user={user} topbar={<TopBar breadcrumbs={["词汇", "复习"]} />}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "center", height: "80%" }}>
        <span style={{ color: "var(--ink-3)" }}>加载卡片中...</span>
      </div>
    </AppShell>;
  }

  if (error) {
    return <AppShell active="vocab" user={user} topbar={<TopBar breadcrumbs={["词汇", "复习"]} />}>
      <div style={{ textAlign: "center", padding: 60, color: "var(--rose)" }}>
        {error} <button className="btn ghost sm" onClick={loadCards}>重试</button>
      </div>
    </AppShell>;
  }

  if (finished) {
    return (
      <AppShell active="vocab" user={user} topbar={<TopBar breadcrumbs={["词汇", "复习"]} />}>
        <div style={{ textAlign: "center", padding: 80 }}>
          <div style={{ width: 80, height: 80, borderRadius: "50%", background: "var(--sage-soft)", color: "var(--sage)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px", fontSize: 36 }}>
            <Icon name="check" size={36} />
          </div>
          <h2 className="serif" style={{ fontSize: 24, fontWeight: 500 }}>今日复习完成！</h2>
          <p style={{ color: "var(--ink-3)", margin: "8px 0 20px" }}>
            {cards.length > 0 ? `复习了 ${cards.length} 张卡片` : "暂无到期卡片"}
          </p>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <button className="btn primary" onClick={() => navigate("/")}>返回今日</button>
            <button className="btn outline" onClick={() => navigate("/vocab")}>词库</button>
          </div>
        </div>
      </AppShell>
    );
  }

  const card = cards[currentIndex];

  return (
    <AppShell active="vocab" user={user} scroll={false} topbar={
      <TopBar breadcrumbs={["词汇", "复习"]} right={
        <>
          <span style={{ fontSize: 12, color: "var(--ink-4)" }}>{currentIndex + 1} / {cards.length}</span>
          <button className="btn ghost sm" onClick={() => navigate("/vocab")}><Icon name="cross" size={13} /> 结束</button>
        </>
      }/>
    }>
      <div style={{ height: "100%", display: "flex", flexDirection: "column" }}>
        {/* Progress bar */}
        <div style={{ padding: `14px var(--page-px) 0` }}>
          <Bar value={((currentIndex + (showAnswer ? 1 : 0)) / cards.length) * 100} height={3} />
        </div>

        <div style={{ flex: 1, display: "flex", alignItems: "center", justifyContent: "center", padding: 28 }}>
          <div style={{ width: 540, maxWidth: "100%" }}>
            {/* Card */}
            <div style={{
              background: "var(--surface)", border: "1px solid var(--border)", borderRadius: 22,
              padding: "40px 44px", boxShadow: "var(--shadow-md)", minHeight: 320,
            }}>
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 18 }}>
                <Pill tone="coral" size="xs">{card.stage > 0 ? `第 ${card.repetitions + 1} 次复习` : "新词"}</Pill>
              </div>

              <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                <h1 className="serif" style={{ fontSize: 48, fontWeight: 500, letterSpacing: -1, lineHeight: 1, margin: 0 }}>
                  {card.word}
                </h1>
              </div>
              <div className="mono" style={{ fontSize: 13, color: "var(--ink-3)", marginTop: 6 }}>
                {card.pos && <span style={{ fontStyle: "italic", fontFamily: "var(--font-display)" }}>{card.pos}</span>}
                {card.phonetic && <span> &nbsp;{card.phonetic}</span>}
              </div>

              {!showAnswer ? (
                <div style={{ marginTop: 40, textAlign: "center" }}>
                  <button className="btn primary lg" onClick={() => setShowAnswer(true)}>
                    显示释义 <kbd style={{ marginLeft: 8, fontSize: 11, color: "var(--ink-2)", background: "var(--paper-3)", padding: "1px 6px", borderRadius: 4 }}>Space</kbd>
                  </button>
                </div>
              ) : (
                <>
                  <div style={{ marginTop: 28, paddingTop: 22, borderTop: "1px dashed var(--border)" }}>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", letterSpacing: 1, textTransform: "uppercase", fontWeight: 500, marginBottom: 8 }}>释义</div>
                    <p style={{ fontSize: 18, color: "var(--ink)", lineHeight: 1.5, margin: 0 }}>{card.definition}</p>
                  </div>
                  {card.examples && card.examples.length > 0 && (
                    <div style={{ marginTop: 18 }}>
                      <p className="serif" style={{ fontSize: 15, fontStyle: "italic", color: "var(--ink-2)", lineHeight: 1.5, margin: 0 }}>
                        "{card.examples[0].sentence}"
                      </p>
                    </div>
                  )}
                </>
              )}
            </div>

            {/* Rating buttons */}
            {showAnswer && (
              <div style={{ display: "grid", gridTemplateColumns: "var(--grid-cols-4)", gap: 10, marginTop: 20 }}>
                {[
                  { label: "完全忘记", key: "1", tone: "#B85850" },
                  { label: "勉强", key: "2", tone: "#D4A857" },
                  { label: "记得", key: "3", tone: "var(--coral)" },
                  { label: "太简单", key: "4", tone: "var(--sage)" },
                ].map((b, i) => (
                  <button key={b.key} onClick={() => rate(i)} style={{
                    display: "flex", flexDirection: "column", alignItems: "center", gap: 4,
                    padding: "14px 0", borderRadius: 12,
                    background: "var(--surface)", border: `1px solid var(--border)`,
                    cursor: "pointer",
                  }}>
                    <span style={{ fontSize: 13.5, fontWeight: 500, color: b.tone }}>{b.label}</span>
                    <span className="mono" style={{ fontSize: 10.5, color: "var(--ink-4)" }}>{b.key}</span>
                  </button>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </AppShell>
  );
}
