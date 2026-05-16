// SRS card — three side-by-side variants (high density / minimal / coach-mascot)
function VariantsLab() {
  return (
    <div className="lumen" style={{ width: '100%', height: '100%', overflow: 'auto', padding: 20, background: '#FAF9F5' }}>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginBottom: 18, padding: '0 4px' }}>
        <h1 className="serif" style={{ fontSize: 22, fontWeight: 500, letterSpacing: -0.3, margin: 0 }}>SRS 复习卡 · 三种变体</h1>
        <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>同一个单词，不同密度 / 温度 / 教学语气</span>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
        <VariantCard label="A · 高密度 · 暖" sub="信息密集，强调记忆口诀（默认）" tone="warm">
          <CardA />
        </VariantCard>
        <VariantCard label="B · 极简 · 暖" sub="只给本意 + 一例，专注感" tone="warm">
          <CardB />
        </VariantCard>
        <VariantCard label="C · AI 教练 · 冷" sub="助教语气 + 暗色 + 小光点" tone="cool">
          <CardC />
        </VariantCard>
      </div>
    </div>
  );
}

function VariantCard({ label, sub, tone, children }) {
  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, marginBottom: 6, padding: '0 4px' }}>
        <span style={{ fontSize: 11.5, color: tone === 'cool' ? '#5C6E78' : 'var(--coral)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</span>
      </div>
      <div style={{ fontSize: 11, color: 'var(--ink-4)', margin: '0 0 10px', padding: '0 4px' }}>{sub}</div>
      {children}
    </div>
  );
}

// VARIANT A — current dense card (warm + meticulous coral)
function CardA() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: 22, boxShadow: 'var(--shadow-md)' }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <Pill tone="coral" size="xs">IELTS</Pill>
        <Pill tone="amber" size="xs">第 3 次</Pill>
        <span style={{ marginLeft: 'auto', fontSize: 10.5, color: 'var(--ink-4)' }} className="mono">A 7d</span>
      </div>
      <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
        <h2 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.8, lineHeight: 1, margin: 0 }}>meticulous</h2>
        <button style={{ width: 26, height: 26, borderRadius: 7, background: 'var(--paper-2)', color: 'var(--ink-2)' }}><Icon name="volume" size={11}/></button>
      </div>
      <div className="mono" style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 4, marginBottom: 14 }}>adj. · /məˈtɪkjələs/</div>
      <p style={{ fontSize: 14, color: 'var(--ink)', lineHeight: 1.5, margin: '0 0 10px' }}>一丝不苟的；极其注意细节的</p>
      <p className="serif" style={{ fontSize: 13, fontStyle: 'italic', color: 'var(--ink-3)', lineHeight: 1.55, paddingTop: 10, borderTop: '1px dashed var(--border)', margin: 0 }}>
        "a <mark style={{ background: 'var(--coral-tint)', color: 'var(--coral)', padding: '0 3px', borderRadius: 3, fontStyle: 'normal' }}>meticulous</mark> researcher"
      </p>
      <div style={{ marginTop: 12, paddingTop: 10, borderTop: '1px dashed var(--border)', display: 'flex', alignItems: 'flex-start', gap: 8 }}>
        <LumenMark size={14}/>
        <p style={{ fontSize: 11.5, color: 'var(--ink-2)', margin: 0, lineHeight: 1.5 }}>
          想象<strong>米</strong>其林大厨用镊子摆每一粒<strong>米</strong>——那种对细节的迷恋。
        </p>
      </div>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 14 }}>
        {[
          { l: '忘',  c: '#B85850', s: '<1m' },{ l: '难', c: '#D4A857', s: '6m' },
          { l: '记得', c: 'var(--coral)', s: '1d' },{ l: '简单', c: 'var(--sage)', s: '4d' },
        ].map((b, i) => (
          <button key={i} style={{ padding: '10px 0', borderRadius: 10, border: '1px solid var(--border)', display: 'flex', flexDirection: 'column' }}>
            <span style={{ fontSize: 11.5, fontWeight: 500, color: b.c }}>{b.l}</span>
            <span className="mono" style={{ fontSize: 9.5, color: 'var(--ink-4)' }}>{b.s}</span>
          </button>
        ))}
      </div>
    </div>
  );
}

