// Shared atoms: Icon, Avatar, Pill, Card, Tab, Sparkline, ProgressBar
const { useState, useEffect, useRef, useMemo } = React;

// ---- Icon (lucide-ish paths inlined) ----
const ICONS = {
  home: 'M3 11.5 12 4l9 7.5V20a1 1 0 0 1-1 1h-5v-7h-6v7H4a1 1 0 0 1-1-1z',
  book: 'M4 4.5A2.5 2.5 0 0 1 6.5 2H20v17H6.5a2.5 2.5 0 0 0 0 5H20M20 2v17',
  layers: 'M12 3 2 8l10 5 10-5zM2 13l10 5 10-5M2 18l10 5 10-5',
  ear:  'M7 18a4 4 0 0 1-1-3c0-5 3-9 7-9s7 4 7 9-3 4-5 4-2 2-4 2-3-1-4-3z',
  mic:  'M12 2a3 3 0 0 0-3 3v6a3 3 0 0 0 6 0V5a3 3 0 0 0-3-3zM5 11a7 7 0 0 0 14 0M12 18v4M8 22h8',
  pen:  'M3 21l4-1L20 7l-3-3L4 17l-1 4zM14 6l3 3',
  sparkle: 'M12 2v6M12 16v6M2 12h6M16 12h6M5 5l4 4M15 15l4 4M19 5l-4 4M9 15l-4 4',
  flame: 'M12 3s5 4 5 9a5 5 0 1 1-10 0c0-2 1-3 2-4 0 2 1 3 2 3 0-3 1-6 1-8z',
  clock: 'M12 7v5l3 2M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20z',
  chevron: 'M9 6l6 6-6 6',
  chevronDown: 'M6 9l6 6 6-6',
  check: 'M5 12l5 5L20 7',
  cross: 'M6 6l12 12M18 6L6 18',
  plus: 'M12 5v14M5 12h14',
  search: 'M11 19a8 8 0 1 0 0-16 8 8 0 0 0 0 16zM21 21l-4.3-4.3',
  settings: 'M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6zM19.4 15a1.6 1.6 0 0 0 .3 1.8l.1.1a2 2 0 1 1-2.8 2.8l-.1-.1a1.6 1.6 0 0 0-1.8-.3 1.6 1.6 0 0 0-1 1.5V21a2 2 0 1 1-4 0v-.1a1.6 1.6 0 0 0-1-1.5 1.6 1.6 0 0 0-1.8.3l-.1.1a2 2 0 1 1-2.8-2.8l.1-.1a1.6 1.6 0 0 0 .3-1.8 1.6 1.6 0 0 0-1.5-1H3a2 2 0 1 1 0-4h.1a1.6 1.6 0 0 0 1.5-1 1.6 1.6 0 0 0-.3-1.8l-.1-.1a2 2 0 1 1 2.8-2.8l.1.1a1.6 1.6 0 0 0 1.8.3H9a1.6 1.6 0 0 0 1-1.5V3a2 2 0 1 1 4 0v.1a1.6 1.6 0 0 0 1 1.5 1.6 1.6 0 0 0 1.8-.3l.1-.1a2 2 0 1 1 2.8 2.8l-.1.1a1.6 1.6 0 0 0-.3 1.8V9a1.6 1.6 0 0 0 1.5 1H21a2 2 0 1 1 0 4h-.1a1.6 1.6 0 0 0-1.5 1z',
  play: 'M8 5v14l11-7z',
  pause: 'M6 4h4v16H6zM14 4h4v16h-4z',
  rewind: 'M11 19l-9-7 9-7v14zM22 19l-9-7 9-7v14z',
  forward: 'M13 5l9 7-9 7V5zM2 5l9 7-9 7V5z',
  volume: 'M3 9v6h4l5 4V5L7 9H3zM16 8a5 5 0 0 1 0 8M19 5a9 9 0 0 1 0 14',
  send: 'M22 2L11 13M22 2l-7 20-4-9-9-4 20-7z',
  arrowRight: 'M5 12h14M13 5l7 7-7 7',
  arrowUp: 'M12 19V5M5 12l7-7 7 7',
  bolt: 'M13 2L3 14h7l-1 8 10-12h-7l1-8z',
  bookOpen: 'M3 4.5A1.5 1.5 0 0 1 4.5 3H11v18H4.5A1.5 1.5 0 0 1 3 19.5zM21 4.5A1.5 1.5 0 0 0 19.5 3H13v18h6.5a1.5 1.5 0 0 0 1.5-1.5z',
  star: 'M12 2l3 7 7 1-5 5 1 7-6-3-6 3 1-7-5-5 7-1z',
  bookmark: 'M19 21l-7-5-7 5V5a2 2 0 0 1 2-2h10a2 2 0 0 1 2 2z',
  pulse: 'M3 12h4l2-6 4 12 2-6h6',
  target: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM12 18a6 6 0 1 1 0-12 6 6 0 0 1 0 12zM12 14a2 2 0 1 1 0-4 2 2 0 0 1 0 4z',
  user: 'M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2M12 11a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  logo: 'M4 18a8 8 0 1 0 0-12M12 6v12M12 6c4 0 8 3 8 6s-4 6-8 6',
  refresh: 'M21 12a9 9 0 0 1-15 6.7L3 16M3 12a9 9 0 0 1 15-6.7L21 8M21 3v5h-5M3 21v-5h5',
  zap: 'M13 2 3 14h7l-1 8 11-12h-7l1-8z',
  globe: 'M12 22a10 10 0 1 1 0-20 10 10 0 0 1 0 20zM2 12h20M12 2a14 14 0 0 1 0 20 14 14 0 0 1 0-20z',
  mute: 'M11 5 6 9H2v6h4l5 4V5zM23 9l-6 6M17 9l6 6',
  moreVertical: 'M12 6v.01M12 12v.01M12 18v.01',
};
function Icon({ name, size = 18, stroke = 1.7, fill = 'none', style }) {
  const d = ICONS[name];
  if (!d) return null;
  const useFill = name === 'play' || name === 'pause' || name === 'star' || name === 'bookmark' || name === 'bolt' || name === 'zap';
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={useFill ? 'currentColor' : fill}
      stroke={useFill ? 'none' : 'currentColor'} strokeWidth={stroke} strokeLinecap="round" strokeLinejoin="round" style={style}>
      <path d={d} />
    </svg>
  );
}

