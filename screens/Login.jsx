// Login / Onboarding — Claude-style two-column with editorial serif left
function Login() {
  const [mode, setMode] = useState('signin');
  return (
    <div className="lumen" style={{ width: '100%', height: '100%', display: 'flex', background: 'var(--paper)' }}>
      {/* Left — editorial */}
      <div style={{
        flex: 1.05, minWidth: 0, padding: '56px 64px',
        display: 'flex', flexDirection: 'column', justifyContent: 'space-between',
        background: 'linear-gradient(160deg, #F5F2E9 0%, #FAF9F5 50%, #F8E9DF 100%)',
        position: 'relative', overflow: 'hidden',
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <LumenMark size={28} />
          <span className="serif" style={{ fontSize: 22, fontWeight: 600, letterSpacing: -0.3 }}>Lumen</span>
        </div>

        <div style={{ maxWidth: 480, position: 'relative', zIndex: 1 }}>
          <div style={{ fontSize: 11.5, color: 'var(--coral)', letterSpacing: 2, fontWeight: 500, textTransform: 'uppercase', marginBottom: 18 }}>An AI tutor for English</div>
          <h1 className="serif" style={{ fontSize: 52, lineHeight: 1.08, fontWeight: 500, letterSpacing: -1.2, margin: 0, color: 'var(--ink)' }}>
            Read, listen, speak —<br/><em style={{ color: 'var(--coral)', fontStyle: 'italic' }}>thoughtfully</em>.
          </h1>
          <p style={{ fontSize: 15.5, color: 'var(--ink-2)', lineHeight: 1.65, marginTop: 22, maxWidth: 420 }}>
            Lumen 把间隔重复、阅读分级、跟读纠音和 AI 写作批改都放在一个安静的工作台里。你的数据留在本地。
          </p>
        </div>

        <div style={{ display: 'flex', gap: 10, fontSize: 12, color: 'var(--ink-4)' }}>
          <span>本地优先</span><span>·</span><span>Claude / GPT 接口</span><span>·</span><span>SM-2 & FSRS</span>
        </div>

        {/* decorative orb */}
        <div style={{ position: 'absolute', right: -120, top: 80, width: 360, height: 360, borderRadius: '50%',
          background: 'radial-gradient(circle at 30% 30%, #F4B89A 0%, #C96442 60%, transparent 75%)',
          opacity: .25, filter: 'blur(6px)' }} />
      </div>

      {/* Right — form */}
      <div style={{ flex: 1, minWidth: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 40 }}>
        <div style={{ width: '100%', maxWidth: 380 }}>
          <div style={{ display: 'flex', gap: 4, background: 'var(--paper-2)', padding: 4, borderRadius: 10, marginBottom: 28, width: 'fit-content' }}>
            {['signin','signup'].map(m => (
              <button key={m} onClick={() => setMode(m)} style={{
                padding: '7px 16px', borderRadius: 7, fontSize: 12.5, fontWeight: 500,
                background: mode === m ? 'var(--surface)' : 'transparent',
                color: mode === m ? 'var(--ink)' : 'var(--ink-3)',
                boxShadow: mode === m ? 'var(--shadow-sm)' : 'none',
                transition: 'all .2s var(--ease-spring)',
              }}>{m === 'signin' ? '登录' : '注册'}</button>
            ))}
          </div>

          <h2 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.5, margin: '0 0 6px' }}>
            {mode === 'signin' ? '欢迎回来' : '加入 Lumen'}
          </h2>
          <p style={{ color: 'var(--ink-3)', fontSize: 13.5, margin: '0 0 26px' }}>
            {mode === 'signin' ? '继续昨天未完成的复习。' : '只需几秒钟，本地建库。'}
          </p>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {mode === 'signup' && (
              <Field label="昵称" value="林深" />
            )}
            <Field label="邮箱" value="linshen@lumen.app" />
            <Field label="密码" value="••••••••••" type="password" />
            {mode === 'signin' && (
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12 }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--ink-3)' }}>
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: 'var(--coral)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff' }}>
                    <Icon name="check" size={10} stroke={3}/>
                  </span>
                  保持登录
                </label>
                <a style={{ color: 'var(--coral)', cursor: 'pointer' }}>忘记密码？</a>
              </div>
            )}
          </div>

          <button className="btn primary lg" style={{ width: '100%', marginTop: 22, height: 46, fontSize: 14 }}>
            {mode === 'signin' ? '登录' : '创建账号'}
            <Icon name="arrowRight" size={15} />
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 12, margin: '22px 0', color: 'var(--ink-4)', fontSize: 11.5 }}>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
            <span>或</span>
            <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            <button className="btn outline lg" style={{ width: '100%', justifyContent: 'flex-start', paddingLeft: 16, gap: 10 }}>
              <span style={{ width: 18, height: 18, display: 'inline-flex', alignItems: 'center', justifyContent: 'center' }}>
                <svg width="16" height="16" viewBox="0 0 24 24"><path fill="#4285F4" d="M22.5 12.3c0-.8-.1-1.5-.2-2.2H12v4.3h5.9c-.3 1.4-1 2.6-2.2 3.4v2.8h3.6c2.1-1.9 3.2-4.7 3.2-8.3z"/><path fill="#34A853" d="M12 23c2.9 0 5.4-1 7.2-2.6l-3.6-2.8c-1 .7-2.3 1.1-3.6 1.1-2.8 0-5.1-1.9-6-4.4H2.4v2.9C4.2 20.7 7.8 23 12 23z"/><path fill="#FBBC05" d="M6 14.3c-.2-.7-.4-1.5-.4-2.3s.1-1.6.4-2.3V6.8H2.4C1.5 8.4 1 10.1 1 12s.5 3.6 1.4 5.2L6 14.3z"/><path fill="#EA4335" d="M12 5.4c1.6 0 3 .6 4.1 1.6l3.1-3.1C17.4 2.1 14.9 1 12 1 7.8 1 4.2 3.3 2.4 6.8L6 9.7c.9-2.6 3.2-4.3 6-4.3z"/></svg>
              </span>
              <span style={{ fontSize: 13.5 }}>使用 Google 继续</span>
            </button>
            <button className="btn outline lg" style={{ width: '100%', justifyContent: 'flex-start', paddingLeft: 16, gap: 10 }}>
              <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor"><path d="M17.05 12.04c-.03-3 2.45-4.44 2.56-4.51-1.4-2.05-3.58-2.33-4.35-2.36-1.85-.19-3.61 1.09-4.55 1.09-.94 0-2.39-1.06-3.92-1.04-2.02.03-3.88 1.17-4.92 2.98-2.1 3.63-.54 9.01 1.5 11.96 1 1.45 2.19 3.07 3.76 3.01 1.51-.06 2.08-.97 3.91-.97 1.82 0 2.34.97 3.94.94 1.62-.03 2.66-1.47 3.65-2.93 1.15-1.68 1.62-3.31 1.65-3.39-.04-.02-3.16-1.21-3.2-4.79zM14.31 4.36c.84-1.01 1.4-2.41 1.25-3.81-1.21.05-2.67.8-3.53 1.81-.78.9-1.46 2.33-1.28 3.7 1.35.11 2.72-.69 3.56-1.7z"/></svg>
              <span style={{ fontSize: 13.5 }}>使用 Apple 继续</span>
            </button>
          </div>

          <div style={{ marginTop: 22, fontSize: 11.5, color: 'var(--ink-4)', textAlign: 'center', lineHeight: 1.6 }}>
            继续即代表同意 <a style={{ color: 'var(--ink-3)' }}>服务条款</a> · <a style={{ color: 'var(--ink-3)' }}>隐私协议</a>
          </div>
        </div>
      </div>
    </div>
  );
}

function Field({ label, value, type = 'text' }) {
  return (
    <label style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
      <span style={{ fontSize: 11.5, color: 'var(--ink-3)', fontWeight: 500, letterSpacing: .2 }}>{label}</span>
      <div style={{
        height: 42, padding: '0 14px', display: 'flex', alignItems: 'center',
        background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
        transition: 'border-color .15s, box-shadow .15s', fontSize: 14,
      }}>
        <span style={{ color: 'var(--ink)' }}>{value}</span>
      </div>
    </label>
  );
}

Object.assign(window, { Login });
