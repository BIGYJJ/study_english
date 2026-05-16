// Stats — analytics: radar, heatmap, vocab distribution
function Stats() {
  return (
    <AppShell active="stats" topbar={
      <TopBar breadcrumbs={['分析','学习概览']} right={
        <>
          <div style={{ display: 'flex', gap: 4, background: 'var(--paper-2)', padding: 3, borderRadius: 8 }}>
            {['7 天','30 天','90 天','一年'].map((t, i) => (
              <span key={t} style={{ padding: '4px 10px', borderRadius: 6, fontSize: 11.5, background: i === 1 ? 'var(--surface)' : 'transparent', color: i === 1 ? 'var(--ink)' : 'var(--ink-3)', fontWeight: i === 1 ? 500 : 400, boxShadow: i === 1 ? 'var(--shadow-sm)' : 'none', cursor: 'pointer' }}>{t}</span>
            ))}
          </div>
          <button className="btn ghost sm"><Icon name="refresh" size={13}/>导出</button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 1140, margin: '0 auto', padding: '24px 36px 60px' }}>
        <h1 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.6, margin: '0 0 6px' }}>
          过去 30 天，<em style={{ color: 'var(--coral)', fontStyle: 'normal' }}>有进步</em>。
        </h1>
        <p style={{ fontSize: 13.5, color: 'var(--ink-3)', margin: '0 0 24px' }}>
          总学习时长 <strong>14 小时 27 分</strong> · 学习了 <strong>28 / 30</strong> 天 · 词汇量增加 <strong style={{ color: 'var(--coral)' }}>+312</strong>
        </p>

        {/* KPIs */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 12, marginBottom: 16 }}>
          {[
            { l: '日均时长', v: '29 min', d: '+6 min', tone: 'coral' },
            { l: '复习准确率', v: '87.4%', d: '+3.2%', tone: 'sage' },
            { l: '新词',     v: '312',    d: '本月',  tone: 'amber' },
            { l: '错题清零率', v: '64%',   d: '建议复习', tone: 'sky' },
          ].map((k, i) => (
            <Card key={i} padding={16}>
              <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>{k.l}</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginTop: 4 }}>
                <span className="serif" style={{ fontSize: 26, fontWeight: 500, letterSpacing: -0.4 }}>{k.v}</span>
                <Pill tone={k.tone} size="xs">{k.d}</Pill>
              </div>
            </Card>
          ))}
        </div>

        {/* Radar + Streak grid */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: 14, marginBottom: 16 }}>
          {/* Radar */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 8 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>能力雷达</div>
                <div className="serif" style={{ fontSize: 17, fontWeight: 500, marginTop: 2 }}>整体 B2 / Upper-intermediate</div>
              </div>
              <Pill tone="coral" size="xs">+0.4 级</Pill>
            </div>
            <Radar />
            <div style={{ display: 'flex', gap: 14, justifyContent: 'center', marginTop: 4, fontSize: 11.5, color: 'var(--ink-3)' }}>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--coral)' }}/>本月
              </span>
              <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
                <span style={{ width: 8, height: 8, borderRadius: 2, background: 'var(--ink-5)' }}/>上月
              </span>
            </div>
          </Card>

          {/* Activity heatmap */}
          <Card>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 14 }}>
              <div>
                <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>每日活跃热图</div>
                <div className="serif" style={{ fontSize: 17, fontWeight: 500, marginTop: 2 }}>过去 12 周</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 10.5, color: 'var(--ink-4)' }}>
                <span>少</span>
                {[0.15, 0.3, 0.5, 0.75, 1].map((o, i) => (
                  <span key={i} style={{ width: 10, height: 10, borderRadius: 2, background: 'var(--coral)', opacity: o }}/>
                ))}
                <span>多</span>
              </div>
            </div>
            <Heatmap />
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--ink-4)', marginTop: 8 }}>
              {['周一','二','三','四','五','六','日'].map((d, i) => <span key={i}>{i === 0 || i === 6 ? d : ''}</span>)}
            </div>
          </Card>
        </div>

        {/* Time by module + vocab band */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14, marginBottom: 16 }}>
          <Card>
            <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 12 }}>各模块用时</div>
            {[
              { l: '词汇 SRS', v: 412, c: 'var(--coral)' },
              { l: '阅读',     v: 287, c: 'var(--sage)' },
              { l: '听力',     v: 196, c: 'var(--sky)' },
              { l: '口语',     v: 142, c: 'var(--amber)' },
              { l: '写作',     v: 98,  c: 'var(--rose)' },
            ].map(r => {
              const pct = (r.v / 412) * 100;
              return (
                <div key={r.l} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
                  <span style={{ width: 64, fontSize: 12, color: 'var(--ink-2)' }}>{r.l}</span>
                  <div style={{ flex: 1, height: 14, background: 'var(--paper-3)', borderRadius: 4, overflow: 'hidden' }}>
                    <div style={{ width: `${pct}%`, height: '100%', background: r.c, borderRadius: 4, opacity: .85, transition: 'width .6s var(--ease-out)' }} />
                  </div>
                  <span className="mono" style={{ width: 56, fontSize: 11, color: 'var(--ink-3)', textAlign: 'right' }}>{Math.floor(r.v / 60)}h {r.v % 60}m</span>
                </div>
              );
            })}
          </Card>

          <Card>
            <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', marginBottom: 12 }}>
              <div style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>词汇分布</div>
              <span style={{ fontSize: 11, color: 'var(--ink-4)' }}>掌握 2,148 / 已见 2,894</span>
            </div>
            {/* Stacked bar */}
            <div style={{ display: 'flex', height: 22, borderRadius: 6, overflow: 'hidden', marginBottom: 10 }}>
              {[
                { l: 'A1', v: 18, c: '#A89072' },
                { l: 'A2', v: 22, c: '#C6916A' },
                { l: 'B1', v: 28, c: '#D97757' },
                { l: 'B2', v: 20, c: '#C96442' },
                { l: 'C1', v: 9,  c: '#8C3F22' },
                { l: 'C2', v: 3,  c: '#5A2614' },
              ].map(b => (
                <div key={b.l} style={{ width: `${b.v}%`, background: b.c, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', fontSize: 10, fontWeight: 600 }}>
                  {b.v > 8 ? b.l : ''}
                </div>
              ))}
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, marginTop: 12 }}>
              {[
                { l: 'A1—A2 · 基础',  v: '865 / 1,000', p: 86 },
                { l: 'B1—B2 · 进阶',  v: '1,036 / 2,500', p: 41 },
                { l: 'C1—C2 · 高级',  v: '247 / 2,500',   p: 10 },
              ].map(r => (
                <div key={r.l} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ width: 110, fontSize: 12, color: 'var(--ink-2)' }}>{r.l}</span>
                  <div style={{ flex: 1 }}><Bar value={r.p} color="var(--coral)" /></div>
                  <span className="mono" style={{ fontSize: 11, color: 'var(--ink-4)', width: 100, textAlign: 'right' }}>{r.v}</span>
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* AI weekly summary */}
        <Card style={{ background: 'linear-gradient(115deg, #FFF 0%, #F8E9DF 120%)', border: 'none' }} padding={20}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
            <LumenMark size={18}/>
            <span style={{ fontSize: 11.5, color: 'var(--coral)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>AI 周报</span>
            <span style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>5月 8 日 — 5月 14 日</span>
          </div>
          <p className="serif" style={{ fontSize: 16, color: 'var(--ink)', lineHeight: 1.65, margin: 0, maxWidth: 800 }}>
            这周你保持了 <strong>6 天</strong>学习，<strong>口语流利度</strong>有可见提升。但<strong style={{ color: 'var(--coral)' }}>主谓一致</strong>错误仍是高频问题（已连续 3 周出现）——下周建议从 <em>"集体名词"</em> 主题文章入手，配合 5 分钟的针对性听写。
          </p>
          <div style={{ display: 'flex', gap: 8, marginTop: 14 }}>
            <button className="btn primary sm"><Icon name="play" size={11}/>下周专项</button>
            <button className="btn ghost sm">查看完整周报</button>
          </div>
        </Card>
      </div>
    </AppShell>
  );
}