// ---- Logo mark (custom — "L" hung from a sun) ----
function LumenMark({ size = 22, color = 'var(--coral)' }) {
  return (
    <svg width={size} height={size} viewBox="0 0 28 28" style={{ display: 'block' }}>
      <defs>
        <radialGradient id="lm" cx=".5" cy=".4" r=".7">
          <stop offset="0" stopColor="#E18A6A"/>
          <stop offset="1" stopColor="#C96442"/>
        </radialGradient>
      </defs>
      <circle cx="14" cy="11.5" r="6" fill="url(#lm)"/>
      <path d="M14 18 L14 24 M9 24 L19 24" stroke={color} strokeWidth="2" strokeLinecap="round" fill="none"/>
    </svg>
  );
}

// ---- Pill ----
function Pill({ children, tone = 'neutral', size = 'sm', style }) {
  const tones = {
    neutral: { bg: 'var(--paper-2)', fg: 'var(--ink-2)' },
    coral:   { bg: 'var(--coral-tint)', fg: '#8C3F22' },
    sage:    { bg: 'var(--sage-soft)', fg: '#4E5A2F' },
    sky:     { bg: 'var(--sky-soft)', fg: '#345461' },
    amber:   { bg: 'var(--amber-soft)', fg: '#7A5824' },
    rose:    { bg: 'var(--rose-soft)', fg: '#7E342E' },
    ghost:   { bg: 'transparent', fg: 'var(--ink-3)' },
  };
  const t = tones[tone];
  const sz = size === 'xs' ? { h: 18, px: 6, fs: 10.5 } : size === 'md' ? { h: 26, px: 10, fs: 12 } : { h: 22, px: 8, fs: 11 };
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 4, height: sz.h, padding: `0 ${sz.px}px`,
      borderRadius: 999, background: t.bg, color: t.fg, fontSize: sz.fs, fontWeight: 500, letterSpacing: .1,
      whiteSpace: 'nowrap', ...style,
    }}>{children}</span>
  );
}

