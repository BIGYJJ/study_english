// Live spring animation demos — click word, SRS flip, submit essay
const { useState: useStateA, useEffect: useEffectA, useRef: useRefA } = React;

function Animations() {
  return (
    <div className="lumen" style={{ width: '100%', height: '100%', overflow: 'auto', background: '#FAF9F5' }}>
      <div style={{ maxWidth: 1180, margin: '0 auto', padding: '24px 28px 60px' }}>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 500, letterSpacing: -0.4, margin: '0 0 6px' }}>
          实时弹簧动效 · 点 <em style={{ color: 'var(--coral)', fontStyle: 'normal' }}>每个卡片右上角</em> 触发
        </h1>
        <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 22px' }}>
          所有过渡使用 Apple 风弹簧 ease <span className="mono" style={{ background: 'var(--paper-2)', padding: '1px 5px', borderRadius: 3, fontSize: 11 }}>cubic-bezier(.32,.72,0,1)</span> · 250 – 600ms · 配合 transform / opacity / blur
        </p>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          <AnimCell title="A · 点词查询" sub="文章里点单词 → 浮窗从词位置弹起，文字模糊 → 清晰"><WordPopDemo /></AnimCell>
          <AnimCell title="B · SRS 翻牌" sub="按空格翻转 180° 显示释义；按「记得」卡片飞出"><FlipDemo /></AnimCell>
          <AnimCell title="C · 作文提交" sub="按钮「压扁」 → 评分环弹入 → 反馈卡逐张堆叠"><SubmitDemo /></AnimCell>
        </div>
      </div>
    </div>
  );
}

function AnimCell({ title, sub, children }) {
  return (
    <div>
      <div style={{ marginBottom: 8, padding: '0 4px' }}>
        <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--coral)', letterSpacing: 1, textTransform: 'uppercase' }}>{title}</div>
        <div style={{ fontSize: 11.5, color: 'var(--ink-4)', marginTop: 2 }}>{sub}</div>
      </div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16, height: 460, position: 'relative', overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

// --- Demo A: word popover springs from clicked word
function WordPopDemo() {
  const [pop, setPop] = useStateA(false);
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <DemoBar onPlay={() => setPop(p => !p)} on={pop} />
      <div style={{ flex: 1, padding: '24px 22px', position: 'relative', overflow: 'hidden' }}>
        <p className="serif" style={{ fontSize: 16, lineHeight: 1.75, color: pop ? 'rgba(27,26,23,.4)' : 'var(--ink)', filter: pop ? 'blur(1px)' : 'none', transition: 'filter .35s var(--ease-spring), color .35s' }}>
          The new shops have learned to make the room itself the product, and on
          that score, no online seller can <span
            onClick={() => setPop(p => !p)}
            style={{
              background: pop ? 'var(--coral)' : 'var(--coral-tint)',
              color: pop ? '#fff' : 'var(--ink)',
              padding: '2px 5px', borderRadius: 5, cursor: 'pointer', display: 'inline-block',
              transform: pop ? 'scale(1.05)' : 'scale(1)',
              transition: 'all .25s var(--ease-spring)',
              filter: 'none',
              boxShadow: pop ? '0 6px 18px -4px rgba(201,100,66,.45)' : 'none',
            }}>compete</span> — the bookshops winning back readers are not the cavernous flagships of the 1990s.
        </p>

        {/* Popover */}
        <div style={{
          position: 'absolute', left: 130, top: pop ? 110 : 80, width: 260,
          background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12,
          boxShadow: 'var(--shadow-lg)', padding: 14, transformOrigin: 'top left',
          opacity: pop ? 1 : 0,
          transform: pop ? 'translateY(0) scale(1)' : 'translateY(-8px) scale(.9)',
          transition: 'opacity .25s var(--ease-spring), transform .35s var(--ease-spring), top .35s var(--ease-spring)',
          pointerEvents: pop ? 'auto' : 'none',
        }}>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
            <span className="serif" style={{ fontSize: 18, fontWeight: 500 }}>compete</span>
            <span className="mono" style={{ fontSize: 10, color: 'var(--ink-4)' }}>/kəmˈpiːt/</span>
            <span style={{ fontSize: 10, color: 'var(--ink-4)', fontStyle: 'italic' }}>v.</span>
          </div>
          <p style={{ fontSize: 12, color: 'var(--ink-2)', margin: '6px 0 8px', lineHeight: 1.5 }}>竞争；比得过</p>
          <div style={{ display: 'flex', gap: 6 }}>
            <button className="btn primary sm" style={{ flex: 1 }}><Icon name="plus" size={10}/>加入生词本</button>
          </div>
        </div>

        <DemoCaption text={pop ? '弹起：opacity 0→1 · scale .9→1 · 280ms 弹簧' : '点 compete 触发'} />
      </div>
    </div>
  );
}