// VARIANT B — minimal warm. No badges, no mnemonic. Just word + def + one line.
function CardB() {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, padding: '38px 28px 22px', boxShadow: 'var(--shadow-md)', minHeight: 470, display: 'flex', flexDirection: 'column' }}>
      <div style={{ flex: 1 }}>
        <h2 className="serif" style={{ fontSize: 40, fontWeight: 500, letterSpacing: -1, lineHeight: 1, margin: 0 }}>meticulous</h2>
        <div className="mono" style={{ fontSize: 12, color: 'var(--ink-4)', marginTop: 8, marginBottom: 28, letterSpacing: 0.5 }}>· adj · /məˈtɪkjələs/ ·</div>
        <p className="serif" style={{ fontSize: 22, lineHeight: 1.4, color: 'var(--ink-2)', fontWeight: 400, letterSpacing: -0.2, margin: 0 }}>
          一丝不苟的。
        </p>
        <p className="serif" style={{ fontSize: 14, fontStyle: 'italic', color: 'var(--ink-3)', lineHeight: 1.6, marginTop: 36, paddingLeft: 12, borderLeft: '2px solid var(--coral-soft)' }}>
          She is a meticulous researcher with a sharp eye for inconsistencies.
        </p>
      </div>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 28 }}>
        <button className="btn ghost sm" style={{ padding: 0, gap: 6 }}><Icon name="volume" size={13}/>朗读</button>
        <div style={{ display: 'flex', gap: 6 }}>
          {['忘','难','记得','简单'].map((l, i) => (
            <button key={l} style={{ width: 44, height: 36, borderRadius: 10, fontSize: 12, fontWeight: 500,
              background: i === 2 ? 'var(--coral)' : 'transparent',
              color: i === 2 ? '#fff' : 'var(--ink-3)',
              border: i === 2 ? 'none' : '1px solid var(--border)' }}>{l}</button>
          ))}
        </div>
      </div>
    </div>
  );
}

// VARIANT C — Coach / cool / dark with soft glow. AI as tutor.
function CardC() {
  return (
    <div style={{
      background: 'linear-gradient(160deg, #2A2E33 0%, #1B1E22 100%)',
      borderRadius: 18, padding: 22, boxShadow: '0 10px 40px -10px rgba(0,0,0,.35)', color: '#E8E6E0',
      position: 'relative', overflow: 'hidden',
    }}>
      <div style={{ position: 'absolute', top: -60, right: -60, width: 200, height: 200, borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(108,154,180,.35) 0%, transparent 65%)', filter: 'blur(8px)' }}/>
      <div style={{ position: 'relative', display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14 }}>
        <span style={{ width: 26, height: 26, borderRadius: '50%', background: 'rgba(140,180,200,.18)', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', color: '#9CC0CF' }}>
          <Icon name="sparkle" size={13}/>
        </span>
        <span style={{ fontSize: 11.5, color: '#9CC0CF', fontWeight: 500, letterSpacing: 1, textTransform: 'uppercase' }}>Luma 教练</span>
        <span style={{ marginLeft: 'auto', fontSize: 10.5, color: 'rgba(255,255,255,.4)' }} className="mono">3 / 23</span>
      </div>

      <p className="serif" style={{ fontSize: 13.5, color: 'rgba(255,255,255,.75)', lineHeight: 1.55, margin: '0 0 18px', fontStyle: 'italic' }}>
        "你上次见到它是 7 天前，在 New Yorker 那篇关于书店的文章里。"
      </p>

      <h2 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.8, lineHeight: 1, margin: 0, color: '#fff' }}>meticulous</h2>
      <div className="mono" style={{ fontSize: 11.5, color: 'rgba(255,255,255,.5)', marginTop: 4, marginBottom: 18 }}>adj. · /məˈtɪkjələs/</div>

      <p style={{ fontSize: 14, color: '#E8E6E0', lineHeight: 1.5, margin: '0 0 14px' }}>一丝不苟的；极其注意细节</p>

      <div style={{ background: 'rgba(255,255,255,.04)', border: '1px solid rgba(255,255,255,.08)', borderRadius: 12, padding: 12, fontSize: 12, color: 'rgba(255,255,255,.7)', lineHeight: 1.55 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, color: '#9CC0CF', fontSize: 10.5, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 6 }}>
          <Icon name="target" size={11}/>对比记忆
        </div>
        <div><strong style={{ color: '#fff' }}>meticulous</strong> · 主动追求细节 · 褒义</div>
        <div style={{ marginTop: 4 }}><span style={{ color: 'rgba(255,255,255,.45)' }}>pedantic</span> · 过分纠结细节 · 贬义</div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 6, marginTop: 16 }}>
        {['忘','难','记得','简单'].map((l, i) => (
          <button key={l} style={{
            padding: '10px 0', borderRadius: 10, fontSize: 12, fontWeight: 500,
            background: i === 2 ? '#9CC0CF' : 'rgba(255,255,255,.06)',
            color: i === 2 ? '#1B1E22' : '#E8E6E0',
            border: '1px solid rgba(255,255,255,.08)',
          }}>{l}</button>
        ))}
      </div>
    </div>
  );
}

Object.assign(window, { VariantsLab });