function Radar() {
  const dims = ['听','说','读','写','词汇','语法'];
  const now = [82, 68, 88, 72, 84, 76];
  const prev = [72, 58, 80, 65, 74, 68];
  const cx = 150, cy = 130, R = 96;
  const N = dims.length;
  const pt = (i, r) => {
    const a = -Math.PI / 2 + (i / N) * Math.PI * 2;
    return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
  };
  const poly = (vals) => vals.map((v, i) => pt(i, (v / 100) * R)).map((p, i) => (i === 0 ? `M${p[0]},${p[1]}` : `L${p[0]},${p[1]}`)).join(' ') + 'Z';
  return (
    <svg width="300" height="240" style={{ display: 'block', margin: '0 auto' }}>
      {/* rings */}
      {[0.25, 0.5, 0.75, 1].map(r => (
        <polygon key={r} points={Array.from({length: N}).map((_, i) => pt(i, R * r).join(',')).join(' ')}
          fill="none" stroke="var(--border)" strokeWidth="1" />
      ))}
      {/* spokes */}
      {Array.from({length: N}).map((_, i) => {
        const p = pt(i, R);
        return <line key={i} x1={cx} y1={cy} x2={p[0]} y2={p[1]} stroke="var(--border)" strokeWidth="1" />;
      })}
      {/* previous */}
      <path d={poly(prev)} fill="var(--ink-5)" fillOpacity=".2" stroke="var(--ink-5)" strokeWidth="1.5" />
      {/* now */}
      <path d={poly(now)} fill="var(--coral)" fillOpacity=".25" stroke="var(--coral)" strokeWidth="2" />
      {now.map((v, i) => {
        const p = pt(i, (v / 100) * R);
        return <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill="var(--coral)" stroke="#fff" strokeWidth="1.5" />;
      })}
      {/* labels */}
      {dims.map((d, i) => {
        const p = pt(i, R + 14);
        return (
          <text key={d} x={p[0]} y={p[1]} textAnchor="middle" dominantBaseline="middle"
            fontSize="11" fill="var(--ink-2)" fontFamily="var(--font-sans)" fontWeight="500">{d}</text>
        );
      })}
    </svg>
  );
}

function Heatmap() {
  // 12 weeks × 7 days
  const rng = (i) => (Math.sin(i * 1.31 + 0.7) * 10000) % 1;
  const cells = Array.from({ length: 12 * 7 }, (_, i) => {
    const v = Math.abs(rng(i));
    return v < 0.18 ? 0 : v < 0.4 ? 0.25 : v < 0.65 ? 0.55 : v < 0.85 ? 0.8 : 1;
  });
  return (
    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(12, 1fr)', gap: 4 }}>
      {Array.from({length: 12}).map((_, col) => (
        <div key={col} style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          {Array.from({length: 7}).map((_, row) => {
            const v = cells[col * 7 + row];
            return <div key={row} style={{
              aspectRatio: '1', borderRadius: 3,
              background: v === 0 ? 'var(--paper-3)' : 'var(--coral)',
              opacity: v === 0 ? .55 : v,
            }} />;
          })}
        </div>
      ))}
    </div>
  );
}

Object.assign(window, { Stats });
