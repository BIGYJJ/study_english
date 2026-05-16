// EmptyStates gallery — per-page empty + loading + error variants
function EmptyStatesGallery() {
  const pages = [
    { id: 'home', label: '今日',     title: '欢迎使用 Lumen',           desc: '从设置每日目标开始 — 几秒钟，本地建库。', cta: ['设置学习目标','导入第一个词库'], icon: 'sparkle', tone: 'coral' },
    { id: 'vocab', label: '词汇',    title: '还没有词书',                desc: '导入 CSV/Anki 牌组，或让 AI 从你最近读过的内容生成。', cta: ['导入词库','AI 生成生词表'], icon: 'layers', tone: 'coral' },
    { id: 'reading', label: '阅读',  title: '文库为空',                  desc: '粘贴一篇文章，Lumen 会自动分级并圈出生词。', cta: ['粘贴文章','AI 推荐文章'], icon: 'book', tone: 'sage' },
    { id: 'listening', label: '听力', title: '还没有节目',                desc: '从今日推荐选一档 BBC、NPR 或 TED 开始。', cta: ['从推荐列表选择'], icon: 'ear', tone: 'sky' },
    { id: 'speaking', label: '口语', title: '选择一个场景开始',          desc: '咖啡店、酒店、面试、雅思 Part 2…共 24 个角色。', cta: ['浏览角色扮演场景'], icon: 'mic', tone: 'amber' },
    { id: 'writing', label: '写作',  title: '开始你的第一篇作文',        desc: 'IELTS / TOEFL / 自定义题目，或让 AI 即时出一道。', cta: ['选择题目','AI 出题'], icon: 'pen', tone: 'rose' },
    { id: 'mistakes', label: '错题本', title: '错题本为空，继续保持！',  desc: '阅读、听写、写作里的错点会自动归档到这里。', cta: ['查看学习记录'], icon: 'pulse', tone: 'sage' },
    { id: 'stats', label: '分析',    title: '数据还不够',                desc: '再学习 5 天，雷达图和趋势就会出现。',     cta: ['返回今日'], icon: 'target', tone: 'sky' },
  ];

  return (
    <div className="lumen" style={{ width: '100%', height: '100%', overflow: 'auto', background: '#FAF9F5' }}>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '24px 28px 60px' }}>
        <h1 className="serif" style={{ fontSize: 24, fontWeight: 500, letterSpacing: -0.4, margin: '0 0 6px' }}>每个页面的空状态</h1>
        <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 20px' }}>
          8 个主页面 × 专属文案 + 引导操作。 <span style={{ color: 'var(--coral)' }}>Skeleton / Empty / Error</span> 三种状态见底部一行。
        </p>

        {/* 8 empties grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 14, marginBottom: 36 }}>
          {pages.map(p => <EmptyCard key={p.id} p={p}/>)}
        </div>

        {/* States row */}
        <h2 className="serif" style={{ fontSize: 18, fontWeight: 500, letterSpacing: -0.2, margin: '0 0 12px' }}>三种状态 · 以"词汇"页为例</h2>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 14 }}>
          <StateBox label="加载中 · Skeleton" tone="neutral">
            <PageSk />
          </StateBox>
          <StateBox label="为空 · Empty" tone="coral">
            <EmptyInline p={pages[1]}/>
          </StateBox>
          <StateBox label="错误 · Error" tone="rose">
            <ErrorInline />
          </StateBox>
        </div>
      </div>
    </div>
  );
}

function EmptyCard({ p }) {
  return (
    <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, padding: 18, display: 'flex', flexDirection: 'column', minHeight: 220 }}>
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
        <span style={{ fontSize: 10.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>{p.label}</span>
        <span style={{ fontSize: 10.5, color: 'var(--ink-5)' }} className="mono">/{p.id === 'home' ? '' : p.id}</span>
      </div>
      <div style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', gap: 10 }}>
        <div style={{
          width: 48, height: 48, borderRadius: 12,
          background: `var(--${p.tone}-soft)`, color: `var(--${p.tone})`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
        }}>
          <Icon name={p.icon} size={22}/>
        </div>
        <div className="serif" style={{ fontSize: 15, fontWeight: 500, letterSpacing: -0.1, lineHeight: 1.3 }}>{p.title}</div>
        <p style={{ fontSize: 11.5, color: 'var(--ink-3)', margin: 0, lineHeight: 1.55, maxWidth: 220 }}>{p.desc}</p>
      </div>
      <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', justifyContent: 'center', marginTop: 12 }}>
        {p.cta.map((c, i) => (
          <button key={c} className={`btn ${i === 0 ? 'primary' : 'outline'} sm`} style={{ fontSize: 11.5 }}>
            {c}
          </button>
        ))}
      </div>
    </div>
  );
}

