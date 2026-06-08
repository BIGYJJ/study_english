// Listening — episode list + sentence dictation
function ListeningPage() {
  const { user } = useAuth();
  const [view, setView] = useState("list"); // "list" | "detail" | "dictation"
  const [episodes, setEpisodes] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [page, setPage] = useState(1);
  const [level, setLevel] = useState("");
  const [search, setSearch] = useState("");
  const [searchInput, setSearchInput] = useState("");
  const limit = 10;

  // Detail state
  const [episode, setEpisode] = useState(null);
  const [sentences, setSentences] = useState([]);
  const [completedSentences, setCompletedSentences] = useState({});

  // Dictation state
  const [dictSentence, setDictSentence] = useState(null);
  const [userInput, setUserInput] = useState("");
  const [speed, setSpeed] = useState(1);
  const [isPlaying, setIsPlaying] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState(null);
  const [dictError, setDictError] = useState("");

  // Speech synthesis refs
  const synthRef = useRef(null);
  const utteranceRef = useRef(null);

  // Clean up speech on unmount
  useEffect(() => {
    return () => {
      if (window.speechSynthesis) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  // Fetch episodes
  useEffect(() => {
    if (view !== "list") return;
    setLoading(true);
    setError("");
    window.api
      .listeningEpisodes({ page: String(page), limit: String(limit), level, search })
      .then((data) => {
        setEpisodes(data.episodes);
        setTotal(data.total);
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, [page, view, level, search]);

  function handleSearch() {
    setPage(1);
    setSearch(searchInput.trim());
  }

  // Navigate to detail
  function openEpisode(ep) {
    setLoading(true);
    setError("");
    window.api
      .listeningEpisodeDetail(ep.id)
      .then((data) => {
        setEpisode(data.episode);
        setSentences(data.sentences);
        setView("detail");
        // Load completed sentences from localStorage
        const key = `listening_progress_${ep.id}`;
        const saved = localStorage.getItem(key);
        setCompletedSentences(saved ? JSON.parse(saved) : {});
      })
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }

  // Start dictation for a sentence
  function startDictation(sentence) {
    setDictSentence(sentence);
    setUserInput("");
    setSpeed(1);
    setIsPlaying(false);
    setResult(null);
    setDictError("");
    setView("dictation");
  }

  // Speak the current sentence
  function speakSentence(text, rate) {
    if (!window.speechSynthesis) {
      setDictError("您的浏览器不支持语音合成");
      return;
    }
    window.speechSynthesis.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = "en-US";
    utterance.rate = rate || speed;
    utteranceRef.current = utterance;
    setIsPlaying(true);
    utterance.onend = () => setIsPlaying(false);
    utterance.onerror = () => setIsPlaying(false);
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    setIsPlaying(false);
  }

  function replaySentence() {
    if (dictSentence) {
      speakSentence(dictSentence.text);
    }
  }

  function changeSpeed(newSpeed) {
    setSpeed(newSpeed);
  }

  // Submit dictation
  function submitDictation() {
    if (!userInput.trim()) {
      setDictError("请输入听写内容");
      return;
    }
    setSubmitting(true);
    setDictError("");
    window.api
      .submitDictation(episode.id, dictSentence.index, userInput.trim(), dictSentence.text)
      .then(() => {
        setSubmitting(false);
        setResult({ userInput: userInput.trim(), correctText: dictSentence.text });
        // Mark sentence as completed
        const updated = { ...completedSentences, [dictSentence.index]: true };
        setCompletedSentences(updated);
        const key = `listening_progress_${episode.id}`;
        localStorage.setItem(key, JSON.stringify(updated));
      })
      .catch((e) => {
        setSubmitting(false);
        setDictError(e.message);
      });
  }

  function backToDetail() {
    setView("detail");
    setDictSentence(null);
    setResult(null);
    setUserInput("");
    setDictError("");
    stopSpeaking();
  }

  function backToList() {
    setView("list");
    setEpisode(null);
    setSentences([]);
    setCompletedSentences({});
    setDictSentence(null);
    setResult(null);
    setUserInput("");
    stopSpeaking();
  }

  // Simple character-level diff for result display
  function renderDiff(userText, correctText) {
    const chars = [];
    const maxLen = Math.max(correctText.length, userText.length);
    for (let i = 0; i < maxLen; i++) {
      const c = correctText[i];
      const u = userText[i];
      if (c && u && c.toLowerCase() === u.toLowerCase()) {
        chars.push({ char: u, type: "match" });
      } else if (c && !u) {
        chars.push({ char: c, type: "missing" });
      } else if (!c && u) {
        chars.push({ char: u, type: "extra" });
      } else {
        chars.push({ char: u || c || "", type: "wrong", correct: c });
      }
    }
    return chars;
  }

  const totalPages = Math.max(1, Math.ceil(total / limit));
  const completedCount = Object.keys(completedSentences).length;

  // ── Episode List View ──
  if (view === "list") {
    if (loading) {
      return (
        <AppShell active="listening" user={user} topbar={<TopBar title="听力" />}>
          <div style={{ padding: `0 var(--page-px)`, maxWidth: 640, margin: "0 auto" }}>
            <Skeleton height={20} width="60%" />
            <div style={{ height: 12 }} />
            <Skeleton height={60} />
            <div style={{ height: 8 }} />
            <Skeleton height={60} />
            <div style={{ height: 8 }} />
            <Skeleton height={60} />
          </div>
        </AppShell>
      );
    }

    if (error) {
      return (
        <AppShell active="listening" user={user} topbar={<TopBar title="听力" />}>
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        </AppShell>
      );
    }

    return (
      <AppShell active="listening" user={user} topbar={<TopBar title="听力" right={
        <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
          <input value={searchInput} onChange={e => setSearchInput(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSearch()} placeholder="搜索本地听力..."
            style={{ height: 32, width: 150, padding: "0 10px", borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)", fontSize: 12.5, color: "var(--ink)", outline: "none" }} />
          <button className="btn ghost sm" onClick={handleSearch} aria-label="搜索"><Icon name="search" size={14} /></button>
          <select value={level} onChange={e => { setPage(1); setLevel(e.target.value); }}
            style={{ height: 32, borderRadius: 8, border: "1px solid var(--border)", background: "var(--surface)", color: "var(--ink)", fontSize: 12.5, padding: "0 8px" }}>
            <option value="">全部等级</option>
            {["A2", "B1", "B2", "C1"].map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>
      } />}>
        <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          {episodes.length === 0 ? (
            <EmptyState
              icon="ear"
              title="暂无听力节目"
              description="听力节目正在准备中，请稍后再来"
              actionLabel="回到今日"
              onAction={() => navigate("/")}
            />
          ) : (
            <>
              <Card padding={0}>
                {episodes.map((ep, i) => (
                  <div
                    key={ep.id}
                    style={{
                      padding: "16px 20px",
                      borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                      cursor: "pointer",
                      transition: "background 0.15s",
                    }}
                    onMouseEnter={(e) => (e.currentTarget.style.background = "var(--paper-2)")}
                    onMouseLeave={(e) => (e.currentTarget.style.background = "transparent")}
                    onClick={() => openEpisode(ep)}
                  >
                    <div style={{ display: "flex", alignItems: "baseline", gap: 10 }}>
                      <span className="serif" style={{ fontSize: 16, fontWeight: 500 }}>
                        {ep.title}
                      </span>
                      <Pill tone="sage" size="xs">
                        {ep.level}
                      </Pill>
                      {ep.durationSeconds > 0 && (
                        <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--ink-4)" }}>
                          {Math.floor(ep.durationSeconds / 60)} 分 {ep.durationSeconds % 60} 秒
                        </span>
                      )}
                    </div>
                    {ep.source && (
                      <div style={{ fontSize: 11.5, color: "var(--ink-4)", marginTop: 4 }}>
                        来源: {ep.source}
                      </div>
                    )}
                  </div>
                ))}
              </Card>
              {totalPages > 1 && (
                <div
                  style={{
                    display: "flex",
                    justifyContent: "center",
                    alignItems: "center",
                    gap: 12,
                    marginTop: 20,
                  }}
                >
                  <button
                    className="btn ghost sm"
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                  >
                    <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 上一页
                  </button>
                  <span style={{ fontSize: 12.5, color: "var(--ink-3)" }}>
                    {page} / {totalPages}
                  </span>
                  <button
                    className="btn ghost sm"
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                  >
                    下一页 <Icon name="chevron" size={12} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </AppShell>
    );
  }

  // ── Dictation View ──
  if (view === "dictation" && dictSentence) {
    return (
      <AppShell
        active="listening"
        user={user}
        topbar={
          <TopBar
            breadcrumbs={["听力", episode?.title, `第 ${dictSentence.index + 1} 句`]}
            right={
              <button className="btn ghost sm" onClick={backToDetail}>
                <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 返回
              </button>
            }
          />
        }
      >
        <div style={{ maxWidth: 700, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <div style={{ marginBottom: 20 }}>
            <div style={{ fontSize: 12, color: "var(--ink-4)", letterSpacing: 1, fontWeight: 500, marginBottom: 8 }}>
              第 {dictSentence.index + 1}/{sentences.length} 句
            </div>
          </div>

          {/* Audio controls */}
          <Card style={{ marginBottom: 20 }}>
            <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
              <button
                className="btn primary"
                style={{ width: 42, height: 42, borderRadius: "50%", padding: 0, display: "flex", alignItems: "center", justifyContent: "center" }}
                onClick={() => (isPlaying ? stopSpeaking() : replaySentence())}
                title={isPlaying ? "暂停" : "播放"}
              >
                <Icon name={isPlaying ? "pause" : "play"} size={18} />
              </button>
              <button
                className="btn ghost sm"
                onClick={replaySentence}
                title="重播"
                style={{ padding: "6px 10px" }}
              >
                <Icon name="refresh" size={14} />
              </button>
              <div style={{ display: "flex", alignItems: "center", gap: 4, marginLeft: 8 }}>
                {[0.75, 1, 1.25].map((s) => (
                  <button
                    key={s}
                    className={`btn ${speed === s ? "primary" : "ghost"} xs`}
                    onClick={() => changeSpeed(s)}
                    style={{
                      fontSize: 11,
                      padding: "2px 10px",
                      height: 26,
                      minWidth: 40,
                    }}
                  >
                    {s}x
                  </button>
                ))}
              </div>
              <span style={{ marginLeft: "auto", fontSize: 11, color: "var(--ink-4)" }}>
                点击播放按钮听取句子
              </span>
            </div>
          </Card>

          {/* Result display */}
          {result ? (
            <div>
              <Card style={{ marginBottom: 16 }}>
                <div style={{ fontSize: 11.5, color: "var(--sage)", fontWeight: 500, marginBottom: 10 }}>
                  <Icon name="check" size={14} /> 听写完成
                </div>
                <div style={{ fontSize: 14, lineHeight: 2, fontFamily: "var(--font-display)" }}>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", marginBottom: 4, fontWeight: 500 }}>
                      原文
                    </div>
                    <div style={{ fontSize: 15, color: "var(--ink)" }}>
                      {result.correctText}
                    </div>
                  </div>
                  <div style={{ marginBottom: 16 }}>
                    <div style={{ fontSize: 11, color: "var(--ink-4)", marginBottom: 4, fontWeight: 500 }}>
                      你的输入
                    </div>
                    <div style={{ fontSize: 15 }}>
                      {renderDiff(result.userInput, result.correctText).map((ch, i) => {
                        if (ch.type === "match") {
                          return (
                            <span key={i} style={{ color: "var(--sage)" }}>
                              {ch.char}
                            </span>
                          );
                        }
                        if (ch.type === "missing") {
                          return (
                            <span
                              key={i}
                              style={{
                                color: "var(--rose)",
                                textDecoration: "underline",
                              }}
                            >
                              {ch.char}
                            </span>
                          );
                        }
                        if (ch.type === "extra") {
                          return (
                            <span
                              key={i}
                              style={{
                                color: "var(--rose)",
                                textDecoration: "line-through",
                              }}
                            >
                              {ch.char}
                            </span>
                          );
                        }
                        return (
                          <span
                            key={i}
                            style={{
                              color: "var(--rose)",
                              textDecoration: "underline",
                              background: "var(--rose-soft)",
                              borderRadius: 2,
                              padding: "1px 2px",
                            }}
                            title={ch.correct ? `应为: ${ch.correct}` : ""}
                          >
                            {ch.char}
                          </span>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </Card>
              <div style={{ display: "flex", gap: 10 }}>
                <button className="btn primary sm" onClick={backToDetail}>
                  返回句子列表
                </button>
                {dictSentence.index + 1 < sentences.length && (
                  <button
                    className="btn ghost sm"
                    onClick={() => startDictation(sentences[dictSentence.index + 1])}
                  >
                    下一句 <Icon name="arrowRight" size={14} />
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div>
              <Card style={{ marginBottom: 16 }}>
                <textarea
                  value={userInput}
                  onChange={(e) => setUserInput(e.target.value)}
                  placeholder="在这里输入你听到的内容..."
                  rows={3}
                  style={{
                    width: "100%",
                    border: `1px solid ${dictError ? "var(--rose)" : "var(--border)"}`,
                    borderRadius: 10,
                    padding: "12px 14px",
                    fontSize: 15,
                    fontFamily: "var(--font-display)",
                    lineHeight: 1.7,
                    resize: "vertical",
                    outline: "none",
                    boxSizing: "border-box",
                    background: "var(--surface)",
                  }}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && e.ctrlKey) {
                      submitDictation();
                    }
                  }}
                />
                {dictError && (
                  <div style={{ fontSize: 12, color: "var(--rose)", marginTop: 6 }}>{dictError}</div>
                )}
              </Card>
              <div style={{ display: "flex", gap: 10 }}>
                <button
                  className="btn primary sm"
                  onClick={submitDictation}
                  disabled={submitting || !userInput.trim()}
                >
                  {submitting ? "提交中..." : "提交"}
                  {!submitting && <Icon name="send" size={13} />}
                </button>
                <button className="btn ghost sm" onClick={backToDetail}>
                  返回
                </button>
                <span style={{ fontSize: 11, color: "var(--ink-4)", alignSelf: "center", marginLeft: 8 }}>
                  Ctrl+Enter 提交
                </span>
              </div>
            </div>
          )}
        </div>
      </AppShell>
    );
  }

  // ── Episode Detail View ──
  if (view === "detail") {
    if (loading) {
      return (
        <AppShell
          active="listening"
          user={user}
          topbar={<TopBar breadcrumbs={["听力", "..."]} />}
        >
          <div style={{ padding: `0 var(--page-px)`, maxWidth: 640, margin: "0 auto" }}>
            <Skeleton height={24} width="70%" />
            <div style={{ height: 16 }} />
            <Skeleton height={14} />
            <div style={{ height: 8 }} />
            <Skeleton height={14} />
            <div style={{ height: 8 }} />
            <Skeleton height={14} />
          </div>
        </AppShell>
      );
    }

    if (error) {
      return (
        <AppShell
          active="listening"
          user={user}
          topbar={<TopBar breadcrumbs={["听力", "详情"]} />}
        >
          <ErrorState message={error} onRetry={() => window.location.reload()} />
        </AppShell>
      );
    }

    if (!episode) return null;

    return (
      <AppShell
        active="listening"
        user={user}
        topbar={
          <TopBar
            breadcrumbs={["听力", episode.title]}
            right={
              <button className="btn ghost sm" onClick={backToList}>
                <Icon name="chevron" size={12} style={{ transform: "rotate(180deg)" }} /> 返回列表
              </button>
            }
          />
        }
      >
        <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <div style={{ marginBottom: 24 }}>
            <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, marginBottom: 8 }}>
              {episode.title}
            </h1>
            <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
              <Pill tone="sage" size="xs">
                {episode.level}
              </Pill>
              {episode.source && (
                <span style={{ fontSize: 12, color: "var(--ink-4)" }}>来源: {episode.source}</span>
              )}
              {episode.durationSeconds > 0 && (
                <span style={{ fontSize: 12, color: "var(--ink-4)" }}>
                  {Math.floor(episode.durationSeconds / 60)} 分 {episode.durationSeconds % 60} 秒
                </span>
              )}
            </div>
          </div>

          {/* Progress bar */}
          {sentences.length > 0 && (
            <Card style={{ marginBottom: 20 }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <span style={{ fontSize: 12, color: "var(--ink-3)" }}>
                  进度: {completedCount}/{sentences.length}
                </span>
                <div
                  style={{
                    flex: 1,
                    height: 6,
                    borderRadius: 3,
                    background: "var(--paper-3)",
                    overflow: "hidden",
                  }}
                >
                  <div
                    style={{
                      height: "100%",
                      width: `${sentences.length ? (completedCount / sentences.length) * 100 : 0}%`,
                      background: "var(--sage)",
                      borderRadius: 3,
                      transition: "width 0.3s ease",
                    }}
                  />
                </div>
              </div>
            </Card>
          )}

          {/* Sentences list */}
          <Card padding={0}>
            {sentences.map((s, i) => {
              const done = completedSentences[s.index];
              return (
                <div
                  key={s.index}
                  style={{
                    padding: "14px 20px",
                    borderTop: i === 0 ? "none" : "1px solid var(--border-soft)",
                    cursor: "pointer",
                    display: "flex",
                    alignItems: "flex-start",
                    gap: 12,
                    transition: "background 0.15s",
                    background: done ? "var(--sage-soft)" : "transparent",
                  }}
                  onMouseEnter={(e) => {
                    if (!done) e.currentTarget.style.background = "var(--paper-2)";
                  }}
                  onMouseLeave={(e) => {
                    if (!done) e.currentTarget.style.background = "transparent";
                  }}
                  onClick={() => startDictation(s)}
                >
                  <span
                    style={{
                      display: "inline-flex",
                      alignItems: "center",
                      justifyContent: "center",
                      width: 28,
                      height: 28,
                      borderRadius: "50%",
                      background: done ? "var(--sage)" : "var(--coral-tint)",
                      color: done ? "#fff" : "var(--coral)",
                      fontSize: 12,
                      fontWeight: 600,
                      flexShrink: 0,
                    }}
                  >
                    {done ? <Icon name="check" size={14} /> : (s.index + 1)}
                  </span>
                  <div style={{ flex: 1 }}>
                    <p
                      style={{
                        margin: 0,
                        fontSize: 15,
                        lineHeight: 1.7,
                        color: done ? "var(--ink-2)" : "var(--ink)",
                        fontFamily: "var(--font-display)",
                        textDecoration: done ? "line-through" : "none",
                      }}
                    >
                      {s.text}
                    </p>
                    {done && (
                      <span style={{ fontSize: 11, color: "var(--sage)", marginTop: 4, display: "inline-block" }}>
                        已完成
                      </span>
                    )}
                  </div>
                  {!done && (
                    <span
                      style={{
                        fontSize: 11,
                        color: "var(--coral)",
                        whiteSpace: "nowrap",
                        fontWeight: 500,
                      }}
                    >
                      <Icon name="ear" size={14} /> 听写
                    </span>
                  )}
                </div>
              );
            })}
          </Card>
        </div>
      </AppShell>
    );
  }

  return null;
}
