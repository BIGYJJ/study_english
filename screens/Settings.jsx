// Settings — preferences, AI, data, account
function Settings() {
  const [section, setSection] = useState('study');
  return (
    <AppShell active="home" topbar={
      <TopBar title="设置" right={
        <>
          <button className="btn ghost sm">取消</button>
          <button className="btn primary sm"><Icon name="check" size={12}/>保存</button>
        </>
      }/>
    }>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Settings sub-nav */}
        <aside style={{ width: 220, flex: '0 0 auto', borderRight: '1px solid var(--border)', padding: '24px 14px' }}>
          {[
            { id: 'account',  label: '账户',     ic: 'user' },
            { id: 'study',    label: '学习偏好', ic: 'target' },
            { id: 'ai',       label: 'AI 与模型', ic: 'sparkle' },
            { id: 'audio',    label: '音频与语音', ic: 'volume' },
            { id: 'data',     label: '数据与同步', ic: 'layers' },
            { id: 'theme',    label: '外观',     ic: 'globe' },
            { id: 'about',    label: '关于',     ic: 'book' },
          ].map(s => (
            <div key={s.id} onClick={() => setSection(s.id)} style={{
              display: 'flex', alignItems: 'center', gap: 10, padding: '8px 10px', borderRadius: 8,
              background: section === s.id ? 'var(--paper-2)' : 'transparent',
              color: section === s.id ? 'var(--ink)' : 'var(--ink-3)',
              fontSize: 13, fontWeight: section === s.id ? 500 : 400, cursor: 'pointer',
              marginBottom: 2,
            }}>
              <Icon name={s.ic} size={15} stroke={section === s.id ? 2 : 1.6} />
              {s.label}
            </div>
          ))}
        </aside>

        {/* Settings body */}
        <div style={{ flex: 1, overflow: 'auto', padding: '32px 40px 60px' }}>
          <div style={{ maxWidth: 720 }}>
            <h1 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.4, margin: '0 0 4px' }}>学习偏好</h1>
            <p style={{ fontSize: 13.5, color: 'var(--ink-3)', margin: '0 0 32px' }}>调整 Lumen 推送内容的难度与节奏。</p>

            <Section title="目标" subtitle="今天想完成多少？">
              <Row label="每日学习目标" hint="预计 25–35 分钟">
                <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                  <div style={{ position: 'relative', flex: 1, height: 4, background: 'var(--paper-3)', borderRadius: 2 }}>
                    <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '45%', background: 'var(--coral)', borderRadius: 2 }}/>
                    <div style={{ position: 'absolute', left: '45%', top: -5, width: 14, height: 14, borderRadius: '50%', background: '#fff', boxShadow: 'var(--shadow-sm)', border: '2px solid var(--coral)' }}/>
                  </div>
                  <span className="mono" style={{ fontSize: 12, color: 'var(--ink-2)', width: 64, textAlign: 'right' }}>30 min</span>
                </div>
              </Row>
              <Row label="每日新词上限" hint="超出后将仅复习">
                <Stepper value={20} />
              </Row>
              <Row label="到期提醒" hint="到时间推送本机通知">
                <Toggle on />
              </Row>
            </Section>

            <Section title="难度与目标级别">
              <Row label="目标 CEFR" hint="影响推荐文章 / 词条难度">
                <Segmented options={['A2','B1','B2','C1','C2']} value="B2" />
              </Row>
              <Row label="主题偏好" hint="可多选 · 影响今日推荐">
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, maxWidth: 420, justifyContent: 'flex-end' }}>
                  {[
                    { t: '文学', on: true },{ t: '科技', on: true },{ t: '气候', on: true },
                    { t: '城市', on: false },{ t: '心理', on: true },{ t: '商业', on: false },
                    { t: '艺术', on: true },{ t: '体育', on: false },{ t: '美食', on: false },
                  ].map(c => (
                    <Pill key={c.t} tone={c.on ? 'coral' : 'neutral'} size="sm">
                      {c.on && <Icon name="check" size={10} stroke={2.5}/>} {c.t}
                    </Pill>
                  ))}
                </div>
              </Row>
              <Row label="口音" hint="影响 TTS 与角色扮演">
                <Segmented options={['美式','英式','澳式','混合']} value="英式" />
              </Row>
            </Section>

            <Section title="间隔重复">
              <Row label="算法" hint="FSRS 更智能，按你的遗忘曲线动态调整">
                <Segmented options={['SM-2','FSRS']} value="FSRS" />
              </Row>
              <Row label="新词每日上限" hint="可临时增加">
                <Stepper value={10} />
              </Row>
              <Row label="自动埋词" hint="阅读 / 听写中的生词自动加入词库">
                <Toggle on />
              </Row>
            </Section>

            <Section title="AI 助手" subtitle="可在每个模块顶部的小图标关闭单独的助手">
              <Row label="使用模型" hint="切换不会丢失对话">
                <ModelPicker />
              </Row>
              <Row label="解释语言" hint="释义、提示和反馈的语言">
                <Segmented options={['中文','English','双语']} value="双语" />
              </Row>
              <Row label="自动生成口诀" hint="加入词卡时自动调用 AI">
                <Toggle on />
              </Row>
            </Section>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function Section({ title, subtitle, children }) {
  return (
    <div style={{ marginBottom: 36 }}>
      <h3 className="serif" style={{ fontSize: 16, fontWeight: 500, margin: '0 0 4px', letterSpacing: -0.2 }}>{title}</h3>
      {subtitle && <p style={{ fontSize: 12, color: 'var(--ink-4)', margin: '0 0 12px' }}>{subtitle}</p>}
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12 }}>
        {React.Children.map(children, (c, i) => (
          <div style={{ borderTop: i === 0 ? 'none' : '1px solid var(--border-soft)' }}>{c}</div>
        ))}
      </div>
    </div>
  );
}
function Row({ label, hint, children }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: 18, padding: '14px 18px' }}>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, color: 'var(--ink)', fontWeight: 500 }}>{label}</div>
        {hint && <div style={{ fontSize: 11.5, color: 'var(--ink-4)', marginTop: 2 }}>{hint}</div>}
      </div>
      <div style={{ minWidth: 180, display: 'flex', justifyContent: 'flex-end' }}>{children}</div>
    </div>
  );
}
function Toggle({ on }) {
  return (
    <div style={{
      width: 36, height: 22, borderRadius: 11, padding: 2,
      background: on ? 'var(--coral)' : 'var(--ink-5)',
      transition: 'background .2s var(--ease-spring)',
      display: 'flex', alignItems: 'center',
    }}>
      <div style={{
        width: 18, height: 18, borderRadius: '50%', background: '#fff',
        boxShadow: '0 1px 2px rgba(0,0,0,.18)',
        transform: on ? 'translateX(14px)' : 'translateX(0)',
        transition: 'transform .25s var(--ease-spring)',
      }}/>
    </div>
  );
}
function Stepper({ value }) {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: 'var(--paper-2)', padding: 3, borderRadius: 9 }}>
      <button style={{ width: 26, height: 26, borderRadius: 6, color: 'var(--ink-2)' }}>−</button>
      <span className="mono" style={{ width: 36, textAlign: 'center', fontSize: 13, fontWeight: 500 }}>{value}</span>
      <button style={{ width: 26, height: 26, borderRadius: 6, color: 'var(--ink-2)' }}>+</button>
    </div>
  );
}
function Segmented({ options, value }) {
  return (
    <div style={{ display: 'inline-flex', background: 'var(--paper-2)', padding: 3, borderRadius: 9, gap: 1 }}>
      {options.map(o => (
        <span key={o} style={{
          padding: '5px 12px', borderRadius: 7, fontSize: 12,
          background: o === value ? 'var(--surface)' : 'transparent',
          color: o === value ? 'var(--ink)' : 'var(--ink-3)',
          fontWeight: o === value ? 500 : 400,
          boxShadow: o === value ? 'var(--shadow-sm)' : 'none',
          cursor: 'pointer',
        }}>{o}</span>
      ))}
    </div>
  );
}
function ModelPicker() {
  return (
    <div style={{ display: 'inline-flex', alignItems: 'center', gap: 8, padding: '6px 10px 6px 6px',
      background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9 }}>
      <LumenMark size={14}/>
      <span style={{ fontSize: 12.5, fontWeight: 500 }}>Claude · Sonnet 4.5</span>
      <Icon name="chevronDown" size={11} style={{ color: 'var(--ink-4)' }}/>
    </div>
  );
}

Object.assign(window, { Settings });