// --- Demo B: card flip + swipe out
function FlipDemo() {
  const [face, setFace] = useStateA('front'); // front | back
  const [outDir, setOutDir] = useStateA(null);
  const trigger = () => {
    if (face === 'front') return setFace('back');
    setOutDir('right');
    setTimeout(() => { setOutDir(null); setFace('front'); }, 600);
  };
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <DemoBar onPlay={trigger} on={face === 'back'} />
      <div style={{ flex: 1, padding: 22, position: 'relative', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', perspective: 1200 }}>
        <div style={{
          width: 260, height: 280, position: 'relative', transformStyle: 'preserve-3d',
          transform: `${outDir === 'right' ? 'translateX(420px) rotate(18deg) ' : ''}rotateY(${face === 'back' ? 180 : 0}deg)`,
          opacity: outDir ? 0 : 1,
          transition: 'transform .55s var(--ease-spring), opacity .45s var(--ease-spring)',
        }}>
          {/* Front */}
          <div style={{
            position: 'absolute', inset: 0, backfaceVisibility: 'hidden',
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16,
            boxShadow: 'var(--shadow-md)', padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', textAlign: 'center',
          }}>
            <span style={{ fontSize: 10.5, color: 'var(--coral)', letterSpacing: 1.5, textTransform: 'uppercase', fontWeight: 600, marginBottom: 12 }}>第 3 次复习</span>
            <h2 className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.6, margin: 0 }}>meticulous</h2>
            <div className="mono" style={{ fontSize: 11, color: 'var(--ink-4)', marginTop: 6 }}>adj. · /məˈtɪkjələs/</div>
            <p style={{ fontSize: 11, color: 'var(--ink-3)', marginTop: 20 }}>↦ 按 Space 显示释义</p>
          </div>
          {/* Back */}
          <div style={{
            position: 'absolute', inset: 0, backfaceVisibility: 'hidden', transform: 'rotateY(180deg)',
            background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 16,
            boxShadow: 'var(--shadow-md)', padding: 22, display: 'flex', flexDirection: 'column', justifyContent: 'center',
          }}>
            <h3 className="serif" style={{ fontSize: 22, fontWeight: 500, margin: 0 }}>meticulous</h3>
            <p style={{ fontSize: 13, color: 'var(--ink)', margin: '8px 0 12px', lineHeight: 1.5 }}>一丝不苟的；极其注意细节的</p>
            <p className="serif" style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ink-3)', lineHeight: 1.5, paddingTop: 8, borderTop: '1px dashed var(--border)', margin: 0 }}>
              "a meticulous researcher"
            </p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 4, marginTop: 14 }}>
              {['忘','难','记得','简单'].map((l, i) => (
                <button key={l} onClick={trigger} style={{
                  padding: 8, borderRadius: 8, fontSize: 11, fontWeight: 500,
                  background: i === 2 ? 'var(--coral)' : 'var(--paper-2)',
                  color: i === 2 ? '#fff' : 'var(--ink-2)',
                }}>{l}</button>
              ))}
            </div>
          </div>
        </div>
        <DemoCaption text={face === 'front' ? '正面 · 翻转 180°' : outDir ? '飞出 · 下一张入位' : '背面 · 按「记得」飞出'} />
      </div>
    </div>
  );
}

