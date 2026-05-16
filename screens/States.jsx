// System states — Toast, Modal, Skeleton, EmptyState, ErrorState
function States() {
  const [toasts, setToasts] = React.useState([
    { id: 1, tone: 'sage', icon: 'check', t: '已添加 3 个词到「IELTS Academic」' },
    { id: 2, tone: 'amber', icon: 'pulse', t: '同步暂停 · 检查网络后将自动重试' },
    { id: 3, tone: 'rose',  icon: 'cross', t: '导入失败：文件格式不支持' },
  ]);
  const [modalOpen, setModalOpen] = React.useState(true);

  return (
    <div className="lumen" style={{ width: '100%', height: '100%', overflow: 'auto', background: '#FAF9F5' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 28px 60px' }}>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 500, letterSpacing: -0.4, margin: '0 0 6px' }}>系统状态组件</h1>
        <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 22px' }}>Toast · Modal · Skeleton · Empty · Error — 全部使用同一弹簧 ease</p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: 14 }}>
          {/* Toast stack */}
          <StateCell title="Toast" sub="操作反馈 · 自下而上堆叠 · 4s 自动消">
            <div style={{ position: 'relative', height: '100%', padding: '14px 18px' }}>
              <MockHint />
              <div style={{ position: 'absolute', right: 18, bottom: 18, display: 'flex', flexDirection: 'column', gap: 8, width: 320 }}>
                {toasts.map((t, i) => (
                  <div key={t.id} style={{
                    background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)',
                    boxShadow: 'var(--shadow-lg)', padding: '12px 14px',
                    display: 'flex', alignItems: 'center', gap: 10,
                    transform: `translateY(${i === 0 ? -6 : 0}px) scale(${1 - i * 0.02})`,
                    opacity: 1 - i * 0.05,
                    transition: 'all .3s var(--ease-spring)',
                  }}>
                    <span style={{ width: 24, height: 24, flex: '0 0 auto', borderRadius: 7, background: `var(--${t.tone}-soft)`, color: `var(--${t.tone})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <Icon name={t.icon} size={13} stroke={2.5}/>
                    </span>
                    <span style={{ flex: 1, fontSize: 12.5, color: 'var(--ink)' }}>{t.t}</span>
                    <button style={{ color: 'var(--ink-4)' }} onClick={() => setToasts(ts => ts.filter(x => x.id !== t.id))}>
                      <Icon name="cross" size={11}/>
                    </button>
                  </div>
                ))}
                <button onClick={() => setToasts([{ id: Date.now(), tone: 'sage', icon: 'check', t: '已添加到词书' }, ...toasts])}
                  className="btn outline sm" style={{ background: 'var(--surface)' }}>
                  <Icon name="plus" size={11}/>触发新 Toast
                </button>
              </div>
            </div>
          </StateCell>

          {/* Modal */}
          <StateCell title="Modal · 导出 Anki" sub="模糊背景 + 由下方升起 + 弹簧" height={360}>
            <div style={{ position: 'relative', height: '100%' }}>
              <MockApp blurred={modalOpen}/>
              {modalOpen && (
                <>
                  <div onClick={() => setModalOpen(false)} style={{
                    position: 'absolute', inset: 0,
                    background: 'rgba(40,30,15,.18)', backdropFilter: 'blur(6px)', WebkitBackdropFilter: 'blur(6px)',
                  }}/>
                  <div style={{
                    position: 'absolute', left: '50%', top: '50%', transform: 'translate(-50%, -50%)',
                    width: 360, background: 'var(--surface)', borderRadius: 18, padding: 22,
                    boxShadow: 'var(--shadow-lg)', border: '1px solid var(--border)',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 4 }}>
                      <div style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--coral-tint)', color: 'var(--coral)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Icon name="layers" size={17}/>
                      </div>
                      <div>
                        <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0 }}>导出到 Anki</h3>
                        <p style={{ fontSize: 11.5, color: 'var(--ink-4)', margin: 0 }}>184 张错题卡 · ~ 6 MB</p>
                      </div>
                      <button onClick={() => setModalOpen(false)} style={{ marginLeft: 'auto', width: 26, height: 26, borderRadius: 7, color: 'var(--ink-3)' }}><Icon name="cross" size={13}/></button>
                    </div>
                    <p style={{ fontSize: 12.5, color: 'var(--ink-2)', margin: '12px 0 14px', lineHeight: 1.55 }}>
                      将生成 .apkg 文件，含<strong>正面（错例）</strong>+<strong>背面（订正 + 例句 + 出处）</strong>。媒体不打包。
                    </p>
                    {/* Options */}
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 8, marginBottom: 18 }}>
                      {[
                        { l: '只导未掌握', on: true },
                        { l: '附 AI 记忆口诀', on: true },
                        { l: '为每卡生成 TTS', on: false },
                      ].map(o => (
                        <label key={o.l} style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 12.5, color: 'var(--ink-2)' }}>
                          <span style={{
                            width: 18, height: 18, borderRadius: 5,
                            background: o.on ? 'var(--coral)' : 'var(--paper-2)',
                            border: o.on ? 'none' : '1px solid var(--border-strong)',
                            display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#fff'
                          }}>{o.on && <Icon name="check" size={11} stroke={3}/>}</span>
                          {o.l}
                        </label>
                      ))}
                    </div>
                    <div style={{ display: 'flex', gap: 8 }}>
                      <button onClick={() => setModalOpen(false)} className="btn ghost" style={{ flex: 1 }}>取消</button>
                      <button onClick={() => setModalOpen(false)} className="btn primary" style={{ flex: 1 }}><Icon name="check" size={12}/>导出</button>
                    </div>
                  </div>
                </>
              )}
              {!modalOpen && (
                <button onClick={() => setModalOpen(true)} className="btn outline sm" style={{ position: 'absolute', bottom: 14, right: 14, background: 'var(--surface)' }}>
                  <Icon name="refresh" size={11}/>重开模态
                </button>
              )}
            </div>
          </StateCell>

          {/* Skeleton */}
          <StateCell title="Skeleton · 加载中" sub="阅读文章 · 暖纸条纹微微闪烁">
            <div style={{ padding: 22 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, fontSize: 10.5, color: 'var(--ink-4)', letterSpacing: 1.5, textTransform: 'uppercase' }}>
                <SkLine w={80}/><span>·</span><SkLine w={40}/>
              </div>
              <SkLine w={320} h={26} style={{ marginBottom: 10 }}/>
              <SkLine w={280} h={26} style={{ marginBottom: 22 }}/>
              <SkLine w="100%" h={11} style={{ marginBottom: 8 }}/>
              <SkLine w="96%"  h={11} style={{ marginBottom: 8 }}/>
              <SkLine w="90%"  h={11} style={{ marginBottom: 8 }}/>
              <SkLine w="65%"  h={11} style={{ marginBottom: 22 }}/>
              <SkLine w="100%" h={11} style={{ marginBottom: 8 }}/>
              <SkLine w="92%"  h={11} style={{ marginBottom: 8 }}/>
              <SkLine w="40%"  h={11}/>
              <style>{`@keyframes shimmer { 0% { background-position: -200% 0 } 100% { background-position: 200% 0 } }`}</style>
            </div>
          </StateCell>

          {/* Empty state */}
          <StateCell title="Empty · 错题本空">
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
              <div style={{ width: 88, height: 88, borderRadius: '50%',
                background: 'radial-gradient(circle at 35% 30%, #F8E9DF 0%, #F1D9CC 70%, transparent 75%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <LumenMark size={36} />
              </div>
              <h3 className="serif" style={{ fontSize: 19, fontWeight: 500, margin: '0 0 6px', letterSpacing: -0.2 }}>错题本空空如也</h3>
              <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 16px', maxWidth: 280, lineHeight: 1.55 }}>
                继续完成今天的阅读、听写或作文，错点会自动归档到这里——一个可以专门"针对性补"的地方。
              </p>
              <div style={{ display: 'flex', gap: 8 }}>
                <button className="btn primary sm"><Icon name="bookOpen" size={11}/>去阅读</button>
                <button className="btn outline sm">了解机制</button>
              </div>
            </div>
          </StateCell>

          {/* Error */}
          <StateCell title="Error · 同步失败" sub="降级提示 + 一键重试">
            <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: 24, textAlign: 'center' }}>
              <div style={{ width: 56, height: 56, borderRadius: '50%', background: 'var(--rose-soft)', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
                <Icon name="cross" size={22} stroke={2.5}/>
              </div>
              <h3 className="serif" style={{ fontSize: 18, fontWeight: 500, margin: '0 0 6px' }}>连接 AI 失败</h3>
              <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 6px', maxWidth: 320, lineHeight: 1.55 }}>
                Claude API 暂时不可达。<br/>你的进度<strong style={{ color: 'var(--ink) ' }}>已本地保存</strong>，可以离线继续 SRS 复习。
              </p>
              <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-4)', background: 'var(--paper-2)', padding: '2px 6px', borderRadius: 4, marginTop: 10 }}>
                ERR_CONNECTION_TIMEOUT · 504
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
                <button className="btn primary sm"><Icon name="refresh" size={11}/>重试</button>
                <button className="btn ghost sm">使用离线模式</button>
                <button className="btn ghost sm">查看状态</button>
              </div>
            </div>
          </StateCell>
        </div>
      </div>
    </div>
  );
}

function StateCell({ title, sub, children, height = 360 }) {
  return (
    <div>
      <div style={{ marginBottom: 8, padding: '0 4px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--coral)', letterSpacing: 1, textTransform: 'uppercase' }}>{title}</div>
        {sub && <div style={{ fontSize: 11.5, color: 'var(--ink-4)', marginTop: 2 }}>{sub}</div>}
      </div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, height, overflow: 'hidden', position: 'relative' }}>
        {children}
      </div>
    </div>
  );
}

function SkLine({ w, h = 11, style }) {
  return (
    <div style={{
      width: w, height: h, borderRadius: h / 2,
      background: 'linear-gradient(90deg, var(--paper-3) 0%, var(--paper-2) 50%, var(--paper-3) 100%)',
      backgroundSize: '200% 100%',
      animation: 'shimmer 1.6s var(--ease-soft) infinite',
      ...style,
    }} />
  );
}

function MockHint() {
  return (
    <div style={{ fontSize: 11.5, color: 'var(--ink-4)', fontStyle: 'italic' }}>← 主内容区 (mock)</div>
  );
}

function MockApp({ blurred }) {
  return (
    <div style={{
      height: '100%', padding: 18, filter: blurred ? 'blur(3px)' : 'none',
      transition: 'filter .35s var(--ease-spring)', display: 'flex', flexDirection: 'column', gap: 10,
    }}>
      <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1.5, textTransform: 'uppercase' }}>错题本</div>
      <SkLine w="60%" h={22}/>
      <SkLine w="100%" h={36}/>
      <SkLine w="100%" h={36}/>
      <SkLine w="100%" h={36}/>
    </div>
  );
}

Object.assign(window, { States });
