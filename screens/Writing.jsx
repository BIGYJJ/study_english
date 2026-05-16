// Writing — editor with AI feedback sidebar
function Writing() {
  return (
    <AppShell active="writing" topbar={
      <TopBar breadcrumbs={['写作','作文练习','The case for slow reading']} right={
        <>
          <span style={{ fontSize: 11.5, color: 'var(--ink-4)' }}>自动保存于 16:24</span>
          <button className="btn ghost sm"><Icon name="bookmark" size={13}/>归档</button>
          <button className="btn primary sm"><Icon name="sparkle" size={11}/>提交批改</button>
        </>
      }/>
    } scroll={false}>
      <div style={{ display: 'flex', height: '100%' }}>
        {/* Editor */}
        <div style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', overflow: 'auto' }}>
          {/* Brief */}
          <div style={{ padding: '24px 56px 0' }}>
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <Card padding={16} style={{ background: 'var(--paper-2)', border: 'none' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
                  <Pill tone="coral" size="xs">IELTS Task 2</Pill>
                  <Pill tone="neutral" size="xs">议论文</Pill>
                  <Pill tone="neutral" size="xs">建议 250 词</Pill>
                </div>
                <p style={{ fontSize: 13, color: 'var(--ink-2)', margin: 0, lineHeight: 1.55 }}>
                  <strong>题目：</strong> Some people argue that slow reading is becoming a lost art in the age of short-form media. To what extent do you agree or disagree? Support your answer with reasons and examples.
                </p>
              </Card>
            </div>
          </div>

          {/* Title */}
          <div style={{ padding: '28px 56px 0' }}>
            <div style={{ maxWidth: 640, margin: '0 auto' }}>
              <h1 className="serif" style={{ fontSize: 36, fontWeight: 500, letterSpacing: -0.8, margin: '0 0 8px', lineHeight: 1.1 }}>
                The case for slow reading
              </h1>
              <div style={{ fontSize: 12.5, color: 'var(--ink-4)' }}>by 林深 · draft 3 · 247 词 · ~ 4 分钟读完</div>
            </div>
          </div>

          {/* Body */}
          <div style={{ flex: 1, padding: '28px 56px 80px' }}>
            <div className="serif" style={{ maxWidth: 640, margin: '0 auto', fontSize: 17.5, lineHeight: 1.85, color: 'var(--ink)' }}>
              <p>In an era flooded with short videos and bite-sized articles, the practice of <span style={annotated('coral')}>slow reading</span> can feel almost <span style={annotated('amber')}>antique</span>. I would argue, however, that it is precisely this slowness that gives reading its lasting value, and that we lose something important when we abandon it.</p>

              <p>One reason slow reading matters is that it lets ideas <span style={mistakeRed}>settles</span> in a way that scrolling does not. When we read a long essay carefully, we have time to notice phrasing, to disagree internally, and to connect what we read with our own lives. This kind of reflection cannot happen in fifteen seconds of swiping.</p>

              <p>A second reason is the role that books play in <span style={annotated('coral')}>shaping</span> empathy. Studies have shown that readers of literary fiction perform better on tests of social <span style={mistakeRed}>cognation</span> than people who only consume short-form content. <span style={{ background: 'var(--sky-soft)', padding: '2px 4px', borderRadius: 3 }}>Considering this, the long, quiet relationship a reader builds with a novel is something a TikTok clip cannot replace.</span></p>

              <p style={{ color: 'var(--ink-3)' }}><span style={{ color: 'var(--ink-4)', fontStyle: 'italic' }}>[草稿继续…]</span></p>
            </div>
          </div>
        </div>

        {/* Feedback rail */}
        <aside style={{ width: 360, flex: '0 0 auto', borderLeft: '1px solid var(--border)', background: 'var(--paper-2)', display: 'flex', flexDirection: 'column' }}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <LumenMark size={16}/>
              <span style={{ fontSize: 13, fontWeight: 500 }}>AI 批改</span>
              <Pill tone="sage" size="xs">实时</Pill>
              <button className="btn ghost sm" style={{ marginLeft: 'auto', padding: 0, width: 24, height: 24 }}><Icon name="settings" size={13}/></button>
            </div>
            {/* Score */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 14, marginTop: 12 }}>
              <div style={{ position: 'relative', width: 64, height: 64 }}>
                <svg width="64" height="64" viewBox="0 0 64 64">
                  <circle cx="32" cy="32" r="26" stroke="var(--paper-3)" strokeWidth="6" fill="none"/>
                  <circle cx="32" cy="32" r="26" stroke="var(--coral)" strokeWidth="6" fill="none"
                    strokeDasharray={`${2 * Math.PI * 26}`} strokeDashoffset={`${2 * Math.PI * 26 * (1 - 0.74)}`}
                    strokeLinecap="round" transform="rotate(-90 32 32)" />
                </svg>
                <div className="serif" style={{ position: 'absolute', inset: 0, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 18, fontWeight: 500 }}>7.0</div>
              </div>
              <div style={{ flex: 1 }}>
                {[
                  { l: '任务完成度', v: 75, c: 'var(--coral)' },
                  { l: '连贯衔接',   v: 80, c: 'var(--sage)' },
                  { l: '词汇',       v: 72, c: 'var(--amber)' },
                  { l: '语法',       v: 68, c: 'var(--sky)' },
                ].map(s => (
                  <div key={s.l} style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--ink-3)', width: 56 }}>{s.l}</span>
                    <Bar value={s.v} color={s.c} style={{ flex: 1 }} height={3} />
                    <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-3)', width: 18, textAlign: 'right' }}>{s.v / 10}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Tabs */}
          <div style={{ display: 'flex', gap: 2, padding: '12px 14px 0' }}>
            {['全部 (12)','语法 (3)','用词 (5)','结构 (4)'].map((t, i) => (
              <span key={i} style={{ padding: '5px 10px', borderRadius: 7, fontSize: 11.5, background: i === 0 ? 'var(--surface)' : 'transparent', color: i === 0 ? 'var(--ink)' : 'var(--ink-3)', fontWeight: i === 0 ? 500 : 400, boxShadow: i === 0 ? 'var(--shadow-sm)' : 'none', cursor: 'pointer' }}>{t}</span>
            ))}
          </div>

          {/* Cards */}
          <div style={{ flex: 1, overflow: 'auto', padding: '14px', display: 'flex', flexDirection: 'column', gap: 10 }}>
            <FeedbackCard tone="rose" badge="语法" line="主谓一致 · §2">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
                <span style={{ textDecoration: 'line-through', color: 'var(--ink-4)' }}>ideas settles</span>{' '}
                <Icon name="arrowRight" size={11} style={{ verticalAlign: -1 }}/>{' '}
                <span style={{ color: 'var(--sage)', fontWeight: 500 }}>ideas settle</span>
              </p>
              <p style={{ margin: '6px 0 0', fontSize: 11.5, color: 'var(--ink-3)', lineHeight: 1.5 }}>"ideas" 复数，需要复数动词。</p>
            </FeedbackCard>

            <FeedbackCard tone="rose" badge="拼写" line="§3">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
                <span style={{ textDecoration: 'line-through', color: 'var(--ink-4)' }}>cognation</span>{' '}
                <Icon name="arrowRight" size={11} style={{ verticalAlign: -1 }}/>{' '}
                <span style={{ color: 'var(--sage)', fontWeight: 500 }}>cognition</span>
              </p>
            </FeedbackCard>

            <FeedbackCard tone="amber" badge="用词" line="§1">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
                <em>antique</em> 偏物品；这里更适合 <strong style={{ color: 'var(--coral)' }}>archaic</strong> 或 <strong style={{ color: 'var(--coral)' }}>quaint</strong>。
              </p>
            </FeedbackCard>

            <FeedbackCard tone="sky" badge="结构" line="§3">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
                高亮句子作为段落小结很好——但可以提前一句，做"主张 + 数据 + 小结"的三段式更清晰。
              </p>
              <button className="btn outline sm" style={{ marginTop: 8 }}><Icon name="sparkle" size={10}/>查看重写版</button>
            </FeedbackCard>

            <FeedbackCard tone="sage" badge="亮点" line="§2">
              <p style={{ margin: 0, fontSize: 13, color: 'var(--ink-2)' }}>
                "<em className="serif">a way that scrolling does not</em>" — 含蓄对照，地道。
              </p>
            </FeedbackCard>
          </div>

          {/* AI rewrite button */}
          <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
            <button className="btn outline" style={{ width: '100%' }}><Icon name="sparkle" size={12}/>让 AI 重写本段</button>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function FeedbackCard({ tone, badge, line, children }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: 12,
      borderLeft: `3px solid var(--${tone})`,
    }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
        <span style={{ fontSize: 10.5, color: `var(--${tone})`, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>{badge}</span>
        <span style={{ fontSize: 10.5, color: 'var(--ink-4)' }}>{line}</span>
        <button style={{ marginLeft: 'auto', color: 'var(--ink-4)' }}><Icon name="cross" size={11}/></button>
      </div>
      {children}
    </div>
  );
}

const annotated = (color) => ({
  borderBottom: `2px solid var(--${color}-soft)`,
  paddingBottom: 1,
});
const mistakeRed = {
  textDecoration: 'underline wavy var(--rose)',
  textUnderlineOffset: 4,
  textDecorationThickness: 1.5,
};

Object.assign(window, { Writing });