// --- Demo C: submit essay — button squish, score ring + staggered cards
function SubmitDemo() {
  const [stage, setStage] = useStateA(0); // 0 idle, 1 submitting, 2 done
  const reset = () => setStage(0);
  const submit = () => {
    setStage(1);
    setTimeout(() => setStage(2), 600);
  };
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <DemoBar onPlay={() => stage === 0 ? submit() : reset()} on={stage > 0} />
      <div style={{ flex: 1, padding: 22, position: 'relative', overflow: 'hidden' }}>
        {/* Mock editor */}
        <div style={{
          background: 'var(--paper-2)', borderRadius: 12, padding: 14, marginBottom: 14,
          opacity: stage === 2 ? .4 : 1, transition: 'opacity .35s var(--ease-spring)',
        }}>
          <div className="serif" style={{ fontSize: 13, color: 'var(--ink-2)', lineHeight: 1.6 }}>
            In an era flooded with short videos, the practice of slow reading can feel almost antique…
          </div>
        </div>
        <button onClick={submit} disabled={stage !== 0} style={{
          height: 38, padding: '0 18px', borderRadius: 10, background: 'var(--coral)',
          color: '#fff', fontSize: 13, fontWeight: 500,
          transform: stage === 1 ? 'scale(.94)' : 'scale(1)',
          opacity: stage === 2 ? .5 : 1,
          transition: 'transform .25s var(--ease-spring), opacity .3s',
          display: 'inline-flex', alignItems: 'center', gap: 6,
        }}>
          {stage === 1 ? '正在批改…' : stage === 2 ? '已批改' : '提交批改'}
          {stage !== 1 && <Icon name="arrowRight" size={11}/>}
        </button>

        {/* Score ring + cards (post-submit) */}
        <div style={{
          position: 'absolute', top: 22, right: 22, width: 60, height: 60,
          opacity: stage === 2 ? 1 : 0,
          transform: stage === 2 ? 'scale(1)' : 'scale(.3) rotate(-30deg)',
          transition: 'opacity .35s var(--ease-spring), transform .55s var(--ease-spring)',
        }}>
          <svg width="60" height="60" viewBox="0 0 60 60">
            <circle cx="30" cy="30" r="24" stroke="var(--paper-3)" strokeWidth="5" fill="none"/>
            <circle cx="30" cy="30" r="24" stroke="var(--coral)" strokeWidth="5" fill="none"
              strokeDasharray={2 * Math.PI * 24} strokeDashoffset={2 * Math.PI * 24 * 0.26}
              strokeLinecap="round" transform="rotate(-90 30 30)"
              style={{ transition: 'stroke-dashoffset 1.2s var(--ease-spring) .2s' }}/>
          </svg>
          <div className="serif" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 17, fontWeight: 500 }}>7.0</div>
        </div>

        {/* Feedback cards stack */}
        <div style={{ position: 'absolute', left: 22, right: 22, bottom: 22, display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[
            { tone: 'rose',  badge: '语法', txt: 'ideas settles → settle' },
            { tone: 'amber', badge: '用词', txt: 'antique → archaic' },
            { tone: 'sage',  badge: '亮点', txt: '"a way that scrolling does not" — 地道' },
          ].map((c, i) => (
            <div key={i} style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 10,
              borderLeft: `3px solid var(--${c.tone})`, padding: '8px 12px', fontSize: 11.5,
              display: 'flex', alignItems: 'center', gap: 8,
              opacity: stage === 2 ? 1 : 0,
              transform: stage === 2 ? 'translateY(0)' : 'translateY(20px)',
              transition: `opacity .35s var(--ease-spring) ${0.25 + i * 0.12}s, transform .45s var(--ease-spring) ${0.25 + i * 0.12}s`,
            }}>
              <span style={{ fontSize: 9.5, color: `var(--${c.tone})`, fontWeight: 700, letterSpacing: 1, textTransform: 'uppercase' }}>{c.badge}</span>
              <span style={{ color: 'var(--ink-2)' }}>{c.txt}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function DemoBar({ onPlay, on }) {
  return (
    <div style={{ display: 'flex', alignItems: 'center', padding: '10px 14px', borderBottom: '1px solid var(--border)', gap: 8 }}>
      <span style={{ width: 9, height: 9, borderRadius: '50%', background: on ? 'var(--coral)' : 'var(--ink-5)', transition: 'background .3s' }}/>
      <span style={{ fontSize: 11, color: 'var(--ink-3)' }}>{on ? '触发中' : '就绪'}</span>
      <button onClick={onPlay} style={{ marginLeft: 'auto', width: 28, height: 28, borderRadius: 8, background: 'var(--paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)' }}>
        <Icon name="refresh" size={13}/>
      </button>
    </div>
  );
}
function DemoCaption({ text }) {
  return (
    <div style={{ position: 'absolute', bottom: 12, left: 0, right: 0, textAlign: 'center', fontSize: 10.5, color: 'var(--ink-4)', letterSpacing: .5 }}>
      {text}
    </div>
  );
}

Object.assign(window, { Animations });
