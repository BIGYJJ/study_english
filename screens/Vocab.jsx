// Vocab — library list with deck cards + table
function Vocab() {
  const decks = [
    { name: 'IELTS Academic', count: 1240, due: 23, mastered: 712, tone: 'coral', tag: '雅思' },
    { name: 'The Economist 高频', count: 580, due: 11, mastered: 304, tone: 'sage', tag: '外刊' },
    { name: 'Friends · S1—S3', count: 220, due: 0, mastered: 198, tone: 'sky', tag: '剧集' },
  ];
  const words = [
    { w: 'meticulous', pos: 'adj.', def: '一丝不苟的；极其注意细节的', ex: 'a meticulous attention to detail', due: '今天', stage: 4, tag: 'IELTS' },
    { w: 'undermine',  pos: 'v.',   def: '逐渐削弱；暗中破坏',         ex: "Critics try to undermine her work.", due: '今天', stage: 3, tag: 'Econ' },
    { w: 'serendipity',pos: 'n.',   def: '机缘巧合；意外的好运',       ex: 'a happy serendipity',                  due: '明天', stage: 2, tag: 'New' },
    { w: 'pragmatic',  pos: 'adj.', def: '务实的；讲求实际的',         ex: 'a pragmatic approach to the issue',    due: '+3 天', stage: 5, tag: 'IELTS' },
    { w: 'mitigate',   pos: 'v.',   def: '减轻；缓和',                 ex: 'measures to mitigate the damage',      due: '+5 天', stage: 4, tag: 'Econ' },
    { w: 'eloquent',   pos: 'adj.', def: '雄辩的；有说服力的',         ex: 'an eloquent speech on equality',       due: '+6 天', stage: 5, tag: 'IELTS' },
  ];
  return (
    <AppShell active="vocab" topbar={
      <TopBar title="词汇" right={
        <>
          <button className="btn ghost sm"><Icon name="search" size={14}/>搜索单词</button>
          <button className="btn outline sm"><Icon name="plus" size={13}/>导入</button>
          <button className="btn primary sm"><Icon name="play" size={11}/>开始复习</button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 1100, margin: '0 auto', padding: '24px 36px 60px' }}>
        {/* Top — review-due summary */}
        <Card padding={20} style={{ background: 'linear-gradient(120deg, #FFFCF6 30%, #F1D9CC 130%)', border: 'none', marginBottom: 22 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 28 }}>
            <div style={{ flex: 1 }}>
              <div style={{ fontSize: 11.5, color: 'var(--coral)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 8 }}>今日到期</div>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
                <span className="serif" style={{ fontSize: 44, fontWeight: 500, letterSpacing: -1.5, lineHeight: 1 }}>23</span>
                <span style={{ fontSize: 13.5, color: 'var(--ink-3)' }}>张卡片 · 约 8 分钟</span>
              </div>
            </div>
            <div style={{ display: 'flex', gap: 22 }}>
              {[
                { label: '新词', n: '5' },
                { label: '熟悉', n: '12' },
                { label: '模糊', n: '6' },
              ].map((s, i) => (
                <div key={i} style={{ textAlign: 'center' }}>
                  <div className="serif" style={{ fontSize: 22, fontWeight: 500 }}>{s.n}</div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 2 }}>{s.label}</div>
                </div>
              ))}
            </div>
            <button className="btn primary lg"><Icon name="play" size={13}/>开始复习</button>
          </div>
        </Card>

        {/* Decks */}
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 0 12px' }}>
          <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>我的词书</h3>
          <a style={{ fontSize: 12, color: 'var(--ink-3)', cursor: 'pointer' }}>管理</a>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 28 }}>
          {decks.map((d, i) => (
            <Card key={i} hover padding={18}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <Pill tone={d.tone} size="xs">{d.tag}</Pill>
                {d.due > 0 && <Pill tone="coral" size="xs">{d.due} 到期</Pill>}
              </div>
              <div className="serif" style={{ fontSize: 18, fontWeight: 500, letterSpacing: -0.2, marginBottom: 4 }}>{d.name}</div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-4)', marginBottom: 14 }}>{d.count} 词条 · 已掌握 {Math.round(d.mastered / d.count * 100)}%</div>
              <Bar value={d.mastered / d.count * 100} color={`var(--${d.tone})`} />
              <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 6, fontSize: 10.5, color: 'var(--ink-4)' }}>
                <span>{d.mastered}</span>
                <span>{d.count}</span>
              </div>
            </Card>
          ))}
        </div>

        {/* Filter tabs */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12 }}>
          {['全部 (2,148)', '即将到期', '难记', '已掌握', '收藏'].map((t, i) => (
            <span key={i} style={{
              padding: '6px 12px', borderRadius: 8, fontSize: 12.5,
              background: i === 0 ? 'var(--paper-2)' : 'transparent',
              color: i === 0 ? 'var(--ink)' : 'var(--ink-3)',
              fontWeight: i === 0 ? 500 : 400, cursor: 'pointer',
            }}>{t}</span>
          ))}
          <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: 'var(--ink-3)' }}>
            排序 <span style={{ color: 'var(--ink) ' }}>下次复习</span> <Icon name="chevronDown" size={11}/>
          </div>
        </div>

        {/* Word table */}
        <Card padding={0}>
          {words.map((w, i) => (
            <div key={i} style={{
              display: 'grid', gridTemplateColumns: '200px 1fr 120px 80px 100px',
              alignItems: 'center', gap: 14, padding: '14px 18px',
              borderTop: i === 0 ? 'none' : '1px solid var(--border-soft)',
            }}>
              <div>
                <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                  <span className="serif" style={{ fontSize: 18, fontWeight: 500 }}>{w.w}</span>
                  <span style={{ fontSize: 11, color: 'var(--ink-4)', fontStyle: 'italic' }}>{w.pos}</span>
                </div>
                <div className="mono" style={{ fontSize: 10.5, color: 'var(--ink-4)', marginTop: 2 }}>/məˈtɪkjələs/</div>
              </div>
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, color: 'var(--ink-2)', marginBottom: 2 }}>{w.def}</div>
                <div className="serif" style={{ fontSize: 12, fontStyle: 'italic', color: 'var(--ink-3)', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>"{w.ex}"</div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                {[1,2,3,4,5].map(s => (
                  <div key={s} style={{ width: 8, height: 8, borderRadius: 2,
                    background: s <= w.stage ? 'var(--coral)' : 'var(--paper-3)' }} />
                ))}
              </div>
              <Pill tone={w.tag === 'IELTS' ? 'coral' : w.tag === 'Econ' ? 'sage' : 'sky'} size="xs">{w.tag}</Pill>
              <span style={{ fontSize: 12, color: w.due === '今天' ? 'var(--coral)' : 'var(--ink-3)', fontWeight: w.due === '今天' ? 500 : 400, textAlign: 'right' }}>{w.due}</span>
            </div>
          ))}
        </Card>
      </div>
    </AppShell>
  );
}

