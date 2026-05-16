// Speaking — AI voice chat with roleplay
function Speaking() {
  return (
    <AppShell active="speaking" topbar={
      <TopBar breadcrumbs={['口语','角色扮演','Café in Lisbon']} right={
        <>
          <Pill tone="sage" size="sm"><span style={{ width: 6, height: 6, borderRadius: '50%', background: 'var(--sage)' }}/>正在录音</Pill>
          <button className="btn ghost sm"><Icon name="cross" size={13}/>结束会话</button>
        </>
      }/>
    } scroll={false}>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Left rail — scenario */}
        <aside style={{ width: 280, flex: '0 0 auto', borderRight: '1px solid var(--border)', background: 'var(--paper-2)', padding: '22px 20px', overflow: 'auto' }}>
          <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 8 }}>场景</div>
          <h3 className="serif" style={{ fontSize: 20, fontWeight: 500, letterSpacing: -0.2, margin: '0 0 6px' }}>Café in Lisbon</h3>
          <p style={{ fontSize: 12.5, color: 'var(--ink-3)', lineHeight: 1.55, margin: 0 }}>
            你是一名独自旅行者，点一杯特别的咖啡并和店主闲聊。目标：练习<strong>礼貌请求</strong>与<strong>主动延展话题</strong>。
          </p>

          <div style={{ marginTop: 22, padding: 14, background: 'var(--surface)', borderRadius: 12, border: '1px solid var(--border)' }}>
            <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>AI 角色</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <Avatar name="N" size={36} bg="var(--sage-soft)" color="var(--sage)" />
              <div>
                <div style={{ fontSize: 13, fontWeight: 500 }}>Nuno</div>
                <div style={{ fontSize: 11, color: 'var(--ink-4)' }}>店主 · 葡萄牙口音英语</div>
              </div>
            </div>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: '1px dashed var(--border)', fontSize: 11.5, color: 'var(--ink-3)', lineHeight: 1.55 }}>
              <strong>难度</strong> · B2 · <em>友好热情，偶尔加葡语词</em>
            </div>
          </div>

          <div style={{ marginTop: 22 }}>
            <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>目标句型</div>
            <ul style={{ margin: 0, padding: 0, listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { t: 'Could you recommend…',    on: true },
                { t: "I'd love to try something local.", on: true },
                { t: "It's my first time in…",  on: false },
                { t: 'What would you suggest if…', on: false },
              ].map((g, i) => (
                <li key={i} style={{ display: 'flex', alignItems: 'center', gap: 8, fontSize: 12.5, color: g.on ? 'var(--ink-2)' : 'var(--ink-4)' }}>
                  <span style={{ width: 14, height: 14, borderRadius: 4, background: g.on ? 'var(--sage)' : 'var(--paper-3)', color: '#fff', display: 'inline-flex', alignItems: 'center', justifyContent: 'center', flex: '0 0 auto' }}>
                    {g.on && <Icon name="check" size={9} stroke={3}/>}
                  </span>
                  <span className="serif" style={{ fontStyle: 'italic' }}>"{g.t}"</span>
                </li>
              ))}
            </ul>
          </div>

          <div style={{ marginTop: 22, fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>本次评分</div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            {[
              { l: '发音', v: 87, c: 'var(--coral)' },
              { l: '流利度', v: 78, c: 'var(--amber)' },
              { l: '用词', v: 92, c: 'var(--sage)' },
              { l: '完整度', v: 65, c: 'var(--sky)' },
            ].map(s => (
              <div key={s.l}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11.5, marginBottom: 3 }}>
                  <span style={{ color: 'var(--ink-3)' }}>{s.l}</span>
                  <span className="mono" style={{ color: 'var(--ink-2)', fontWeight: 500 }}>{s.v}</span>
                </div>
                <Bar value={s.v} color={s.c} />
              </div>
            ))}
          </div>
        </aside>

        {/* Center — chat */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column' }}>
          <div style={{ flex: 1, overflow: 'auto', padding: '36px 56px 40px' }}>
            <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', flexDirection: 'column', gap: 22 }}>
              {/* Scene intro */}
              <div style={{ textAlign: 'center', fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 2, textTransform: 'uppercase' }}>
                — 14:02 · 场景开始 —
              </div>

              {/* AI bubble */}
              <Bubble who="ai" name="Nuno" tx="Boa tarde! Welcome in. First time at Pingo? You look like you have just arrived from very far away." note="店主笑着递上菜单"/>
              <Bubble who="user" tx="Yes, hi! I just landed today. Could you recommend something local? I'd love to try a real Portuguese coffee."
                feedback={{ ok: ['礼貌请求','目标词触发'], fix: { from: 'real Portuguese coffee', to: 'a proper Portuguese coffee', why: '更地道的搭配' } }} />
              <Bubble who="ai" name="Nuno" tx="Ah, then you must have a galão — that is the gentle one — or a bica if you are feeling brave. Which mood are we in today?" />

              {/* In-flight user — being transcribed */}
              <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                <div style={{
                  maxWidth: 460, padding: '14px 18px', borderRadius: 18, borderBottomRightRadius: 4,
                  background: 'var(--coral)', color: '#fff', position: 'relative',
                }}>
                  <div style={{ fontSize: 10.5, opacity: .85, letterSpacing: 1, textTransform: 'uppercase', marginBottom: 4, display: 'flex', alignItems: 'center', gap: 6 }}>
                    <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#fff', animation: 'pulse 1.2s infinite' }} />
                    转写中…
                  </div>
                  <p className="serif" style={{ fontSize: 15.5, fontStyle: 'italic', margin: 0, lineHeight: 1.5 }}>
                    "Brave, definitely. I'll have the bica — and maybe a pastel de nata if you have any left…"
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Mic dock */}
          <div style={{ borderTop: '1px solid var(--border)', background: 'rgba(250,249,245,.85)', backdropFilter: 'blur(12px)', padding: '18px 36px' }}>
            <div style={{ maxWidth: 640, margin: '0 auto', display: 'flex', alignItems: 'center', gap: 14 }}>
              {/* Waveform live */}
              <div style={{ flex: 1, height: 44, display: 'flex', alignItems: 'center', gap: 3, padding: '0 14px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14 }}>
                {Array.from({length: 64}).map((_, i) => (
                  <div key={i} style={{
                    flex: 1, borderRadius: 2,
                    height: `${20 + 70 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.4 + 1))}%`,
                    background: 'var(--coral)',
                    opacity: .35 + 0.5 * Math.abs(Math.sin(i * 0.5)),
                  }}/>
                ))}
              </div>
              {/* Mic main */}
              <button style={{
                width: 56, height: 56, borderRadius: '50%', background: 'var(--coral)', color: '#fff',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 8px 22px -6px rgba(201,100,66,.55), 0 0 0 4px var(--coral-tint)',
                transition: 'transform .2s var(--ease-spring)',
              }}>
                <Icon name="mic" size={24} />
              </button>
              <button className="btn outline" style={{ height: 44 }}><Icon name="refresh" size={13}/>重说</button>
              <button className="btn ghost" style={{ height: 44 }}><Icon name="bookOpen" size={13}/>查看脚本</button>
            </div>
            <div style={{ maxWidth: 640, margin: '8px auto 0', textAlign: 'center', fontSize: 11.5, color: 'var(--ink-4)' }}>
              <kbd style={kbdStyle}>Space</kbd> 录音 · <kbd style={kbdStyle}>R</kbd> 重说 · <kbd style={kbdStyle}>Esc</kbd> 结束
            </div>
          </div>
        </div>
      </div>
      <style>{`@keyframes pulse { 50% { opacity: .3; } }`}</style>
    </AppShell>
  );
}