// ---- Avatar ----
function Avatar({ name = 'A', size = 28, color = '#C96442', bg }) {
  const initials = name.split(' ').map(s => s[0]).slice(0, 2).join('').toUpperCase();
  return (
    <div style={{
      width: size, height: size, borderRadius: '50%',
      background: bg || `${color}22`, color, fontWeight: 600, fontSize: size * 0.4,
      display: 'inline-flex', alignItems: 'center', justifyContent: 'center', letterSpacing: .3,
      fontFamily: 'var(--font-sans)',
    }}>{initials}</div>
  );
}

// ---- Progress bar ----
function Bar({ value = 0, color = 'var(--coral)', track = 'var(--paper-3)', height = 4, style }) {
  return (
    <div style={{ background: track, height, borderRadius: height, overflow: 'hidden', ...style }}>
      <div style={{ width: `${value}%`, height: '100%', background: color, borderRadius: height,
        transition: 'width .8s var(--ease-out)' }} />
    </div>
  );
}

// ---- Sparkline ----
function Sparkline({ data = [], width = 240, height = 60, color = 'var(--coral)', fill = 'var(--coral-tint)' }) {
  const max = Math.max(...data, 1);
  const min = Math.min(...data, 0);
  const range = Math.max(max - min, 1);
  const points = data.map((v, i) => {
    const x = (i / (data.length - 1)) * width;
    const y = height - ((v - min) / range) * (height - 8) - 4;
    return [x, y];
  });
  const path = points.map((p, i) => (i === 0 ? `M ${p[0]} ${p[1]}` : `L ${p[0]} ${p[1]}`)).join(' ');
  const area = path + ` L ${width} ${height} L 0 ${height} Z`;
  return (
    <svg width={width} height={height} style={{ display: 'block', overflow: 'visible' }}>
      <path d={area} fill={fill} opacity={.7} />
      <path d={path} stroke={color} strokeWidth="1.8" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {points.map((p, i) => i === points.length - 1 ? (
        <circle key={i} cx={p[0]} cy={p[1]} r="3.5" fill={color} stroke="#fff" strokeWidth="1.5" />
      ) : null)}
    </svg>
  );
}

// ---- Card ----
function Card({ children, style, padding = 18, hover = false }) {
  return (
    <div style={{
      background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 14,
      padding, transition: 'box-shadow .2s, transform .2s', ...(hover ? { cursor: 'pointer' } : {}),
      ...style,
    }}
      onMouseEnter={hover ? (e) => { e.currentTarget.style.boxShadow = 'var(--shadow-md)'; e.currentTarget.style.transform = 'translateY(-1px)'; } : undefined}
      onMouseLeave={hover ? (e) => { e.currentTarget.style.boxShadow = ''; e.currentTarget.style.transform = ''; } : undefined}
    >{children}</div>
  );
}

// ---- Sidebar (shared shell) ----
const NAV = [
  { section: '学习' },
  { id: 'home',      label: '今日',   icon: 'home' },
  { id: 'vocab',     label: '词汇',   icon: 'layers' },
  { id: 'reading',   label: '阅读',   icon: 'book' },
  { id: 'listening', label: '听力',   icon: 'ear' },
  { id: 'speaking',  label: '口语',   icon: 'mic' },
  { id: 'writing',   label: '写作',   icon: 'pen' },
  { section: '复习' },
  { id: 'mistakes',  label: '错题本', icon: 'pulse' },
  { id: 'stats',     label: '分析',   icon: 'target' },
];

