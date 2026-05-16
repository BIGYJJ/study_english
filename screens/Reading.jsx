// Reading — library + article reader
function Reading() {
  const articles = [
    { title: 'The quiet rise of independent bookshops', source: 'The New York Times', date: '5月14日', level: 'B2', mins: 6, words: 920, due: 8, tone: 'coral', img: 'nyt' },
    { title: 'Why we sleep — a brief history',          source: 'The Atlantic',      date: '5月12日', level: 'C1', mins: 9, words: 1340, due: 5, tone: 'sage', img: 'atl' },
    { title: 'How Tokyo learned to walk',               source: 'Bloomberg CityLab', date: '5月10日', level: 'B1', mins: 4, words: 680,  due: 0, tone: 'sky', img: 'bloom' },
    { title: 'Letters from a young poet, revisited',    source: 'The New Yorker',    date: '5月 8日', level: 'C1', mins: 12, words: 1820, due: 3, tone: 'amber', img: 'tny' },
  ];

  return (
    <AppShell active="reading" topbar={
      <TopBar title="阅读" right={
        <>
          <button className="btn ghost sm"><Icon name="search" size={14}/>搜索文库</button>
          <button className="btn outline sm"><Icon name="plus" size={13}/>粘贴文章</button>
          <button className="btn primary sm"><Icon name="sparkle" size={11}/>AI 推荐</button>
        </>
      }/>
    }>
      <div style={{ maxWidth: 1080, margin: '0 auto', padding: '28px 36px 60px' }}>
        {/* Featured */}
        <div style={{ display: 'grid', gridTemplateColumns: '1.4fr 1fr', gap: 16, marginBottom: 32 }}>
          <Card padding={0} style={{ overflow: 'hidden' }}>
            <div style={{
              height: 220, background: 'linear-gradient(135deg, #E5D5C2 0%, #C96442 80%)',
              position: 'relative', display: 'flex', flexDirection: 'column', justifyContent: 'flex-end',
              padding: 22, color: '#fff',
            }}>
              <div style={{ position: 'absolute', top: 16, left: 18, display: 'flex', gap: 6 }}>
                <Pill tone="ghost" style={{ background: 'rgba(255,255,255,.2)', color: '#fff', backdropFilter: 'blur(8px)' }}>今日精读</Pill>
                <Pill tone="ghost" style={{ background: 'rgba(255,255,255,.2)', color: '#fff', backdropFilter: 'blur(8px)' }}>B2 · 6 min</Pill>
              </div>
              <div style={{ position: 'absolute', inset: 0, opacity: .15,
                background: 'repeating-linear-gradient(90deg, transparent 0 6px, rgba(0,0,0,.2) 6px 7px)' }} />
              <div style={{ fontSize: 10.5, letterSpacing: 2, opacity: .85, textTransform: 'uppercase', marginBottom: 4 }}>The New York Times · Books</div>
              <h2 className="serif" style={{ fontSize: 28, fontWeight: 500, letterSpacing: -0.6, lineHeight: 1.1, margin: 0, maxWidth: 380 }}>
                The quiet rise of independent bookshops
              </h2>
            </div>
            <div style={{ padding: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
              <button className="btn primary"><Icon name="bookOpen" size={13}/>开始阅读</button>
              <button className="btn ghost"><Icon name="bookmark" size={13}/>稍后</button>
              <span style={{ marginLeft: 'auto', fontSize: 12, color: 'var(--ink-3)' }}>含 <strong style={{ color: 'var(--coral)' }}>8 个</strong>目标词汇</span>
            </div>
          </Card>

          {/* Filters / your-level */}
          <Card>
            <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 12 }}>难度匹配</div>
            <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
              <span className="serif" style={{ fontSize: 32, fontWeight: 500, letterSpacing: -0.6 }}>B2</span>
              <span style={{ fontSize: 12, color: 'var(--ink-3)' }}>· Upper-intermediate</span>
            </div>
            <div style={{ marginTop: 10, position: 'relative', height: 6, background: 'var(--paper-3)', borderRadius: 3 }}>
              <div style={{ position: 'absolute', left: '55%', top: -4, width: 14, height: 14, borderRadius: '50%',
                            background: 'var(--coral)', border: '2px solid #fff', boxShadow: 'var(--shadow-sm)' }} />
              <div style={{ position: 'absolute', left: 0, top: 0, bottom: 0, width: '55%', background: 'var(--coral)', borderRadius: 3 }}/>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 10.5, color: 'var(--ink-4)', marginTop: 4 }}>
              {['A1','A2','B1','B2','C1','C2'].map(l => <span key={l} style={{ color: l === 'B2' ? 'var(--coral)' : 'var(--ink-4)', fontWeight: l === 'B2' ? 600 : 400 }}>{l}</span>)}
            </div>
            <div style={{ marginTop: 18, paddingTop: 14, borderTop: '1px dashed var(--border)' }}>
              <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>话题</div>
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                {['文学','科技','气候','城市','心理','商业','艺术'].map((t, i) => (
                  <Pill key={i} tone={i < 3 ? 'coral' : 'neutral'} size="sm">{t}</Pill>
                ))}
              </div>
            </div>
          </Card>
        </div>

        {/* List */}
        <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', margin: '4px 0 12px' }}>
          <h3 className="serif" style={{ fontSize: 17, fontWeight: 500, margin: 0, letterSpacing: -0.2 }}>文库</h3>
          <div style={{ display: 'flex', gap: 4, fontSize: 12, color: 'var(--ink-3)' }}>
            {['全部','新',  '阅读中','已完成'].map((t, i) => (
              <span key={i} style={{ padding: '5px 12px', borderRadius: 7, background: i === 0 ? 'var(--paper-2)' : 'transparent', color: i === 0 ? 'var(--ink)' : 'var(--ink-3)', fontWeight: i === 0 ? 500 : 400, cursor: 'pointer' }}>{t}</span>
            ))}
          </div>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
          {articles.map((a, i) => (
            <Card key={i} hover padding={0}>
              <div style={{ display: 'flex', gap: 18, padding: 16 }}>
                <div style={{
                  width: 90, height: 90, borderRadius: 10, flex: '0 0 auto',
                  background: a.tone === 'coral' ? 'linear-gradient(135deg,#E5D5C2,#C96442)' :
                              a.tone === 'sage'  ? 'linear-gradient(135deg,#DCE0CA,#6F7A4E)' :
                              a.tone === 'sky'   ? 'linear-gradient(135deg,#D6E3E8,#4A7A8C)' :
                                                   'linear-gradient(135deg,#F1E1C2,#C8924B)',
                  display: 'flex', alignItems: 'flex-end', padding: 8, color: '#fff', fontSize: 10, fontWeight: 600, letterSpacing: 1,
                }}>{a.img.toUpperCase()}</div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 4 }}>
                    <span style={{ fontSize: 11, color: 'var(--ink-4)', letterSpacing: .5, textTransform: 'uppercase', fontWeight: 500 }}>{a.source}</span>
                    <span style={{ fontSize: 11, color: 'var(--ink-4)' }}>· {a.date}</span>
                  </div>
                  <div className="serif" style={{ fontSize: 17, fontWeight: 500, letterSpacing: -0.2, color: 'var(--ink)', marginBottom: 6 }}>{a.title}</div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 11.5, color: 'var(--ink-3)' }}>
                    <span className="mono" style={{ background: 'var(--paper-2)', padding: '2px 6px', borderRadius: 4, color: 'var(--ink-2)' }}>{a.level}</span>
                    <span>{a.mins} 分钟</span>
                    <span>·</span>
                    <span>{a.words} 词</span>
                    {a.due > 0 && <><span>·</span><span style={{ color: 'var(--coral)' }}>{a.due} 个生词</span></>}
                  </div>
                </div>
                <div style={{ alignSelf: 'center', display: 'flex', gap: 6 }}>
                  <button className="btn ghost sm"><Icon name="bookmark" size={13}/></button>
                  <button className="btn outline sm">阅读 <Icon name="arrowRight" size={11}/></button>
                </div>
              </div>
            </Card>
          ))}
        </div>
      </div>
    </AppShell>
  );
}

