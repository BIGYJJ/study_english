// Mistakes — error notebook, grouped by category
function Mistakes() {
  return (
    <AppShell active="mistakes" topbar={
      <TopBar title="错题本" right={
        <>
          <button className="btn ghost sm"><Icon name="search" size={13}/>搜索</button>
          <button className="btn outline sm"><Icon name="refresh" size={12}/>导出 Anki</button>
          <button className="btn primary sm"><Icon name="play" size={11}/>开始巩固</button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 36px 60px' }}>
        {/* Hero stats */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 28 }}>
          {[
            { l: '累计错题',   v: '184', sub: '过去 30 天 +46', tone: 'coral' },
            { l: '高频错点',   v: '主谓一致', sub: '23 次',     tone: 'rose' },
            { l: '已巩固',     v: '92',  sub: '通过 2 次以上', tone: 'sage' },
            { l: '最长遗忘',   v: '14 天', sub: '该复习了',    tone: 'amber' },
          ].map((s, i) => (
            <Card key={i}>
              <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>{s.l}</div>
              <div className="serif" style={{ fontSize: 26, fontWeight: 500, letterSpacing: -0.4, color: `var(--${s.tone})`, marginTop: 6, lineHeight: 1.1 }}>{s.v}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 4 }}>{s.sub}</div>
            </Card>
          ))}
        </div>

        {/* Filter chips */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 14 }}>
          {[
            { l: '全部 (184)', on: true },
            { l: '语法 (62)' },
            { l: '拼写 (38)' },
            { l: '用词 (44)' },
            { l: '搭配 (24)' },
            { l: '逻辑衔接 (16)' },
          ].map((c, i) => (
            <span key={i} style={{ padding: '6px 12px', borderRadius: 8, fontSize: 12.5, background: c.on ? 'var(--paper-2)' : 'transparent', color: c.on ? 'var(--ink)' : 'var(--ink-3)', fontWeight: c.on ? 500 : 400, cursor: 'pointer' }}>{c.l}</span>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-3)' }}>
            来源 <span style={{ color: 'var(--ink)' }}>全部</span> <Icon name="chevronDown" size={11}/>
          </div>
        </div>

        {/* Grouped mistakes */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
          {/* Group 1 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
              <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>主谓一致</h3>
              <Pill tone="rose" size="xs">23 次 · 高频</Pill>
              <span style={{ fontSize: 11.5, color: 'var(--ink-4)', marginLeft: 6 }}>下次复习 · 今天</span>
              <a style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>巩固这一类 →</a>
            </div>
            <Card padding={0}>
              {[
                { from: 'ideas settles in the mind', to: 'ideas settle in the mind', src: '作文 · slow reading · §2', date: '今天' },
                { from: 'each of the students were given', to: 'each of the students was given', src: '听写 · BBC 6MinEng', date: '昨天' },
                { from: 'the team are winning', to: 'the team is winning', src: '口语 · 雅思 Part 2', date: '5月12日' },
              ].map((m, i) => (
                <MistakeRow key={i} m={m} first={i === 0} />
              ))}
            </Card>
          </div>

          {/* Group 2 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
              <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>易混词</h3>
              <Pill tone="amber" size="xs">14 次</Pill>
              <span style={{ fontSize: 11.5, color: 'var(--ink-4)', marginLeft: 6 }}>下次复习 · 明天</span>
              <a style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>巩固这一类 →</a>
            </div>
            <Card padding={0}>
              {[
                { from: 'affect / effect', to: 'affect (v.)  ·  effect (n.)', src: '作文 · 5月10日', date: '5月10日' },
                { from: 'lay / lie', to: 'lay (及物) · lie (不及物)', src: '口语 · 5月 9日', date: '5月 9日' },
              ].map((m, i) => (
                <MistakeRow key={i} m={m} first={i === 0} />
              ))}
            </Card>
          </div>

          {/* Group 3 */}
          <div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginBottom: 10 }}>
              <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>拼写</h3>
              <Pill tone="neutral" size="xs">38 次</Pill>
              <a style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>巩固这一类 →</a>
            </div>
            <Card padding={0}>
              {[
                { from: 'dramaticly', to: 'dramatically', src: '听写 · BBC', date: '今天' },
                { from: 'cognation',  to: 'cognition',    src: '作文 · slow reading', date: '今天' },
                { from: 'recieve',    to: 'receive',      src: '作文 · 5月 8日', date: '5月 8日' },
              ].map((m, i) => (
                <MistakeRow key={i} m={m} first={i === 0} />
              ))}
            </Card>
          </div>
        </div>
      </div>
    </AppShell>
  );
}

function MistakeRow({ m, first }) {
  return (
    <div style={{
      display: 'grid', gridTemplateColumns: '1fr 1fr 200px 90px 60px',
      alignItems: 'center', gap: 14, padding: '14px 18px',
      borderTop: first ? 'none' : '1px solid var(--border-soft)',
    }}>
      <div className="serif" style={{ fontSize: 14, color: 'var(--ink-3)', textDecoration: 'line-through', textDecorationColor: 'var(--rose)', textDecorationThickness: 1.5 }}>{m.from}</div>
      <div className="serif" style={{ fontSize: 14, color: 'var(--ink)' }}>{m.to}</div>
      <div style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>{m.src}</div>
      <div style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>{m.date}</div>
      <div style={{ display: 'flex', gap: 4, justifyContent: 'flex-end' }}>
        <button style={iconBtn}><Icon name="play" size={11} /></button>
        <button style={iconBtn}><Icon name="cross" size={11} /></button>
      </div>
    </div>
  );
}
const iconBtn = { width: 26, height: 26, borderRadius: 7, background: 'var(--paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-3)' };

Object.assign(window, { Mistakes });