function Sidebar({ active = 'home', compact = false, user, streak = 0 }) {
  const displayName = (user && user.name) || '同学';
  const streakText = streak > 0 ? `第 ${streak} 天` : '新用户';

  function go(id) {
    window.location.hash = id === 'home' ? '#/' : `#/${id}`;
  }

  return (
    <aside style={{
      width: compact ? 64 : 232, flex: '0 0 auto', height: '100%',
      background: 'var(--paper-2)', borderRight: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', padding: '14px 12px',
    }}>
      {/* logo */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '4px 8px 18px' }}>
        <LumenMark size={22} />
        {!compact && <span className="serif" style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.2 }}>Lumen</span>}
      </div>
      {/* new session */}
      <button className="btn primary" onClick={() => go('vocab/review')} style={{ width: '100%', height: 36, marginBottom: 16, justifyContent: compact ? 'center' : 'flex-start', paddingLeft: 12 }}>
        <Icon name="sparkle" size={15} />
        {!compact && <span style={{ fontSize: 13 }}>开始今日学习</span>}
      </button>
      {/* nav */}
      <nav style={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
        {NAV.map((item, i) => {
          if (item.section) {
            if (compact) return <div key={`s-${i}`} style={{ height: 1, background: 'var(--border)', margin: '8px 4px 6px' }} />;
            return (
              <div key={`s-${i}`} style={{
                fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)',
                letterSpacing: 1, padding: i === 0 ? '0 10px 6px' : '14px 10px 6px',
                textTransform: 'uppercase',
              }}>{item.section}</div>
            );
          }
          const on = item.id === active;
          return (
            <div key={item.id} onClick={() => go(item.id)} style={{
              display: 'flex', alignItems: 'center', gap: 12,
              padding: compact ? '9px 0' : '7px 10px', borderRadius: 9,
              background: on ? 'var(--surface)' : 'transparent',
              boxShadow: on ? 'var(--shadow-sm)' : 'none',
              color: on ? 'var(--ink)' : 'var(--ink-3)',
              fontSize: 13.5, fontWeight: on ? 500 : 400,
              cursor: 'pointer', justifyContent: compact ? 'center' : 'flex-start',
              transition: 'background .15s, color .15s',
            }}>
              <Icon name={item.icon} size={17} stroke={on ? 2 : 1.6} />
              {!compact && <span>{item.label}</span>}
              {!compact && on && <span style={{ marginLeft: 'auto', width: 5, height: 5, borderRadius: '50%', background: 'var(--coral)' }} />}
            </div>
          );
        })}
      </nav>

      {!compact && (
        <div style={{ marginTop: 22, paddingTop: 18, borderTop: '1px dashed var(--border)', display: 'flex', flexDirection: 'column', gap: 2 }}>
          <div style={{ fontSize: 10.5, fontWeight: 600, color: 'var(--ink-4)', letterSpacing: .8, padding: '2px 10px 8px', textTransform: 'uppercase' }}>收藏</div>
          {['BBC · 6 Minute English', 'NYT — Climate · 2025', 'Friends S03 · 跟读'].map((s, i) => (
            <div key={i} style={{ padding: '6px 10px', fontSize: 12.5, color: 'var(--ink-3)', borderRadius: 8, cursor: 'pointer', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
              {s}
            </div>
          ))}
        </div>
      )}

      <div style={{ marginTop: 'auto', display: 'flex', alignItems: 'center', gap: 10, padding: '8px 8px 2px', borderTop: '1px solid var(--border)', paddingTop: 12 }}>
        <Avatar name={displayName} size={28} bg="var(--coral-tint)" color="var(--coral)" />
        {!compact && (
          <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
            <span style={{ fontSize: 12.5, fontWeight: 500 }}>{displayName}</span>
            <span style={{ fontSize: 10.5, color: 'var(--ink-4)' }}>{streakText}</span>
          </div>
        )}
        {!compact && <Icon name="settings" size={14} onClick={() => go('settings')} style={{ marginLeft: 'auto', color: 'var(--ink-4)', cursor: 'pointer' }} />}
      </div>
    </aside>
  );
}

// ---- BottomNav (mobile) ----
const BOTTOM_NAV_MAIN = [
  { id: 'home',      label: '今日',   icon: 'home' },
  { id: 'vocab',     label: '词汇',   icon: 'layers' },
  { id: 'reading',   label: '阅读',   icon: 'book' },
  { id: 'listening', label: '听力',   icon: 'ear' },
];
const BOTTOM_NAV_MORE = [
  { id: 'speaking',  label: '口语',   icon: 'mic' },
  { id: 'writing',   label: '写作',   icon: 'pen' },
  { id: 'mistakes',  label: '错题本', icon: 'pulse' },
  { id: 'stats',     label: '分析',   icon: 'target' },
  { id: 'settings',  label: '设置',   icon: 'settings' },
];

