// Dashboard — "Today" hub
function Dashboard() {
  const streakDays = [1,1,1,1,0,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,0,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1];
  const vocabCurve = [12,18,22,28,30,35,40,52,58,64,70,78,82,90,96];
  return (
    <AppShell active="home" topbar={
      <TopBar title="今日" right={
        <>
          <button className="btn ghost sm"><Icon name="search" size={14}/><span style={{ fontSize: 12.5 }}>搜索 ⌘K</span></button>
          <button className="btn soft sm"><Icon name="refresh" size={14}/>同步</button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '32px 36px 60px' }}>
        {/* Hero */}
        <div style={{ display: 'flex', alignItems: 'flex-end', gap: 24, marginBottom: 28 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 12, color: 'var(--ink-4)', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 500, marginBottom: 6 }}>
              星期四 · 5 月 15 日
            </div>
            <h1 className="serif" style={{ fontSize: 38, fontWeight: 500, letterSpacing: -0.8, lineHeight: 1.15, margin: 0 }}>
              下午好，林深。<br/>
              <span style={{ color: 'var(--ink-3)' }}>今天有 <em style={{ color: 'var(--coral)', fontStyle: 'normal', fontWeight: 600 }}>23 个单词</em> 等你复习。</span>
            </h1>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--coral)', fontWeight: 600, fontSize: 18 }}>
            <Icon name="flame" size={20} />
            <span className="serif">47</span>
            <span style={{ fontSize: 12, color: 'var(--ink-3)', fontWeight: 400, marginLeft: 2 }}>天连续</span>
          </div>
        </div>

        {/* Primary CTA card */}
        <Card padding={0} style={{ overflow: 'hidden', marginBottom: 24, border: 'none', background: 'linear-gradient(115deg, #FFF 30%, #F8E9DF 100%)' }}>
          <div style={{ display: 'flex', alignItems: 'center', padding: 28 }}>
            <div style={{ flex: 1 }}>
              <Pill tone="coral"><Icon name="sparkle" size={10} stroke={2.5}/>今日推荐</Pill>
              <h3 className="serif" style={{ fontSize: 22, fontWeight: 500, letterSpacing: -0.3, margin: '12px 0 6px' }}>从一篇 5 分钟的纽约时报开始</h3>
              <p style={{ fontSize: 13.5, color: 'var(--ink-3)', margin: 0, maxWidth: 460, lineHeight: 1.6 }}>
                <span className="mono" style={{ fontSize: 11.5, color: 'var(--ink-2)', background: 'var(--paper-2)', padding: '1px 6px', borderRadius: 4 }}>B2</span>
                &nbsp;&nbsp;The quiet rise of independent bookshops · 含 8 个你的目标词
              </p>
              <div style={{ display: 'flex', gap: 8, marginTop: 16 }}>
                <button className="btn primary"><Icon name="play" size={11}/>开始阅读</button>
                <button className="btn ghost">换一篇</button>
              </div>
            </div>
            <div style={{ width: 160, height: 110, borderRadius: 12, background: '#fff', border: '1px solid var(--border)',
                          display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: 'var(--shadow-sm)' }}>
              <div style={{ width: 90, height: 70, background: 'repeating-linear-gradient(0deg, var(--paper-3) 0 2px, transparent 2px 8px)', position: 'relative' }}>
                <div style={{ position: 'absolute', top: -8, left: 0, fontSize: 10, color: 'var(--ink-4)', fontWeight: 600, letterSpacing: 1 }}>NYT</div>
              </div>
            </div>
          </div>
        </Card>

        {/* Modules grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 32 }}>
          {[
            { label: '词汇复习', count: '23',  unit: '张卡片', icon: 'layers', tone: 'coral' },
            { label: '阅读',     count: '1',   unit: '篇精读', icon: 'book',   tone: 'sage'  },
            { label: '听写',     count: '5',   unit: '组句子', icon: 'ear',    tone: 'sky'   },
            { label: '口语',     count: '15',  unit: '分钟',   icon: 'mic',    tone: 'amber' },
          ].map((m, i) => (
            <Card key={i} hover padding={18}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <div style={{ width: 32, height: 32, borderRadius: 9, background: `var(--${m.tone}-soft, var(--paper-2))`, display: 'flex', alignItems: 'center', justifyContent: 'center', color: `var(--${m.tone})` }}>
                  <Icon name={m.icon} size={16} />
                </div>
                <span style={{ fontSize: 13, color: 'var(--ink-2)', fontWeight: 500 }}>{m.label}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 16 }}>
                <span className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -1, lineHeight: 1 }}>{m.count}</span>
                <span style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>{m.unit}</span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4, marginTop: 12, color: 'var(--ink-3)', fontSize: 11.5 }}>
                继续 <Icon name="arrowRight" size={11} />
              </div>
            </Card>
          ))}
        </div>

        {/* Two-column row */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 14 }}>
          {/* Vocab growth */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
              <div>
                <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>掌握词汇量</div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8, marginTop: 4 }}>
                  <span className="serif" style={{ fontSize: 30, fontWeight: 500, letterSpacing: -0.6 }}>2,148</span>
                  <Pill tone="sage" size="xs">+96 本周</Pill>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 4, fontSize: 11.5, color: 'var(--ink-3)' }}>
                {['周','月','年'].map((t, i) => (
                  <span key={i} style={{ padding: '4px 10px', borderRadius: 6, background: i === 1 ? 'var(--paper-2)' : 'transparent' }}>{t}</span>
                ))}
              </div>
            </div>
            <Sparkline data={vocabCurve} width={560} height={70} />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--ink-4)', marginTop: 6 }}>
              {['1','5','10','15','20','25','30'].map(d => <span key={d}>{d}日</span>)}
            </div>
          </Card>

          {/* Streak / radar mini */}
          <Card>
            <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>本月坚持</div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(14, 1fr)', gap: 4 }}>
              {streakDays.slice(0, 28).map((on, i) => (
                <div key={i} style={{
                  aspectRatio: '1', borderRadius: 4,
                  background: on ? (i > 24 ? 'var(--coral)' : 'var(--coral-soft)') : 'var(--paper-3)',
                  opacity: on ? (i > 24 ? 1 : .7 + (i % 4) * 0.05) : .6,
                }} />
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--ink-4)', marginTop: 12 }}>
              <span>5 月 1 日</span><span>今天</span>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginTop: 14, paddingTop: 14, borderTop: '1px dashed var(--border)' }}>
              <Icon name="bolt" size={14} style={{ color: 'var(--coral)' }} />
              <span style={{ fontSize: 12.5, color: 'var(--ink-2)' }}>每周最长 <strong>6 天</strong> · 距离下个里程碑 3 天</span>
            </div>
          </Card>
        </div>

        {/* Latest activity */}
        <div style={{ marginTop: 28 }}>
          <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
            <h3 className="serif" style={{ fontSize: 18, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>最近</h3>
            <a style={{ fontSize: 12, color: 'var(--ink-3)', cursor: 'pointer' }}>查看全部</a>
          </div>
          <Card padding={0}>
            {[
              { ic: 'pen', label: '提交了作文 · The case for slow reading', meta: '收到 4 条反馈 · 16:24', tone: 'amber' },
              { ic: 'mic', label: '与 AI 完成 12 分钟对话 · Travel · 雅思角色扮演', meta: '准确率 87% · 14:02', tone: 'coral' },
              { ic: 'layers', label: '复习了 30 张词卡 · 28 通过 / 2 模糊', meta: '今天 09:51', tone: 'sage' },
              { ic: 'book', label: '精读 New Yorker · On the joy of letters', meta: '昨天 22:10', tone: 'sky' },
            ].map((row, i) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', gap: 14, padding: '14px 18px',
                borderTop: i === 0 ? 'none' : '1px solid var(--border-soft)',
              }}>
                <div style={{ width: 30, height: 30, borderRadius: 8, background: `var(--${row.tone}-soft)`, color: `var(--${row.tone})`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <Icon name={row.ic} size={15} />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 13.5, color: 'var(--ink)', marginBottom: 2 }}>{row.label}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>{row.meta}</div>
                </div>
                <Icon name="chevron" size={14} style={{ color: 'var(--ink-4)' }} />
              </div>
            ))}
          </Card>
        </div>
      </div>
    </AppShell>
  );
}

Object.assign(window, { Dashboard });