function StateBox({ label, tone, children }) {
  return (
    <div>
      <div style={{ marginBottom: 8, padding: '0 4px' }}>
        <span style={{ fontSize: 11, color: `var(--${tone})`, fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>{label}</span>
      </div>
      <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14, height: 320, overflow: 'hidden' }}>
        {children}
      </div>
    </div>
  );
}

function PageSk() {
  return (
    <div style={{ padding: 18 }}>
      <SkShimmer w="40%" h={18} style={{ marginBottom: 18 }}/>
      <SkShimmer w="100%" h={56} style={{ marginBottom: 14, borderRadius: 12 }}/>
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 8, marginBottom: 14 }}>
        <SkShimmer w="100%" h={70} style={{ borderRadius: 10 }}/>
        <SkShimmer w="100%" h={70} style={{ borderRadius: 10 }}/>
        <SkShimmer w="100%" h={70} style={{ borderRadius: 10 }}/>
      </div>
      <SkShimmer w="100%" h={36} style={{ marginBottom: 6, borderRadius: 8 }}/>
      <SkShimmer w="100%" h={36} style={{ marginBottom: 6, borderRadius: 8 }}/>
      <SkShimmer w="100%" h={36} style={{ borderRadius: 8 }}/>
      <style>{`@keyframes sh { 0% { background-position: -200% 0 } 100% { background-position: 200% 0 } }`}</style>
    </div>
  );
}
function SkShimmer({ w, h, style }) {
  return <div style={{
    width: w, height: h,
    background: 'linear-gradient(90deg, var(--paper-3) 0%, var(--paper-2) 50%, var(--paper-3) 100%)',
    backgroundSize: '200% 100%', animation: 'sh 1.6s var(--ease-soft) infinite',
    borderRadius: 4, ...style,
  }}/>;
}

function EmptyInline({ p }) {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
      <div style={{ width: 60, height: 60, borderRadius: 14, background: `var(--${p.tone}-soft)`, color: `var(--${p.tone})`, display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
        <Icon name={p.icon} size={26}/>
      </div>
      <div className="serif" style={{ fontSize: 18, fontWeight: 500, marginBottom: 6 }}>{p.title}</div>
      <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 14px', lineHeight: 1.55, maxWidth: 250 }}>{p.desc}</p>
      <div style={{ display: 'flex', gap: 6 }}>
        {p.cta.map((c, i) => <button key={c} className={`btn ${i === 0 ? 'primary' : 'outline'} sm`}>{c}</button>)}
      </div>
    </div>
  );
}

function ErrorInline() {
  return (
    <div style={{ height: '100%', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', textAlign: 'center', padding: 24 }}>
      <div style={{ width: 60, height: 60, borderRadius: '50%', background: 'var(--rose-soft)', color: 'var(--rose)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: 14 }}>
        <Icon name="cross" size={26} stroke={2.5}/>
      </div>
      <div className="serif" style={{ fontSize: 18, fontWeight: 500, marginBottom: 6 }}>无法加载词书</div>
      <p style={{ fontSize: 12.5, color: 'var(--ink-3)', margin: '0 0 6px', lineHeight: 1.55, maxWidth: 280 }}>
        本地数据库读取失败。已自动切换到只读模式，你的进度未丢失。
      </p>
      <div className="mono" style={{ fontSize: 10, color: 'var(--ink-4)', background: 'var(--paper-2)', padding: '2px 6px', borderRadius: 4, marginTop: 8, marginBottom: 14 }}>
        SQLITE_BUSY · db locked
      </div>
      <div style={{ display: 'flex', gap: 6 }}>
        <button className="btn primary sm"><Icon name="refresh" size={11}/>重试</button>
        <button className="btn outline sm">查看日志</button>
      </div>
    </div>
  );
}

Object.assign(window, { EmptyStatesGallery });
