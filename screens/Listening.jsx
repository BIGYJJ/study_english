// Listening — dictation player with waveform + transcript
function Listening() {
  // Pseudo waveform data
  const bars = Array.from({ length: 90 }, (_, i) => {
    const t = i / 90;
    return 0.15 + 0.85 * Math.abs(Math.sin(t * 9 + 1.3) * Math.cos(t * 4));
  });
  const playedTo = 0.42;
  return (
    <AppShell active="listening" topbar={
      <TopBar breadcrumbs={['听力','BBC · 6 Minute English','S2024 · Ep 14']} right={
        <>
          <Pill tone="sage" size="sm">听写模式</Pill>
          <button className="btn ghost sm"><Icon name="settings" size={13}/></button>
        </>
      }/>
    } scroll={false}>
      <div style={{ height: '100%', display: 'flex' }}>
        {/* Left — main player */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', padding: '24px 36px' }}>
          {/* Episode card */}
          <Card padding={0} style={{ overflow: 'hidden', marginBottom: 18 }}>
            <div style={{ display: 'flex', gap: 18, padding: 18 }}>
              <div style={{
                width: 100, height: 100, borderRadius: 12, flex: '0 0 auto',
                background: 'linear-gradient(135deg, #C96442 0%, #8C3F22 100%)',
                display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff',
                fontWeight: 700, fontSize: 12, letterSpacing: 1.5,
              }}>BBC</div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                  <Pill tone="coral" size="xs">B1 · 6 min</Pill>
                  <Pill tone="neutral" size="xs">英式</Pill>
                  <Pill tone="amber" size="xs">含 12 个目标词</Pill>
                </div>
                <h2 className="serif" style={{ fontSize: 24, fontWeight: 500, letterSpacing: -0.4, margin: 0, lineHeight: 1.2 }}>
                  Why we sleep — and what happens when we don't
                </h2>
                <div style={{ fontSize: 12, color: 'var(--ink-3)', marginTop: 6 }}>
                  BBC Learning English · Hosted by Neil & Beth · 2024-09-12
                </div>
              </div>
            </div>

            {/* Waveform */}
            <div style={{ padding: '8px 18px 16px', position: 'relative' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 2, height: 60 }}>
                {bars.map((h, i) => (
                  <div key={i} style={{
                    flex: 1,
                    height: `${h * 100}%`,
                    background: i / bars.length < playedTo ? 'var(--coral)' : 'var(--ink-5)',
                    borderRadius: 1,
                    opacity: i / bars.length < playedTo ? 1 : .55,
                  }} />
                ))}
                {/* playhead */}
                <div style={{
                  position: 'absolute', left: `calc(${playedTo * 100}% + 18px)`, top: 4, bottom: 12,
                  width: 2, background: 'var(--coral)', borderRadius: 2,
                }} />
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--ink-4)', fontFamily: 'var(--font-mono)', marginTop: 6 }}>
                <span>02:31</span>
                <span>06:00</span>
              </div>
            </div>

            {/* Controls */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 14, padding: '10px 18px 22px' }}>
              <button style={ctrlSecondary} title="-5s"><Icon name="rewind" size={14}/></button>
              <button style={ctrlSecondary}><Icon name="forward" size={14} style={{ transform: 'scaleX(-1)' }}/></button>
              <button style={ctrlPrimary}><Icon name="play" size={20}/></button>
              <button style={ctrlSecondary}><Icon name="forward" size={14}/></button>
              <button style={ctrlSecondary} title="+5s"><Icon name="rewind" size={14} style={{ transform: 'scaleX(-1)' }}/></button>
              <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 6px' }} />
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {['0.75x','1.0x','1.25x','1.5x'].map((s, i) => (
                  <button key={s} style={{
                    padding: '5px 10px', borderRadius: 7, fontSize: 11.5,
                    background: i === 1 ? 'var(--paper-2)' : 'transparent',
                    color: i === 1 ? 'var(--ink)' : 'var(--ink-3)',
                    fontWeight: i === 1 ? 500 : 400,
                  }}>{s}</button>
                ))}
              </div>
              <div style={{ width: 1, height: 22, background: 'var(--border)', margin: '0 6px' }} />
              <button style={ctrlSecondary} title="循环"><Icon name="refresh" size={14}/></button>
              <button style={ctrlSecondary} title="音量"><Icon name="volume" size={15}/></button>
            </div>
          </Card>

          {/* Dictation panel */}
          <Card style={{ flex: 1, minHeight: 0, display: 'flex', flexDirection: 'column' }} padding={0}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '14px 18px', borderBottom: '1px solid var(--border)' }}>
              <span style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>逐句听写</span>
              <Pill tone="neutral" size="xs">第 4 / 12 句</Pill>
              <div style={{ marginLeft: 'auto', display: 'flex', gap: 6 }}>
                <button className="btn ghost sm"><Icon name="rewind" size={12}/>重播本句</button>
                <button className="btn outline sm"><Icon name="check" size={12}/>检查</button>
              </div>
            </div>
            <div style={{ flex: 1, padding: 22, overflow: 'auto' }}>
              {/* Previous (locked) */}
              {[
                { idx: 1, t: 'Welcome to 6 Minute English, where we explore an interesting topic.' },
                { idx: 2, t: 'Today we\'re looking at sleep — why our brains absolutely need it.' },
                { idx: 3, t: 'Recent research has revealed some surprising findings.' },
              ].map(s => (
                <div key={s.idx} style={{ display: 'flex', gap: 12, marginBottom: 12, opacity: .6 }}>
                  <span className="mono" style={{ width: 22, fontSize: 10.5, color: 'var(--ink-4)', textAlign: 'right', paddingTop: 4 }}>{s.idx}</span>
                  <div className="serif" style={{ fontSize: 15.5, color: 'var(--ink-2)', lineHeight: 1.7 }}>{s.t}</div>
                  <Icon name="check" size={14} style={{ color: 'var(--sage)', marginTop: 4, flex: '0 0 auto' }}/>
                </div>
              ))}
              {/* Current — input */}
              <div style={{ display: 'flex', gap: 12, marginTop: 6, marginBottom: 10 }}>
                <span className="mono" style={{ width: 22, fontSize: 11, color: 'var(--coral)', textAlign: 'right', paddingTop: 4, fontWeight: 600 }}>4</span>
                <div style={{ flex: 1 }}>
                  <div style={{
                    background: 'var(--paper-2)', borderRadius: 12, padding: 16, border: '1px dashed var(--coral)',
                    minHeight: 78, fontSize: 16, lineHeight: 1.7, fontFamily: 'var(--font-display)',
                    color: 'var(--ink)',
                  }}>
                    Scientists have found that even one night without sleep can
                    <span style={{ color: 'var(--rose)', textDecoration: 'underline wavy', textUnderlineOffset: 4 }}> dramaticly</span>
                    <span style={{ color: 'var(--ink-4)' }}>{' '}_____ how the brain stores memories</span>
                    <span style={{ display: 'inline-block', width: 1.5, height: 18, background: 'var(--coral)', marginLeft: 2, verticalAlign: -2, animation: 'blink 1s infinite' }} />.
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, fontSize: 11.5, color: 'var(--ink-4)' }}>
                    <Icon name="bolt" size={11} style={{ color: 'var(--amber)' }} />
                    <span><span style={{ color: 'var(--rose)' }}>dramaticly</span> → <span style={{ color: 'var(--sage)' }}>dramatically</span> · 拼写</span>
                    <span style={{ marginLeft: 'auto' }}><kbd style={{ ...kbdStyle }}>Tab</kbd> 提示首字母 · <kbd style={{ ...kbdStyle }}>↵</kbd> 下一句</span>
                  </div>
                </div>
              </div>

              {/* Upcoming (hidden) */}
              {[5, 6, 7].map(idx => (
                <div key={idx} style={{ display: 'flex', gap: 12, marginBottom: 10, opacity: .35 }}>
                  <span className="mono" style={{ width: 22, fontSize: 10.5, color: 'var(--ink-4)', textAlign: 'right', paddingTop: 4 }}>{idx}</span>
                  <div style={{ flex: 1, height: 18, borderRadius: 5, background: 'var(--paper-3)' }} />
                </div>
              ))}
            </div>
          </Card>
        </div>

        {/* Right — sessions sidebar */}
        <aside style={{ width: 264, flex: '0 0 auto', borderLeft: '1px solid var(--border)', background: 'var(--paper-2)', padding: '20px 16px', overflow: 'auto' }}>
          <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>本次会话</div>
          {[
            { label: '准确率', v: '87%' },
            { label: '已听写', v: '3 / 12' },
            { label: '错词',   v: '2' },
          ].map(s => (
            <div key={s.label} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 0', borderBottom: '1px dashed var(--border)' }}>
              <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>{s.label}</span>
              <span className="serif" style={{ fontSize: 16, fontWeight: 500 }}>{s.v}</span>
            </div>
          ))}

          <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, margin: '20px 0 10px' }}>错词笔记</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
            {['dramatically · 1×', 'consolidate · 2×', 'sufficient · 1×'].map(t => (
              <div key={t} style={{ padding: '8px 10px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 9, fontSize: 12, display: 'flex', alignItems: 'center' }}>
                <span>{t}</span>
                <Icon name="plus" size={11} style={{ marginLeft: 'auto', color: 'var(--ink-4)' }} />
              </div>
            ))}
          </div>

          <div style={{ marginTop: 22, padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <LumenMark size={14}/>
              <span style={{ fontSize: 11.5, color: 'var(--coral)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>跟读练习</span>
            </div>
            <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 10px', lineHeight: 1.55 }}>
              已完成听写？切换到跟读模式，AI 会逐句打分你的发音与节奏。
            </p>
            <button className="btn primary sm" style={{ width: '100%' }}><Icon name="mic" size={11}/>开始跟读</button>
          </div>
        </aside>
      </div>
      <style>{`@keyframes blink { 50% { opacity: 0; } }`}</style>
    </AppShell>
  );
}
const ctrlSecondary = { width: 38, height: 38, borderRadius: 10, background: 'var(--paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)' };
const ctrlPrimary   = { width: 54, height: 54, borderRadius: '50%', background: 'var(--coral)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#fff', boxShadow: '0 6px 16px -4px rgba(201,100,66,.45)' };
const kbdStyle = { display: 'inline-block', padding: '0 5px', background: 'var(--surface)', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-2)', border: '1px solid var(--border)' };

Object.assign(window, { Listening });
