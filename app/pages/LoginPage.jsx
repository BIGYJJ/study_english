// Login / Register page
function LoginPage() {
  const { login, localLogin, register, user } = useAuth();
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const mobile = window.isMobile ? window.isMobile() : window.innerWidth <= 768;

  // Redirect if already logged in
  useEffect(() => {
    if (user) navigate("/");
  }, [user]);

  const [fieldErrors, setFieldErrors] = useState({});

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    // Client-side password check for registration
    if (mode === "register") {
      if (password.length < 8) {
        setFieldErrors({ password: "密码至少需要 8 位" });
        setSubmitting(false);
        return;
      }
      if (!/[a-zA-Z]/.test(password)) {
        setFieldErrors({ password: "密码必须包含字母" });
        setSubmitting(false);
        return;
      }
      if (!/[0-9]/.test(password)) {
        setFieldErrors({ password: "密码必须包含数字" });
        setSubmitting(false);
        return;
      }
    }
    try {
      if (mode === "login") {
        await login(email, password);
      } else {
        await register(name, email, password);
      }
      navigate("/");
    } catch (err) {
      setError(err.message);
      if (err.fields) setFieldErrors(err.fields);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleLocalLogin() {
    setError("");
    setFieldErrors({});
    setSubmitting(true);
    try {
      await localLogin("本地学习者");
      navigate("/");
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  if (user) return null;

  return (
    <div className="lumen" style={{ display: "flex", height: "100%", background: "var(--paper)", flexDirection: mobile ? "column" : "row" }}>
      {/* Brand section */}
      <div style={{
        flex: mobile ? '0 0 auto' : 1,
        padding: mobile ? "32px var(--page-px) 20px" : "56px 64px",
        display: "flex", flexDirection: "column", justifyContent: mobile ? "flex-start" : "space-between",
        gap: mobile ? 16 : 0,
        background: "linear-gradient(160deg, var(--paper-2) 0%, var(--paper) 50%, var(--coral-tint) 100%)",
        ...(mobile ? { borderBottom: '1px solid var(--border)' } : {}),
      }}>
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          <LumenMark size={mobile ? 24 : 28} />
          <span className="serif" style={{ fontSize: mobile ? 20 : 22, fontWeight: 600 }}>Lumen</span>
        </div>
        <div>
          <h1 className="serif" style={{ fontSize: mobile ? 24 : 44, fontWeight: 500, letterSpacing: -0.8, lineHeight: 1.1, margin: 0 }}>
            Read, listen, speak —<br /><em style={{ color: "var(--coral)", fontStyle: "italic" }}>thoughtfully</em>.
          </h1>
          {!mobile && (
            <p style={{ fontSize: 15, color: "var(--ink-2)", marginTop: 16, maxWidth: 400, lineHeight: 1.6 }}>
              Lumen 把间隔重复、AI 释义、跟读纠音和写作批改放在一个安静的工作台里。
            </p>
          )}
        </div>
        <div style={{ fontSize: 12, color: "var(--ink-4)" }}>本地优先 · AI 驱动 · 隐私安全</div>
      </div>

      {/* Form section */}
      <div style={{
        flex: mobile ? '1' : 1,
        display: "flex", alignItems: mobile ? "flex-start" : "center",
        justifyContent: "center", padding: mobile ? `24px var(--page-px)` : 40,
        overflow: 'auto',
      }}>
        <form onSubmit={handleSubmit} style={{ width: "100%", maxWidth: 380 }}>
          {/* Mode toggle */}
          <div style={{ display: "flex", background: "var(--paper-2)", padding: 4, borderRadius: 10, marginBottom: 28, width: "fit-content" }}>
            {["login", "register"].map(m => (
              <button key={m} type="button" onClick={() => { setMode(m); setError(""); }} style={{
                padding: "7px 16px", borderRadius: 7, fontSize: 13, fontWeight: 500, border: "none", cursor: "pointer",
                background: mode === m ? "var(--surface)" : "transparent",
                color: mode === m ? "var(--ink)" : "var(--ink-3)",
                boxShadow: mode === m ? "var(--shadow-sm)" : "none",
              }}>{m === "login" ? "登录" : "注册"}</button>
            ))}
          </div>

          <button className="btn primary lg" type="button" onClick={handleLocalLogin} disabled={submitting}
            style={{ width: "100%", marginBottom: 16, height: 46, fontSize: 14 }}>
            进入本地学习
            <Icon name="arrowRight" size={15} />
          </button>
          <div style={{ fontSize: 11.5, color: "var(--ink-4)", margin: "-6px 0 20px", lineHeight: 1.6 }}>
            不需要在线账号，学习记录只保存在这台电脑的 SQLite 数据库中。
          </div>

          <h2 className="serif" style={{ fontSize: 28, fontWeight: 500, margin: "0 0 6px" }}>
            {mode === "login" ? "欢迎回来" : "加入 Lumen"}
          </h2>
          <p style={{ color: "var(--ink-3)", fontSize: 13, margin: "0 0 24px" }}>
            {mode === "login" ? "继续你的学习旅程。" : "几秒钟创建账号，数据本地存储。"}
          </p>

          {error && (
            <div style={{ padding: "10px 14px", background: "var(--rose-soft)", color: "var(--rose)", borderRadius: 10, fontSize: 12.5, marginBottom: 14 }}>
              {error}
            </div>
          )}

          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {mode === "register" && (
              <InputField label="昵称" value={name} onChange={setName} placeholder="你的名字" error={fieldErrors.name} />
            )}
            <InputField label="邮箱" value={email} onChange={setEmail} placeholder="you@example.com" type="email" error={fieldErrors.email} />
            <InputField label="密码" value={password} onChange={setPassword} placeholder={mode === "register" ? "至少 8 位，含字母和数字" : "至少 6 位"} type="password" error={fieldErrors.password} />
            {mode === "register" && (
              <div style={{ fontSize: 11, color: "var(--ink-4)", lineHeight: 1.6 }}>
                密码要求：至少 8 位，必须包含<strong>字母</strong>和<strong>数字</strong>
              </div>
            )}
          </div>

          <button className="btn primary lg" type="submit" disabled={submitting}
            style={{ width: "100%", marginTop: 22, height: 46, fontSize: 14 }}>
            {submitting ? "处理中..." : mode === "login" ? "登录" : "创建账号"}
            {!submitting && <Icon name="arrowRight" size={15} />}
          </button>

          <div style={{ marginTop: 18, fontSize: 11.5, color: "var(--ink-4)", textAlign: "center" }}>
            本地优先 · AI 驱动 · 隐私安全
          </div>
        </form>
      </div>
    </div>
  );
}

function InputField({ label, value, onChange, placeholder, type = "text", error }) {
  return (
    <label style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      <span style={{ fontSize: 11.5, color: "var(--ink-3)", fontWeight: 500 }}>{label}</span>
      <input type={type} value={value} onChange={e => onChange(e.target.value)} placeholder={placeholder}
        style={{
          height: 42, padding: "0 14px", borderRadius: 10,
          border: `1px solid ${error ? "var(--rose)" : "var(--border)"}`,
          background: "var(--surface)", fontSize: 14, color: "var(--ink)", outline: "none",
        }} />
      {error && (
        <span style={{ fontSize: 11, color: "var(--rose)" }}>{error}</span>
      )}
    </label>
  );
}