// VocabReview — single big SRS flashcard
function VocabReview() {
  return (
    <AppShell active="vocab" topbar={
      <TopBar breadcrumbs={['词汇','IELTS Academic','复习']} right={
        <>
          <span style={{ fontSize: 12, color: 'var(--ink-4)' }}>8 / 23</span>
          <button className="btn ghost sm"><Icon name="cross" size={13}/>结束</button>
        </>
      }/>
    } scroll={false}>
      <div style={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
        {/* progress */}
        <div style={{ padding: '14px 36px 0' }}>
          <Bar value={35} height={3} />
        </div>

        <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 28 }}>
          <div style={{ width: 640, maxWidth: '100%' }}>
            {/* Card */}
            <div style={{
              background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 22,
              padding: '44px 48px', boxShadow: 'var(--shadow-md)', position: 'relative',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 18 }}>
                <Pill tone="coral" size="xs"><Icon name="layers" size={10}/>IELTS Academic</Pill>
                <Pill tone="amber" size="xs">第 3 次复习</Pill>
                <span style={{ marginLeft: 'auto', fontSize: 11, color: 'var(--ink-4)' }} className="mono">A 7 d 8 h</span>
              </div>

              <div style={{ display: 'flex', alignItems: 'baseline', gap: 14, marginBottom: 6 }}>
                <h1 className="serif" style={{ fontSize: 56, fontWeight: 500, letterSpacing: -1.5, lineHeight: 1, margin: 0 }}>meticulous</h1>
                <button style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)' }}>
                  <Icon name="volume" size={16} />
                </button>
                <button style={{ width: 36, height: 36, borderRadius: 10, background: 'var(--paper-2)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--ink-2)' }}>
                  <Icon name="bookmark" size={14} />
                </button>
              </div>
              <div className="mono" style={{ fontSize: 14, color: 'var(--ink-3)', marginBottom: 24 }}>
                <span style={{ fontStyle: 'italic', fontFamily: 'var(--font-display)' }}>adj.</span> &nbsp; /məˈtɪkjələs/
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
                <div>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 6 }}>释义</div>
                  <p style={{ fontSize: 17, color: 'var(--ink)', lineHeight: 1.5, margin: 0 }}>
                    一丝不苟的；极其注意细节的 &nbsp;
                    <span style={{ color: 'var(--ink-3)', fontSize: 14 }}>— showing great attention to detail; very careful and precise.</span>
                  </p>
                </div>

                <div style={{ paddingTop: 14, borderTop: '1px dashed var(--border)' }}>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 6 }}>例句</div>
                  <p className="serif" style={{ fontSize: 17, fontStyle: 'italic', color: 'var(--ink-2)', lineHeight: 1.55, margin: 0 }}>
                    "She is a <mark style={{ background: 'var(--coral-tint)', color: 'var(--coral)', padding: '0 4px', borderRadius: 4, fontStyle: 'normal' }}>meticulous</mark> researcher with a sharp eye for inconsistencies."
                  </p>
                </div>

                <div style={{ paddingTop: 14, borderTop: '1px dashed var(--border)', display: 'flex', gap: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 6 }}>同义</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {['painstaking','thorough','scrupulous','fastidious'].map(s => <Pill key={s} tone="neutral" size="sm">{s}</Pill>)}
                    </div>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 6 }}>反义</div>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {['careless','sloppy','slapdash'].map(s => <Pill key={s} tone="neutral" size="sm">{s}</Pill>)}
                    </div>
                  </div>
                </div>

                <div style={{ paddingTop: 14, borderTop: '1px dashed var(--border)', display: 'flex', alignItems: 'flex-start', gap: 10 }}>
                  <LumenMark size={18}/>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 11.5, color: 'var(--coral)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 600, marginBottom: 4 }}>AI 记忆口诀</div>
                    <p style={{ fontSize: 13, color: 'var(--ink-2)', margin: 0, lineHeight: 1.55 }}>
                      想象一个 <strong>米</strong>其林 (<em>me-</em>) <strong>厨师</strong> (<em>-tic-</em>) 用镊子摆放每一粒米——这种程度的"对细节的迷恋"就是 meticulous。
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Rating buttons (Anki/SRS) */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: 10, marginTop: 22 }}>
              {[
                { label: '完全忘记', sub: '< 1m',  tone: '#B85850' },
                { label: '勉强',     sub: '6m',    tone: '#D4A857' },
                { label: '记得',     tone: 'var(--coral)', sub: '1 d' },
                { label: '太简单',   sub: '4 d',   tone: 'var(--sage)' },
              ].map((b, i) => (
                <button key={i} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2,
                  padding: '14px 0', borderRadius: 12,
                  background: 'var(--surface)', border: `1px solid var(--border)`,
                  transition: 'transform .15s var(--ease-spring), border-color .15s',
                  cursor: 'pointer', position: 'relative',
                }}>
                  <span style={{ fontSize: 13.5, fontWeight: 500, color: b.tone }}>{b.label}</span>
                  <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-4)' }}>{b.sub}</span>
                  <span style={{ position: 'absolute', bottom: 0, left: '50%', transform: 'translateX(-50%)',
                                  width: 24, height: 2, background: b.tone, opacity: .5, borderRadius: 2 }} />
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', justifyContent: 'center', gap: 14, marginTop: 14, fontSize: 11.5, color: 'var(--ink-4)' }}>
              <span><kbd style={kbd}>1</kbd> <kbd style={kbd}>2</kbd> <kbd style={kbd}>3</kbd> <kbd style={kbd}>4</kbd> 评分</span>
              <span><kbd style={kbd}>Space</kbd> 显示答案</span>
            </div>
          </div>
        </div>
      </div>
    </AppShell>
  );
}
const kbd = { display: 'inline-block', padding: '1px 6px', background: 'var(--paper-2)', borderRadius: 4, fontFamily: 'var(--font-mono)', fontSize: 10, color: 'var(--ink-2)', border: '1px solid var(--border)' };

Object.assign(window, { Vocab, VocabReview });
