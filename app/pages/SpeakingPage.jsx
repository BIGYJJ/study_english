// SpeakingPage — Scenario selection, chat conversation, speech recognition, scoring
const { useState, useEffect, useRef, useCallback } = React;

// Check speech recognition support once
const SpeechRecognitionAPI = window.SpeechRecognition || window.webkitSpeechRecognition || null;
const speechSupported = !!SpeechRecognitionAPI;

function SpeakingPage() {
  const { user } = useAuth();

  // ── State ──
  const [view, setView] = useState("loading"); // loading | scenarios | error | session | result
  const [scenarios, setScenarios] = useState([]);
  const [errorMessage, setErrorMessage] = useState("");
  const [selectedScenario, setSelectedScenario] = useState(null);

  // Session state
  const [sessionId, setSessionId] = useState(null);
  const [greeting, setGreeting] = useState("");
  const [messages, setMessages] = useState([]);
  const [inputText, setInputText] = useState("");
  const [sending, setSending] = useState(false);

  // Score state
  const [scores, setScores] = useState(null);

  // Speech recognition
  const [listening, setListening] = useState(false);
  const [speechError, setSpeechError] = useState("");
  const recognitionRef = useRef(null);
  const chatEndRef = useRef(null);
  const inputRef = useRef(null);

  // ── Load scenarios ──
  const loadScenarios = useCallback(async () => {
    setView("loading");
    try {
      const data = await api.speakingScenarios();
      if (data.scenarios && data.scenarios.length > 0) {
        setScenarios(data.scenarios);
        setView("scenarios");
      } else {
        setView("empty");
      }
    } catch (err) {
      setErrorMessage(err.message || "加载失败");
      setView("error");
    }
  }, []);

  useEffect(() => {
    loadScenarios();
  }, [loadScenarios]);

  // Auto-scroll chat
  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: "smooth" });
    }
  }, [messages]);

  // ── Start session ──
  async function handleStartSession(scenario) {
    setSelectedScenario(scenario);
    setView("session");
    setMessages([]);
    setInputText("");
    try {
      const data = await api.startSpeakingSession(scenario.id);
      setSessionId(data.sessionId);
      setGreeting(data.greeting);
      setMessages([{ role: "ai", text: data.greeting }]);
    } catch (err) {
      setErrorMessage(err.message || "启动会话失败");
      setView("error");
    }
  }

  // ── Send message ──
  async function handleSend() {
    const text = inputText.trim();
    if (!text || sending) return;

    // Add user message immediately
    const userMsg = { role: "user", text };
    setMessages((prev) => [...prev, userMsg]);
    setInputText("");
    setSending(true);

    try {
      const data = await api.sendSpeakingMessage(sessionId, text);
      const aiMsg = { role: "ai", text: data.reply };
      if (data.correction) {
        aiMsg.correction = data.correction;
      }
      setMessages((prev) => [...prev, aiMsg]);
    } catch (err) {
      const errMsg = { role: "ai", text: "抱歉，消息发送失败，请重试。", error: true };
      setMessages((prev) => [...prev, errMsg]);
    } finally {
      setSending(false);
      if (inputRef.current) inputRef.current.focus();
    }
  }

  // ── End session ──
  async function handleEndSession() {
    if (!sessionId) return;
    setSending(true);
    try {
      const data = await api.endSpeakingSession(sessionId);
      setScores(data);
      setView("result");
    } catch (err) {
      setErrorMessage(err.message || "评分失败");
      setView("error");
    } finally {
      setSending(false);
    }
  }

  // ── Speech Recognition ──
  function startListening() {
    if (!speechSupported) return;
    setSpeechError("");

    const recognition = new SpeechRecognitionAPI();
    recognition.lang = "en-US";
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setInputText((prev) => prev + (prev ? " " : "") + transcript);
    };
    recognition.onerror = (event) => {
      setListening(false);
      if (event.error === "not-allowed") {
        setSpeechError("麦克风权限未开启，请在浏览器设置中允许麦克风");
      } else if (event.error === "no-speech") {
        setSpeechError("未检测到语音，请重试");
      } else {
        setSpeechError("语音识别出错：" + event.error);
      }
    };
    recognition.onend = () => setListening(false);

    recognitionRef.current = recognition;
    recognition.start();
  }

  function stopListening() {
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    setListening(false);
  }

  // Cleanup recognition on unmount
  useEffect(() => {
    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.abort();
      }
    };
  }, []);

  // ── Handle Enter key ──
  function handleKeyDown(e) {
    if (e.key === "Enter" && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  // ── Back to scenarios ──
  function handleBackToScenarios() {
    setSessionId(null);
    setMessages([]);
    setScores(null);
    setView("scenarios");
  }

  // ── Render: Loading ──
  if (view === "loading") {
    return (
      <AppShell active="speaking" user={user} topbar={<TopBar title="口语" />}>
        <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <div style={{ marginBottom: 24 }}>
            <Skeleton height={24} width="40%" />
            <div style={{ marginTop: 16, display: "flex", flexDirection: "column", gap: 12 }}>
              <Skeleton height={80} variant="card" />
              <Skeleton height={80} variant="card" />
              <Skeleton height={80} variant="card" />
            </div>
          </div>
        </div>
      </AppShell>
    );
  }

  // ── Render: Error ──
  if (view === "error") {
    return (
      <AppShell active="speaking" user={user} topbar={<TopBar title="口语" />}>
        <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <ErrorState message={errorMessage} onRetry={loadScenarios} />
        </div>
      </AppShell>
    );
  }

  // ── Render: Empty ──
  if (view === "empty") {
    return (
      <AppShell active="speaking" user={user} topbar={<TopBar title="口语" />}>
        <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <EmptyState
            icon="mic"
            title="暂无口语场景"
            description="口语练习场景正在准备中，请稍后再来"
            actionLabel="回到今日"
            onAction={() => navigate("/")}
          />
        </div>
      </AppShell>
    );
  }

  // ── Render: Result (scores) ──
  if (view === "result" && scores) {
    const dimensions = [
      { key: "pronunciation", label: "发音" },
      { key: "fluency", label: "流利度" },
      { key: "vocabulary", label: "词汇" },
      { key: "completeness", label: "完成度" },
      { key: "score", label: "综合" },
    ];

    return (
      <AppShell active="speaking" user={user} topbar={<TopBar title="口语" breadcrumbs={["口语", selectedScenario?.title, "评分结果"]} />}>
        <div style={{ maxWidth: 680, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
          <Card style={{ textAlign: "center", marginBottom: 24 }}>
            <div style={{
              width: 80, height: 80, borderRadius: "50%",
              background: "var(--coral-tint)", color: "var(--coral)",
              display: "flex", alignItems: "center", justifyContent: "center",
              margin: "0 auto 16px", fontSize: 28, fontWeight: 700,
            }}>
              {scores.score}
            </div>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 500, margin: 0 }}>会话完成</h3>
            <p style={{ color: "var(--ink-3)", fontSize: 13, margin: "8px 0 0" }}>{selectedScenario?.title}</p>
          </Card>

          <Card style={{ marginBottom: 24 }}>
            <h4 style={{ fontSize: 14, fontWeight: 600, margin: "0 0 16px" }}>评分详情</h4>
            <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
              {dimensions.map((d) => (
                <div key={d.key}>
                  <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12.5, color: "var(--ink-2)" }}>
                    <span>{d.label}</span>
                    <span style={{ fontWeight: 500 }}>{scores[d.key]}/100</span>
                  </div>
                  <Bar value={scores[d.key]} color={d.key === "score" ? "var(--coral)" : "var(--sky)"} height={6} />
                </div>
              ))}
            </div>
          </Card>

          {scores.feedback && (
            <Card style={{ marginBottom: 24 }}>
              <h4 style={{ fontSize: 14, fontWeight: 600, margin: "0 0 8px" }}>AI 反馈</h4>
              <p style={{ fontSize: 13, color: "var(--ink-2)", lineHeight: 1.8, margin: 0 }}>{scores.feedback}</p>
            </Card>
          )}

          <div style={{ display: "flex", gap: 12 }}>
            <button className="btn primary" onClick={handleBackToScenarios} style={{ flex: 1 }}>
              <Icon name="refresh" size={14} /> 再来一次
            </button>
            <button className="btn ghost" onClick={() => navigate("/")} style={{ flex: 1 }}>
              回到今日
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // ── Render: Active Session ──
  if (view === "session") {
    return (
      <AppShell active="speaking" user={user} topbar={
        <TopBar title="口语" breadcrumbs={["口语", selectedScenario?.title]} right={
          <button className="btn ghost sm" onClick={handleEndSession} disabled={sending}>
            结束对话
          </button>
        } />
      }>
        <div style={{ display: "flex", flexDirection: "column", height: "100%", maxWidth: 800, margin: "0 auto", width: "100%" }}>
          {/* Scenario context banner */}
          <div style={{
            background: "var(--sky-soft)", borderBottom: "1px solid var(--border)",
            padding: "10px 24px", fontSize: 12, color: "var(--ink-2)",
          }}>
            <strong>场景：</strong>{selectedScenario?.description}
            <Pill tone="sky" size="xs" style={{ marginLeft: 8 }}>{selectedScenario?.level}</Pill>
          </div>

          {/* Chat messages */}
          <div style={{ flex: 1, overflow: "auto", padding: "16px 24px", display: "flex", flexDirection: "column", gap: 12 }}>
            {messages.map((msg, i) => (
              <div key={i} style={{
                display: "flex", justifyContent: msg.role === "user" ? "flex-end" : "flex-start",
              }}>
                <div style={{
                  maxWidth: "75%", padding: "10px 16px", borderRadius: 14,
                  background: msg.role === "user"
                    ? "var(--coral)"
                    : msg.error ? "var(--rose-soft)" : "var(--surface)",
                  color: msg.role === "user" ? "#fff" : msg.error ? "var(--rose)" : "var(--ink)",
                  border: msg.role === "ai" && !msg.error ? "1px solid var(--border)" : "none",
                  fontSize: 13.5, lineHeight: 1.7,
                }}>
                  <div>{msg.text}</div>
                  {msg.correction && (
                    <div style={{
                      marginTop: 6, padding: "6px 10px", borderRadius: 8,
                      background: "var(--sage-soft)", color: "var(--sage)",
                      fontSize: 12,
                    }}>
                      <Icon name="check" size={12} style={{ marginRight: 4, verticalAlign: -2 }} />
                      {msg.correction}
                    </div>
                  )}
                </div>
              </div>
            ))}
            {sending && (
              <div style={{ display: "flex", justifyContent: "flex-start" }}>
                <div style={{
                  maxWidth: "75%", padding: "10px 16px", borderRadius: 14,
                  background: "var(--surface)", border: "1px solid var(--border)",
                  display: "flex", alignItems: "center", gap: 4,
                }}>
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "pulse 1s ease-in-out infinite" }} />
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "pulse 1s ease-in-out .2s infinite" }} />
                  <span style={{ width: 6, height: 6, borderRadius: "50%", background: "var(--ink-3)", animation: "pulse 1s ease-in-out .4s infinite" }} />
                </div>
              </div>
            )}
            <div ref={chatEndRef} />
          </div>

          {/* Speech error message */}
          {speechError && (
            <div style={{
              padding: "6px 24px", fontSize: 12, color: "var(--rose)",
              background: "var(--rose-soft)", textAlign: "center",
            }}>
              {speechError}
            </div>
          )}

          {/* Input area */}
          <div style={{
            padding: "12px 24px 20px", borderTop: "1px solid var(--border)",
            display: "flex", gap: 8, alignItems: "flex-end",
          }}>
            <textarea
              ref={inputRef}
              value={inputText}
              onChange={(e) => setInputText(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={speechSupported ? "输入消息或点击麦克风录音..." : "浏览器不支持语音识别，请使用文字输入"}
              rows={2}
              disabled={sending}
              style={{
                flex: 1, resize: "none", fontFamily: "var(--font-sans)", fontSize: 13.5,
                padding: "8px 12px", border: "1px solid var(--border)", borderRadius: 10,
                outline: "none", backgroundColor: "var(--surface)", color: "var(--ink)",
                maxHeight: 80,
              }}
            />
            {speechSupported && (
              <button
                className={`btn ${listening ? "primary" : "ghost"}`}
                onClick={listening ? stopListening : startListening}
                disabled={sending}
                style={{
                  width: 40, height: 40, padding: 0, borderRadius: "50%",
                  display: "flex", alignItems: "center", justifyContent: "center",
                  flexShrink: 0,
                  boxShadow: listening ? "0 0 0 3px var(--coral-soft)" : "none",
                  animation: listening ? "pulse 1.5s ease-in-out infinite" : "none",
                }}
                title={listening ? "停止录音" : "开始录音"}
              >
                <Icon name="mic" size={18} />
              </button>
            )}
            <button
              className="btn primary"
              onClick={handleSend}
              disabled={!inputText.trim() || sending}
              style={{ width: 40, height: 40, padding: 0, borderRadius: 10, flexShrink: 0 }}
            >
              <Icon name="send" size={16} />
            </button>
          </div>
        </div>
      </AppShell>
    );
  }

  // ── Render: Scenarios ──
  const levelColors = { A1: "sage", A2: "sage", B1: "sky", B2: "coral", C1: "rose", C2: "rose" };

  return (
    <AppShell active="speaking" user={user} topbar={<TopBar title="口语" />}>
      <div style={{ maxWidth: 800, margin: "0 auto", padding: `24px var(--page-px) 60px` }}>
        <div style={{ marginBottom: 24 }}>
          <h2 className="serif" style={{ fontSize: 20, fontWeight: 600, margin: "0 0 8px" }}>
            <Icon name="mic" size={22} style={{ marginRight: 8, verticalAlign: -4 }} />
            口语练习
          </h2>
          <p style={{ color: "var(--ink-3)", fontSize: 13, margin: 0 }}>
            选择一个场景，与 AI 进行英语对话练习。AI 会实时纠正你的表达。
          </p>
          {!speechSupported && (
            <div style={{
              marginTop: 12, padding: "8px 14px", borderRadius: 8,
              background: "var(--amber-soft)", color: "#7A5824",
              fontSize: 12, display: "flex", alignItems: "center", gap: 6,
            }}>
              <Icon name="volume" size={14} />
              浏览器不支持语音识别，请使用文字输入
            </div>
          )}
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
          {scenarios.map((scenario) => (
            <Card
              key={scenario.id}
              hover
              padding={20}
              onClick={() => handleStartSession(scenario)}
              style={{ cursor: "pointer" }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div style={{ flex: 1 }}>
                  <h4 className="serif" style={{ fontSize: 16, fontWeight: 500, margin: "0 0 4px" }}>
                    {scenario.title}
                  </h4>
                  <p style={{ color: "var(--ink-3)", fontSize: 13, margin: "0 0 8px", lineHeight: 1.6 }}>
                    {scenario.description}
                  </p>
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0, marginLeft: 16 }}>
                  <Pill tone={levelColors[scenario.level] || "neutral"} size="sm">{scenario.level}</Pill>
                  <Icon name="arrowRight" size={16} style={{ color: "var(--ink-4)" }} />
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}