function BottomNav({ active = 'home' }) {
  const [moreOpen, setMoreOpen] = useState(false);

  function go(id) {
    setMoreOpen(false);
    window.location.hash = id === 'home' ? '#/' : `#/${id}`;
  }

  const isMoreActive = BOTTOM_NAV_MORE.some(m => m.id === active);

  return (
    <React.Fragment>
      {/* Slide-up More menu backdrop */}
      {moreOpen && (
        <div
          onClick={() => setMoreOpen(false)}
          style={{
            position: 'fixed', inset: 0, zIndex: 20,
            background: 'rgba(0,0,0,.35)', backdropFilter: 'blur(2px)',
          }}
        />
      )}
      {/* Slide-up More menu */}
      <div style={{
        position: 'fixed', bottom: moreOpen ? 60 : -300, left: 0, right: 0, zIndex: 25,
        background: 'var(--surface)', borderTop: '1px solid var(--border)',
        borderRadius: '18px 18px 0 0', padding: '8px 12px 20px',
        boxShadow: 'var(--shadow-lg)',
        transition: 'bottom .3s var(--ease-spring)',
      }}>
        <div style={{ width: 32, height: 4, borderRadius: 2, background: 'var(--border)', margin: '0 auto 12px' }} />
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 4 }}>
          {BOTTOM_NAV_MORE.map(m => {
            const on = m.id === active;
            return (
              <div key={m.id} onClick={() => go(m.id)} style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4,
                padding: '10px 6px', borderRadius: 12, cursor: 'pointer',
                background: on ? 'var(--coral-soft)' : 'transparent',
                color: on ? 'var(--coral)' : 'var(--ink-2)',
                transition: 'background .15s',
              }}>
                <Icon name={m.icon} size={20} stroke={on ? 2 : 1.6} />
                <span style={{ fontSize: 11, fontWeight: on ? 500 : 400 }}>{m.label}</span>
              </div>
            );
          })}
        </div>
      </div>

      {/* Bottom bar */}
      <nav style={{
        position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 30,
        height: 56, display: 'flex', alignItems: 'center', justifyContent: 'space-evenly',
        background: 'var(--surface)', borderTop: '1px solid var(--border)',
        paddingBottom: 'env(safe-area-inset-bottom, 0)',
      }}>
        {BOTTOM_NAV_MAIN.map(m => {
          const on = m.id === active;
          return (
            <div key={m.id} onClick={() => go(m.id)} style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
              cursor: 'pointer', color: on ? 'var(--coral)' : 'var(--ink-4)',
              transition: 'color .15s',
            }}>
              <Icon name={m.icon} size={20} stroke={on ? 2.2 : 1.6} />
              <span style={{ fontSize: 10, fontWeight: on ? 600 : 400 }}>{m.label}</span>
            </div>
          );
        })}
        {/* More tab */}
        <div onClick={() => setMoreOpen(!moreOpen)} style={{
          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
          cursor: 'pointer', color: isMoreActive ? 'var(--coral)' : moreOpen ? 'var(--ink)' : 'var(--ink-4)',
          transition: 'color .15s',
        }}>
          <Icon name="moreVertical" size={20} stroke={isMoreActive ? 2.2 : 1.6} />
          <span style={{ fontSize: 10, fontWeight: isMoreActive ? 600 : 400 }}>更多</span>
        </div>
      </nav>
    </React.Fragment>
  );
}

// ---- AppShell ----
function AppShell({ active, children, topbar, scroll = true, user, streak }) {
  const mobile = useMobile();

  return (
    <div className="lumen" style={{ display: 'flex', height: '100%', width: '100%', flexDirection: mobile ? 'column' : 'row' }}>
      {!mobile && <Sidebar active={active} user={user} streak={streak} />}
      <main style={{
        flex: 1, minWidth: 0, height: mobile ? '100%' : '100%',
        display: 'flex', flexDirection: 'column', background: 'var(--paper)',
        paddingBottom: mobile ? 56 : 0,
      }}>
        {topbar}
        <div style={{ flex: 1, overflow: scroll ? 'auto' : 'hidden' }} tabIndex="0">
          {children}
        </div>
      </main>
      {mobile && <BottomNav active={active} />}
    </div>
  );
}