// ReadingArticle — immersive reader with lookup popover and AI assistant
function ReadingArticle() {
  return (
    <AppShell active="reading" topbar={
      <TopBar breadcrumbs={['阅读', '文库', '今日精读']} right={
        <>
          <button className="btn ghost sm"><Icon name="bookmark" size={13}/>收藏</button>
          <button className="btn ghost sm"><Icon name="settings" size={13}/>显示</button>
          <button className="btn primary sm"><Icon name="sparkle" size={11}/>测一测</button>
        </>
      }/>
    }>
      <div style={{ display: 'flex', height: '100%', position: 'relative' }}>
        {/* Article body */}
        <div style={{ flex: 1, minWidth: 0, padding: '48px 56px 80px', overflow: 'auto', position: 'relative' }}>
          <div style={{ maxWidth: 640, margin: '0 auto' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 14, fontSize: 11.5, letterSpacing: 1.5, textTransform: 'uppercase', color: 'var(--ink-4)', fontWeight: 500 }}>
              <span>The New York Times</span>·<span>Books</span>·<span>5 月 14 日</span>
            </div>
            <h1 className="serif" style={{ fontSize: 44, fontWeight: 500, letterSpacing: -1.2, lineHeight: 1.08, margin: '0 0 18px' }}>
              The quiet rise of independent bookshops
            </h1>
            <div style={{ fontSize: 16, color: 'var(--ink-3)', lineHeight: 1.55, marginBottom: 26, fontStyle: 'italic' }} className="serif">
              After two decades of contraction, small bookstores are quietly winning back readers — and reshaping the streets they live on.
            </div>

            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 28, paddingBottom: 18, borderBottom: '1px solid var(--border)' }}>
              <Avatar name="J B" size={32} bg="var(--paper-3)" color="var(--ink-2)" />
              <div>
                <div style={{ fontSize: 12.5, color: 'var(--ink)', fontWeight: 500 }}>By Jamie Bertrand</div>
                <div style={{ fontSize: 11, color: 'var(--ink-4)' }}>6 min read · B2</div>
              </div>
              <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 8 }}>
                <button className="btn ghost sm"><Icon name="volume" size={13}/>朗读</button>
                <Pill tone="coral" size="sm">阅读 32%</Pill>
              </div>
            </div>

            {/* Body */}
            <div className="serif" style={{ fontSize: 18, lineHeight: 1.75, color: 'var(--ink)', letterSpacing: -0.05 }}>
              <p>For most of the past twenty years, the story of the small bookshop has been a story of slow defeat. Rents rose, online catalogues swelled, and the chain stores — themselves now wobbling — drained foot traffic from the high street.</p>
              <p>And yet, a <span style={{ background: 'var(--coral-tint)', padding: '1px 3px', borderRadius: 3, position: 'relative', cursor: 'pointer' }}>meticulous</span> survey by the American Booksellers Association, released last month, suggests that something quietly remarkable has happened. The number of independent stores has now grown for the fifteenth consecutive year, with more than 200 new openings in 2024 alone.</p>
              <p>The bookshops winning back readers, owners say, are not the cavernous flagships of the 1990s. They are small, specific, often eccentric: a poetry-only shop in Brooklyn; a bilingual children's bookshop in Oakland that hosts Saturday-morning storytime in <span style={{ background: 'var(--amber-soft)', padding: '1px 3px', borderRadius: 3, cursor: 'pointer' }}>vernacular</span> Cantonese; a science-fiction store in Pittsburgh that doubles as a low-key bar.</p>

              {/* Highlighted word with floating popover */}
              <div style={{ position: 'relative', display: 'inline-block', marginTop: 4 }}>
                <p style={{ margin: 0 }}>"What we noticed," says Marta Reyes, who runs a shop in Madrid, "is that people are starving for a place to <span style={{
                  background: 'var(--coral)', color: '#fff', padding: '2px 6px', borderRadius: 5, fontStyle: 'normal',
                }}>linger</span>." Her store has tripled its events calendar — author readings, slow-reading evenings, even a monthly silent reading hour.</p>

                {/* Lookup popover */}
                <div style={{
                  position: 'absolute', left: 100, top: 38, width: 320,
                  background: 'var(--surface)', borderRadius: 14, boxShadow: 'var(--shadow-lg)',
                  border: '1px solid var(--border)', padding: 16, zIndex: 10,
                  fontFamily: 'var(--font-sans)', fontStyle: 'normal', fontSize: 13,
                }}>
                  <div style={{ display: 'flex', alignItems: 'baseline', gap: 8 }}>
                    <span className="serif" style={{ fontSize: 20, fontWeight: 500 }}>linger</span>
                    <span className="mono" style={{ fontSize: 10.5, color: 'var(--ink-4)' }}>/ˈlɪŋɡər/</span>
                    <span style={{ fontSize: 11, color: 'var(--ink-4)', fontStyle: 'italic' }}>v.</span>
                    <button style={{ marginLeft: 'auto', color: 'var(--ink-3)' }}><Icon name="volume" size={14}/></button>
                  </div>
                  <p style={{ margin: '8px 0 10px', color: 'var(--ink-2)', lineHeight: 1.5 }}>逗留；徘徊；流连忘返 — to stay in a place longer than necessary because of enjoyment.</p>
                  <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: .5, textTransform: 'uppercase', fontWeight: 500, marginBottom: 4 }}>例</div>
                  <p className="serif" style={{ fontSize: 13.5, fontStyle: 'italic', color: 'var(--ink-3)', margin: '0 0 12px', lineHeight: 1.5 }}>
                    "We <em>lingered</em> over coffee until the café closed."
                  </p>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <button className="btn primary sm" style={{ flex: 1 }}><Icon name="plus" size={11}/>加入生词本</button>
                    <button className="btn outline sm">深入</button>
                  </div>
                </div>
              </div>

              <p style={{ marginTop: 36 }}>The economics are still <span style={{ background: 'var(--coral-tint)', padding: '1px 3px', borderRadius: 3, cursor: 'pointer' }}>precarious</span>. Most owners describe profit margins that would make any accountant flinch. But the new shops have learned to make the room itself the product — and on that score, no online seller can compete.</p>
            </div>
          </div>
        </div>

        {/* Right rail — AI assistant */}
        <aside style={{
          width: 320, flex: '0 0 auto', borderLeft: '1px solid var(--border)',
          background: 'var(--paper-2)', display: 'flex', flexDirection: 'column', overflow: 'hidden',
        }}>
          <div style={{ padding: '16px 18px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 8 }}>
            <LumenMark size={16}/>
            <span style={{ fontSize: 13, fontWeight: 500 }}>AI 阅读助手</span>
            <button className="btn ghost sm" style={{ marginLeft: 'auto', padding: 0, width: 24, height: 24 }}><Icon name="cross" size={13}/></button>
          </div>
          <div style={{ flex: 1, overflow: 'auto', padding: '16px 18px', display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Glossary */}
            <div>
              <div style={{ fontSize: 11.5, color: 'var(--ink-4)', letterSpacing: 1, textTransform: 'uppercase', fontWeight: 500, marginBottom: 10 }}>本篇生词 (8)</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {[
                  { w: 'meticulous',  s: 'adj. 一丝不苟的', tone: 'coral' },
                  { w: 'vernacular',  s: 'n. 本地语；方言',   tone: 'amber' },
                  { w: 'linger',      s: 'v. 逗留',          tone: 'coral', sel: true },
                  { w: 'precarious',  s: 'adj. 不稳定的',     tone: 'coral' },
                ].map((g, i) => (
                  <div key={i} style={{
                    padding: '10px 12px', borderRadius: 10,
                    background: g.sel ? 'var(--surface)' : 'transparent',
                    border: g.sel ? '1px solid var(--border)' : '1px solid transparent',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'baseline', gap: 6 }}>
                      <span className="serif" style={{ fontSize: 14, fontWeight: 500 }}>{g.w}</span>
                      <button style={{ marginLeft: 'auto', color: 'var(--ink-4)' }}><Icon name="plus" size={12}/></button>
                    </div>
                    <div style={{ fontSize: 11.5, color: 'var(--ink-3)', marginTop: 1 }}>{g.s}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* AI summary */}
            <div style={{ background: 'var(--surface)', borderRadius: 12, padding: 14, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                <Icon name="sparkle" size={12} style={{ color: 'var(--coral)' }} />
                <span style={{ fontSize: 11, color: 'var(--coral)', fontWeight: 600, letterSpacing: 1, textTransform: 'uppercase' }}>AI 摘要</span>
              </div>
              <p style={{ fontSize: 12.5, color: 'var(--ink-2)', lineHeight: 1.6, margin: 0 }}>
                独立书店在数字浪潮中悄然回潮——靠的是<strong>专精</strong>与<strong>场所感</strong>，而非规模。文章用马德里店主 Reyes 的话点题：人们渴望可以"逗留"的地方。
              </p>
            </div>
          </div>

          {/* Ask anything */}
          <div style={{ padding: 14, borderTop: '1px solid var(--border)' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: 12, padding: '10px 12px', display: 'flex', alignItems: 'center', gap: 8 }}>
              <Icon name="sparkle" size={14} style={{ color: 'var(--coral)' }} />
              <span style={{ fontSize: 12.5, color: 'var(--ink-4)' }}>问 Lumen 一个问题…</span>
              <button style={{ marginLeft: 'auto', color: 'var(--ink-3)' }}><Icon name="arrowUp" size={14}/></button>
            </div>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

Object.assign(window, { Reading, ReadingArticle });