function Bubble({ who, tx, name, note, feedback }) {
  if (who === 'ai') {
    return (
      <div style={{ display: 'flex', gap: 12 }}>
        <Avatar name={name || 'N'} size={32} bg="var(--sage-soft)" color="var(--sage)" />
        <div style={{ maxWidth: 460 }}>
          <div style={{ fontSize: 11, color: 'var(--ink-4)', fontWeight: 500, marginBottom: 4 }}>{name}</div>
          <div style={{ padding: '14px 18px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 18, borderTopLeftRadius: 4 }}>
            <p className="serif" style={{ fontSize: 15.5, color: 'var(--ink)', margin: 0, lineHeight: 1.55 }}>{tx}</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8 }}>
              <button style={{ color: 'var(--ink-3)' }}><Icon name="volume" size={14}/></button>
              <button style={{ color: 'var(--ink-3)' }}><Icon name="bookOpen" size={14}/></button>
              <button style={{ color: 'var(--ink-3)' }}><Icon name="refresh" size={13}/></button>
              <span style={{ marginLeft: 'auto', fontSize: 10.5, color: 'var(--ink-4)' }} className="mono">EN-PT · 0.95x</span>
            </div>
          </div>
          {note && <div style={{ fontSize: 11.5, color: 'var(--ink-4)', marginTop: 6, fontStyle: 'italic' }} className="serif">— {note}</div>}
        </div>
      </div>
    );
  }
  return (
    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
      <div style={{ maxWidth: 460 }}>
        <div style={{ padding: '14px 18px', background: 'var(--coral)', color: '#fff', borderRadius: 18, borderBottomRightRadius: 4 }}>
          <p className="serif" style={{ fontSize: 15.5, margin: 0, lineHeight: 1.55 }}>{tx}</p>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginTop: 8, color: 'rgba(255,255,255,.85)' }}>
            <Icon name="volume" size={14}/>
            <span style={{ fontSize: 10.5, fontFamily: 'var(--font-mono)' }}>00:08</span>
            <span style={{ marginLeft: 'auto', fontSize: 10.5 }} className="mono">流利度 92</span>
          </div>
        </div>
        {feedback && (
          <div style={{ marginTop: 8, padding: '10px 12px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, fontSize: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 6 }}>
              <LumenMark size={13}/>
              <span style={{ fontSize: 11, color: 'var(--coral)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600 }}>反馈</span>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 4, marginBottom: 6 }}>
              {feedback.ok.map(o => (
                <div key={o} style={{ display: 'flex', alignItems: 'center', gap: 6, color: 'var(--sage)' }}>
                  <Icon name="check" size={11} stroke={2.5}/>
                  <span style={{ color: 'var(--ink-2)' }}>{o}</span>
                </div>
              ))}
            </div>
            <div style={{ paddingTop: 6, borderTop: '1px dashed var(--border)', color: 'var(--ink-2)' }}>
              <span style={{ textDecoration: 'line-through', color: 'var(--ink-4)' }}>{feedback.fix.from}</span>
              {' → '}
              <span style={{ color: 'var(--coral)', fontWeight: 500 }}>{feedback.fix.to}</span>
              <div style={{ color: 'var(--ink-4)', marginTop: 3, fontSize: 11.5 }}>{feedback.fix.why}</div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

Object.assign(window, { Speaking });