// ---- useMobile hook (shared) ----
function useMobile(breakpoint = 768) {
  const [mobile, setMobile] = useState(window.innerWidth <= breakpoint);
  useEffect(() => {
    const handler = () => setMobile(window.innerWidth <= breakpoint);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, [breakpoint]);
  return mobile;
}
// Also expose as a plain function for non-React contexts
function isMobile(breakpoint = 768) { return window.innerWidth <= breakpoint; }

// ---- Top bar ----
function TopBar({ title, eyebrow, right, breadcrumbs }) {
  return (
    <header style={{
      height: 60, flex: '0 0 auto', borderBottom: '1px solid var(--border)',
      display: 'flex', alignItems: 'center', gap: 14, padding: '0 var(--topbar-px)',
      background: 'var(--paper)', backdropFilter: 'blur(12px)',
      WebkitBackdropFilter: 'blur(12px)', position: 'sticky', top: 0, zIndex: 5,
    }}>
      <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0 }}>
        {eyebrow && <span style={{ fontSize: 10.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500 }}>{eyebrow}</span>}
        {breadcrumbs ? (
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13.5, color: 'var(--ink-3)' }}>
            {breadcrumbs.map((c, i) => (
              <React.Fragment key={i}>
                {i > 0 && <Icon name="chevron" size={12} style={{ color: 'var(--ink-4)' }} />}
                <span style={{ color: i === breadcrumbs.length - 1 ? 'var(--ink)' : 'var(--ink-3)', fontWeight: i === breadcrumbs.length - 1 ? 500 : 400 }}>{c}</span>
              </React.Fragment>
            ))}
          </div>
        ) : (
          <span className="serif" style={{ fontSize: 18, fontWeight: 600, letterSpacing: -0.2 }}>{title}</span>
        )}
      </div>
      <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 10 }}>{right}</div>
    </header>
  );
}

// ---- Toast ----
function Toast({ type = "info", message, onClose }) {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
      if (onClose) onClose();
    }, 3000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  const colors = {
    success: { bg: "var(--sage-soft)", fg: "var(--sage)", icon: "check" },
    error: { bg: "var(--rose-soft)", fg: "var(--rose)", icon: "cross" },
    info: { bg: "var(--sky-soft)", fg: "var(--sky)", icon: "bolt" },
  };
  const c = colors[type] || colors.info;

  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 1000,
      display: "flex", alignItems: "center", gap: 10,
      padding: "12px 18px", borderRadius: 12,
      background: "var(--surface)", border: "1px solid var(--border)",
      boxShadow: "var(--shadow-lg)", fontSize: 13.5,
      color: "var(--ink)", minWidth: 200, maxWidth: 400,
      animation: "slideIn 0.3s var(--ease-spring)",
    }}>
      <span style={{ color: c.fg, display: "flex" }}><Icon name={c.icon} size={16} /></span>
      <span style={{ flex: 1 }}>{message}</span>
      <button onClick={() => { setVisible(false); if (onClose) onClose(); }}
        style={{ border: "none", background: "none", cursor: "pointer", color: "var(--ink-4)", padding: 0 }}>
        <Icon name="cross" size={12} />
      </button>
    </div>
  );
}

// ---- Modal ----
function Modal({ open, title, children, onClose, actions }) {
  if (!open) return null;

  return (
    <div style={{
      position: "fixed", inset: 0, zIndex: 900,
      display: "flex", alignItems: "center", justifyContent: "center",
      background: "rgba(0,0,0,.3)", backdropFilter: "blur(4px)",
    }} onClick={onClose}>
      <div style={{
        background: "var(--surface)", borderRadius: 18, border: "1px solid var(--border)",
        boxShadow: "var(--shadow-xl)", minWidth: 360, maxWidth: 520, width: "90%",
        maxHeight: "80vh", overflow: "auto",
      }} onClick={e => e.stopPropagation()}>
        {title && (
          <div style={{
            padding: "18px 24px", borderBottom: "1px solid var(--border-soft)",
            fontSize: 16, fontWeight: 600,
          }}>{title}</div>
        )}
        <div style={{ padding: "20px 24px" }}>{children}</div>
        {actions && (
          <div style={{
            padding: "14px 24px", borderTop: "1px solid var(--border-soft)",
            display: "flex", justifyContent: "flex-end", gap: 8,
          }}>{actions}</div>
        )}
      </div>
    </div>
  );
}

// ---- Skeleton ----
function Skeleton({ width = "100%", height = 16, variant = "text" }) {
  const radius = variant === "circle" ? "50%" : variant === "card" ? 14 : 6;
  return (
    <div style={{
      width, height, borderRadius: radius,
      background: "var(--paper-3)",
      animation: "pulse 1.5s ease-in-out infinite",
    }} />
  );
}

// ---- EmptyState ----
function EmptyState({ icon, title, description, actionLabel, onAction }) {
  return (
    <div style={{ textAlign: "center", padding: 60 }}>
      {icon && (
        <div style={{
          width: 64, height: 64, borderRadius: 14,
          background: "var(--coral-soft)", color: "var(--coral)",
          display: "flex", alignItems: "center", justifyContent: "center",
          margin: "0 auto 16px",
        }}>
          <Icon name={icon} size={28} />
        </div>
      )}
      {title && <h3 className="serif" style={{ fontSize: 18, fontWeight: 500, margin: "0 0 8px" }}>{title}</h3>}
      {description && <p style={{ color: "var(--ink-3)", fontSize: 13, marginBottom: 16 }}>{description}</p>}
      {actionLabel && onAction && (
        <button className="btn primary sm" onClick={onAction}>{actionLabel}</button>
      )}
    </div>
  );
}

// ---- ErrorState ----
function ErrorState({ message, onRetry }) {
  return (
    <div style={{ textAlign: "center", padding: 60 }}>
      <div style={{
        width: 64, height: 64, borderRadius: "50%",
        background: "var(--rose-soft)", color: "var(--rose)",
        display: "flex", alignItems: "center", justifyContent: "center",
        margin: "0 auto 16px",
      }}>
        <Icon name="zap" size={28} />
      </div>
      <h3 className="serif" style={{ fontSize: 18, fontWeight: 500 }}>出了点问题</h3>
      <p style={{ color: "var(--ink-3)", fontSize: 13, margin: "8px 0 16px" }}>{message || "加载失败"}</p>
      {onRetry && (
        <button className="btn primary sm" onClick={onRetry}>
          <Icon name="refresh" size={13} /> 重试
        </button>
      )}
    </div>
  );
}

// ---- ErrorBoundary (class component for React error boundary lifecycle) ----
class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { error: null };
  }

  static getDerivedStateFromError(error) {
    return { error };
  }

  componentDidCatch(error, _info) {
    fetch("/api/log/client-error", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        message: error.message || "Render error",
        stack: (error.stack || "").slice(0, 2000),
        location: window.location.hash || "#/",
      }),
    }).catch(() => {});
  }

  render() {
    if (this.state.error) {
      if (this.props.fallback) return this.props.fallback;
      return React.createElement(
        "div", { className: "lumen", style: { display: "flex", alignItems: "center", justifyContent: "center", height: "100%" } },
        React.createElement(
          "div", { style: { textAlign: "center", padding: 60 } },
          React.createElement("div", {
            style: { width: 64, height: 64, borderRadius: "50%", background: "var(--rose-soft)", color: "var(--rose)", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 16px" },
          }, React.createElement(Icon, { name: "zap", size: 28 })),
          React.createElement("h3", { className: "serif", style: { fontSize: 18, fontWeight: 500 } }, "出了点问题"),
          React.createElement("p", { style: { color: "var(--ink-3)", fontSize: 13, margin: "8px 0 16px" } },
            this.state.error?.message || "应用遇到了意外错误"),
          React.createElement("button", {
            className: "btn primary sm",
            onClick: () => { this.setState({ error: null }); window.location.reload(); },
          }, React.createElement(Icon, { name: "refresh", size: 13 }), " 重新加载")
        )
      );
    }
    return this.props.children;
  }
}

// Export to window so other files can import
Object.assign(window, { Icon, Pill, Avatar, Bar, Sparkline, Card, Sidebar, AppShell, TopBar, LumenMark, NAV, Toast, Modal, Skeleton, EmptyState, ErrorState, ErrorBoundary, BottomNav, useMobile, isMobile, BOTTOM_NAV_MAIN, BOTTOM_NAV_MORE });
