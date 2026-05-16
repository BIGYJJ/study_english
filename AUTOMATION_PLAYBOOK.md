# Lumen 商业化 · 全自动执行剧本

> 目标：把 Lumen 从"前后端跑通的原型"推进到**可上线、可付费、可维护**的商业化软件，并补齐完整的测试金字塔。
> 执行器：Claude Code（已开启默认批准）+ Superpowers 技能集 + Git Worktrees。
> 你需要做的事：**只把 §0 的「主提示词」贴进 Claude Code，剩下全部自动**。卡住时按 §A 的"恢复指令"回到循环。

---

## 阅读顺序

| 节 | 内容 | 何时看 |
|---|---|---|
| §0 | **主提示词（要贴的就这一段）** | 第一次启动 |
| §1 | 商业化的硬指标 / Definition of Done | 验收前对齐预期 |
| §2 | Pre-flight：把仓库变成"自治友好" | 主提示词内部会调用 |
| §3 | Wave 0：发现 + 主计划 | 一次性，约 30 分钟 |
| §4 | Wave 1：基础硬化（串行） | 必跑，约 4–8h |
| §5 | Wave 2：模块补全（并行 3 agents） | 必跑，约 6–12h |
| §6 | Wave 3：跨切面（并行 4 agents） | 必跑，约 6–10h |
| §7 | Wave 4：性能 & 打磨 | 必跑，约 2–4h |
| §8 | Wave 5：完整测试金字塔 | 必跑，约 4–6h |
| §9 | Wave 6：发布门 | 必跑，约 1–2h |
| §A | 恢复指令 / 常见卡点 / 失败处理 | 出问题时再看 |
| §B | 验收清单（交付前对照） | 全跑完之后 |

---

## §0  主提示词 — 直接复制粘贴

把下面这一整段（含三个反引号外的内容）发到一个**全新**的 Claude Code 会话里。

````text
你将以全自治模式把当前仓库（Lumen，AI 英语学习软件）推进到商业化交付水准。
执行依据文档：仓库根目录的 AUTOMATION_PLAYBOOK.md（即你正在被引导执行的这份）。
我已对所有写操作、bash、git 操作默认批准；不需要和我确认每一步，只在剧本明确要求"等待人工"时才停。

# 元规则（高于一切）
1. 每次进入新阶段前，重读 AUTOMATION_PLAYBOOK.md 对应章节，按其中的「触发技能 → 输入 prompt → DoD → 验证命令」执行。
2. 任何"我已完成 X"之前，必须先跑 /verification-before-completion 并附上命令输出。未通过则回到 /systematic-debugging。
3. 任何写代码之前，先 /test-driven-development（先写失败测试，再写实现）。
4. 任何创造性决策之前，先 /brainstorming，得到结论再 /writing-plans。
5. 多步骤工作必须先有 plan.md 落盘，再用 /executing-plans 或 /subagent-driven-development 执行。
6. 凡是 ≥ 2 个互不依赖的任务，使用 /dispatching-parallel-agents + /using-git-worktrees 并行。
7. 每个功能合并回 main 前，必须依次通过：/verification-before-completion → /security-review → /simplify → /requesting-code-review → /receiving-code-review。
8. 失败重试上限 3 次；超过则把现状、已尝试方案、阻塞原因写到 BLOCKERS.md，跳过此任务继续下一项，最后汇总。
9. 永远使用真实命令验证（npm test、curl、git status、grep），不要假设状态。
10. 进度记录到 PROGRESS.md，每完成一个子任务追加一行（时间戳 + Wave + Task + 状态 + 关键命令输出摘要）。

# 启动序列
Step 1. 检查 AUTOMATION_PLAYBOOK.md 是否存在；不存在则提示我并停止。
Step 2. 执行剧本 §2「Pre-flight」全部步骤。
Step 3. 执行剧本 §3 Wave 0，产出 COMMERCIAL_GAP_ANALYSIS.md + MASTER_PLAN.md。
Step 4. 按顺序执行 Wave 1 → Wave 6。每个 Wave 完成后，把 MASTER_PLAN.md 里对应章节打勾，并在 PROGRESS.md 写阶段总结。
Step 5. 全部完成后，按 §B 验收清单逐项 self-check，输出最终交付报告 RELEASE_REPORT.md。

# 沟通规则
- 不要在每个小步骤后等我回话；除非剧本要求"等待人工"。
- 重要决策（架构/技术选型）写到 DECISIONS.md，并继续执行；不阻塞。
- 当前阶段进入下一波之前，输出一行 "=== Wave N complete, moving to Wave N+1 ==="，方便我观察。

现在开始：执行启动序列 Step 1。
````

> 后续如果会话因为上下文太满需要新开会话续作，使用 §A.1 的"续作提示词"。

---

## §1  商业化的硬指标 — 是这一版要达到的目标

补完 TODO 只是起点。下面这套是 Wave 1–6 必须满足的"商业化基线"，**任何一条未达成都不算交付**。

### 1.1 体验
- 所有交互路径具备 loading / empty / error 三态；网络失败必带"重试"。
- 移动端（≤ 768px）所有页面可用（响应式或专属布局）。
- 深色模式（基于 `prefers-color-scheme` + 用户覆盖）。
- 全键盘可达；焦点环可见；Tab 顺序合理。
- WCAG 2.1 AA 对比度合规；所有图标按钮含 `aria-label`。
- 首屏 LCP < 2.5s（本地 dev server，无节流）。
- 路由切换 < 200ms（已加载页面）。
- 离线可打开（PWA + Service Worker 缓存壳）。

### 1.2 功能完整度
- 听力（TTS 朗读、逐句听写、可调速、可循环、目标词高亮）。
- 口语（浏览器 Web Speech API STT + AI 角色扮演评分）。
- 设置（学习目标、AI 提供商切换、声音、深色模式、数据导出 / Anki / 删除账号）。
- 收藏（单词 + 文章 + 错题，全栈 API + UI）。
- Anki 导出（标准 `.apkg` 或 `.csv` 双格式）。
- 引导（首次登录 3 步引导：设目标 → 选兴趣 → 加 20 词种子）。
- 学习记录自动写入（vocab review / reading open / writing submit / listening complete / speaking session）。

### 1.3 安全 & 健壮
- 所有用户输入服务端二次校验（zod / valibot）；前端校验不可信。
- 所有 mutating 接口具备 CSRF 双重校验或 SameSite=Strict + Origin 检查。
- API 速率限制（按 IP + userId 双维度，AI 接口独立更严格的额度）。
- 密码策略（≥ 8 位 + 复杂度提示）。
- 日志结构化（pino / winston），含 requestId，敏感字段脱敏。
- 全局错误中间件 + 客户端 ErrorBoundary 上报到 `/api/log/client-error`。
- 数据库迁移系统（drizzle-kit migrate），禁用裸 `CREATE TABLE IF NOT EXISTS` 部署。
- API key 不出现在前端 bundle 与 git history。
- 健康检查 / 就绪检查端点（`/api/health` 已有，新增 `/api/ready`）。

### 1.4 可维护
- 每个 PR / 合并到 main 都过 `npm test`、`npm run lint`、`npm run typecheck`（即使是 JS，加 jsdoc + checkJs）。
- 关键模块（srs / auth / ai / 三个新模块）单元测试覆盖率 ≥ 90%。
- 路由层集成测试覆盖 ≥ 80%。
- E2E（Playwright）覆盖核心 7 条 happy path + 5 条 error path。
- 一份可读的 `RUNBOOK.md`（启停、迁移、备份、回滚、常见故障）。
- 一份 `CHANGELOG.md`（Keep a Changelog 格式）。
- `.env.example` 列出所有环境变量并附说明。

### 1.5 商业要素（必须有，但实现可最小化）
- 隐私政策 / 服务条款占位页 + 设置里的链接。
- 数据导出（GDPR-friendly：JSON 全量导出按钮）。
- 删除账号（软删除 30 天保留，硬删走 cron）。
- 错误监控接入点（Sentry / 自建 endpoint 可选其一，至少留好 DSN 入口）。
- 版本号（package.json + 设置页"关于"显示构建 sha）。

---

## §2  Pre-flight — 让仓库适配"自治执行"

主提示词会让 Claude 顺序跑下面这些步骤；这里写明每一步的"触发技能 + 具体指令"，方便你审计。

### 2.1 仓库初始化（如未做）
```text
/init
为 Lumen 项目初始化 CLAUDE.md。
要点：
- 双入口架构（app.html / index.html）与 screens/ 仅作设计参考
- 测试命令：cd server && npm test
- 启动命令：cd server && npm run dev
- 永远使用 Drizzle ORM，不写裸 SQL；IN 子句必须 inArray()
- 永远不要把 API key 写进前端代码或提交到 git
- 风格：UMD + Babel standalone，组件挂 window，不引入打包器
- 提交规范：Conventional Commits（feat/fix/chore/refactor/test/docs）
```

### 2.2 写自动化友好的 settings.json
```text
/update-config
为 .claude/settings.json 配置：
- 自动批准：write、edit、bash（限当前 worktree 内）、git（除 push --force 外）
- 拒绝：rm -rf /、sudo、curl 到非白名单域名
- Hook（PreToolUse: Bash）：拦截危险命令（rm -rf, drop database, force push to main）
- Hook（PostToolUse: Edit）：保存后自动 prettier 该文件
- 环境变量：NODE_ENV=development
```

### 2.3 减少打断
```text
/fewer-permission-prompts
扫描历史交互，把高频确认项加入自动批准白名单，但保留任何「网络出站到陌生域名」「修改 .env」「git push」需要确认。
```

### 2.4 基线快照
```bash
git checkout -b automation/baseline
cd server && npm ci && npm test -- --reporter=verbose 2>&1 | tee ../baseline-test.log
cd .. && git status > baseline-git.log
git add -A && git commit -m "chore: baseline snapshot before automation"
git checkout main
```
**DoD**：`baseline-test.log` 中 0 failed；`baseline-git.log` 显示干净树；`automation/baseline` 分支可回滚。

---

## §3  Wave 0 — 发现与主计划（一次性、串行）

### 3.1 头脑风暴：商业化缺口
```text
/brainstorming
阅读以下文件：ARCHITECTURE.md、所有 server/src/**/*.js、所有 app/pages/*.jsx、所有 screens/*.jsx。
任务：对照 AUTOMATION_PLAYBOOK.md §1（商业化硬指标），逐条评估当前实现状态：✅ 已达 / ⚠️ 部分 / ❌ 缺失。
产出文件：COMMERCIAL_GAP_ANALYSIS.md，包含：
- 现状总览（一段话）
- 1.1–1.5 五大类逐项打分（含证据：文件:行）
- 风险矩阵（高/中/低 × 努力大/中/小）
- 建议的执行顺序（哪些必须串行、哪些可并行）
```

### 3.2 主计划
```text
/writing-plans
基于 COMMERCIAL_GAP_ANALYSIS.md，把 Wave 1–6 拆成可执行的实施计划。
产出文件：MASTER_PLAN.md，结构：
- 每个 Wave 一节
- 每节列出 Task（编号、标题、依赖、估时、并行/串行、负责的 Superpowers 技能链）
- 每个 Task 一句话验收标准
- 全局甘特草图（文本表格）
所有 Task 用 [ ] 复选框，便于完成后打勾。
```

**DoD**：
- COMMERCIAL_GAP_ANALYSIS.md 存在，列出 ≥ 30 条 gap。
- MASTER_PLAN.md 存在，Task 数 ≥ 25，每个 Task 有 owner skill。
- 同时 `git commit -m "docs(plan): wave 0 baseline plan"`。

---

## §4  Wave 1 — 基础硬化（串行执行 / ~4–8h）

> Wave 1 的所有 Task 影响全局，**不能并行**。一次性把骨头打硬。

### 任务清单（按顺序）

| # | 任务 | 触发技能链 |
|---|---|---|
| 1.1 | 输入校验层（zod schema 覆盖所有 mutating 路由） | TDD → executing-plans → verification |
| 1.2 | 全局错误中间件 + 客户端 ErrorBoundary + `/api/log/client-error` | TDD → executing-plans → verification |
| 1.3 | 结构化日志（pino + requestId + 脱敏） | executing-plans → verification |
| 1.4 | 速率限制（express-rate-limit + AI 接口独立桶） | TDD → executing-plans → verification |
| 1.5 | 密码策略 + bcrypt 轮次升级（10 → 12） | TDD → executing-plans → verification |
| 1.6 | Origin/CSRF 防御（SameSite=Strict + Origin 白名单中间件） | TDD → executing-plans → verification |
| 1.7 | 数据库迁移系统（drizzle-kit + migrations/ 目录 + npm run migrate） | executing-plans → verification |
| 1.8 | `.env.example` + 环境变量校验加强（缺失即拒绝启动） | executing-plans |
| 1.9 | 健康检查升级 `/api/health` + 新增 `/api/ready`（DB ping + AI provider ping） | TDD → verification |
| 1.10 | 安全审查（首次） | /security-review |
| 1.11 | 合并 | /finishing-a-development-branch |

### 任务模板（每个 Task 都按这个跑）
```text
# 进入隔离工作区
/using-git-worktrees
为 Task 1.X 创建 worktree：路径 ../wt-wave1-task-1X，基于 main。

# 写实施计划
/writing-plans
任务：[在这里粘贴 MASTER_PLAN.md 中 Task 1.X 的描述]
产出：plans/wave1-task-1X.md，包含：技术方案、影响文件、迁移步骤、测试清单、回滚步骤。

# 执行 + TDD
/executing-plans
按 plans/wave1-task-1X.md 执行。每个改动前：
/test-driven-development
先写失败测试 → 跑测试确认失败 → 写最小实现 → 跑测试确认通过 → 重构。

# 验证
/verification-before-completion
跑：npm test、npm run lint（若无则跳过）、手测两条核心路径（用 curl 或新写的脚本）。
把输出贴到 plans/wave1-task-1X.md 末尾「验收记录」。

# 简化
/simplify
扫描本 Task 改动的所有文件，找重复、过度抽象、可删的死代码、可合并的辅助函数。

# 自审 + 安全
/security-review
对本 Task 的 diff 做安全审查；任何 high/critical 必须修。

# Code review（自动）
/requesting-code-review
把本 Task 的 diff 提交给一个新 subagent 做严格 review，模拟资深工程师。
/receiving-code-review
按 review 反馈实施；二次 verification。

# 合并
/finishing-a-development-branch
fast-forward merge 到 main，删除 worktree，更新 PROGRESS.md 与 MASTER_PLAN.md 复选框。
```

### Wave 1 DoD
- 所有 1.1–1.11 复选框打勾。
- `npm test` 全绿，覆盖率报告中 routes/* 行覆盖 ≥ 80%。
- `npm run migrate` 可以从空数据库重建。
- `curl -X POST /api/auth/login` 在错误密码下返回结构化 JSON 错误且不暴露细节；正确密码返回 token。
- 速率限制：在 1 分钟内连发 100 次 `/api/auth/login` 触发 429。
- `git log --oneline main` 看到 1.1–1.10 各自一个 squash commit。

---

## §5  Wave 2 — 模块补全（**并行** 3 agents / ~6–12h）

> 听力 / 口语 / 设置三个模块互不依赖；用并行 agents 大幅压缩时间。

### 5.1 派发指令
```text
/dispatching-parallel-agents
启动 3 个 subagent，各自占独立 worktree：

Agent A — 听力模块
- worktree: ../wt-listening
- 入口：/writing-plans 基于 MASTER_PLAN.md §Wave2.Listening
- 范围：完整实现 app/pages/ListeningPage.jsx（参考 screens/Listening.jsx 设计），后端 server/src/routes/listening.js
- 必含：剧集列表、播放器（HTML5 audio + Web Speech 朗读备选）、逐句听写（输入框 + 校对）、变速 / 循环 / 锚点跳转、完成后写 study_sessions
- 测试：listening.test.js（路由）+ ListeningPage.test.jsx（jsdom + React Testing Library 引入）

Agent B — 口语模块
- worktree: ../wt-speaking
- 范围：app/pages/SpeakingPage.jsx + server/src/routes/speaking.js + server/src/lib/ai.js 扩展（角色扮演 prompt + 评分 prompt）
- 必含：场景列表 + 单场景对话（Web Speech API SR，降级到文字输入）、AI 回复、发音/流利度/用词/完整度评分、会话结束写 study_sessions
- 注意：浏览器 SR 不可用时给清晰降级提示

Agent C — 设置模块
- worktree: ../wt-settings
- 范围：app/pages/SettingsPage.jsx 完整化 + server/src/routes/settings.js + GDPR 导出
- 必含：账号区（改名/改密/删除）、学习目标（每日新词/分钟）、AI 提供商切换（前端只显示是否已配置，不显示 key）、外观（深色模式/字号）、声音（默认语速/口音）、数据（导出 JSON / 导出 Anki / 删除全部数据）
- 必含：删除账号 = 软删除 + 30 天 cron 标记

每个 agent 必须独立走完：
  brainstorming（可选） → writing-plans → executing-plans + TDD → verification → simplify → security-review → requesting-code-review → receiving-code-review

完成后主 agent 串行合并：A → B → C（每次合并后跑全量 npm test 与 lint，红则停下修复）。
```

### 5.2 主线监控循环
```text
/loop
每 10 分钟：
- 检查三个 worktree 的 git log 与最近改动文件时间
- 检查是否有 BLOCKERS.md 新增内容
- 把进度追加到 PROGRESS.md
当三个 agent 都报告完成或卡住 ≥ 3 次重试，结束循环并进入合并阶段。
```

### Wave 2 DoD
- 三个模块路由全绿，前端页面 happy path 手测通过（脚本化：用 puppeteer 或 playwright 跑核心交互）。
- 数据库新表：`listening_sessions`、`speaking_sessions`、`account_deletion_queue` 已迁移。
- 设置页：导出 JSON 文件能正常下载并通过 `node -e "JSON.parse(require('fs').readFileSync('export.json'))"` 校验。
- 每个模块新增 ≥ 8 个测试用例。
- 三个 PR 全部 squash 合并到 main，MASTER_PLAN.md 对应复选框打勾。

---

## §6  Wave 3 — 跨切面（**并行** 4 agents / ~6–10h）

| Agent | 范围 |
|---|---|
| D · 收藏 | favorites 表 + 路由 + 词汇/文章/错题三处 UI 加心形按钮 + Sidebar"收藏"页 |
| E · Anki & 引导 | `.apkg` 导出（genanki-js 或 csv 双轨）+ 首次登录引导（3 步 modal）|
| F · 深色模式 & 响应式 | tokens.css 扩展 dark 变体 + `prefers-color-scheme` + 用户覆盖；所有页面 ≤ 768px 适配 |
| G · PWA & i18n 骨架 | manifest.json + service worker（壳缓存 + API stale-while-revalidate）+ i18n 提取（zh/en 两份 messages.json，框架就位即可，不强制翻译完）|

### 6.1 派发
```text
/dispatching-parallel-agents
启动 4 个 subagent，每个独立 worktree。指令模板与 §5.1 相同，范围替换为上表。

约束：
- Agent F 改 tokens.css 必须保证 Wave 1/Wave 2 的视觉回归通过（启动前先 npx playwright snapshot baseline）。
- Agent G 的 service worker 必须有 skipWaiting/clientsClaim + 版本号控制（避免缓存死锁）。
- 任一 agent 触碰到 tokens.css 都要给 Agent F 留 merge marker，最后由 F 合并。

完成后串行合并顺序：D → E → G → F（F 最后做视觉一致性收口）。
```

### 6.2 监控
同 §5.2 的 `/loop` 模式，间隔 10 分钟。

### Wave 3 DoD
- 收藏按钮在词汇 / 文章 / 错题三处可用，新建"收藏"页可见聚合。
- 设置页"导出 Anki"下载到 `.apkg` 或 `.csv`，文件能被 Anki Desktop 导入（这一步可用 `unzip -l` 检查 apkg 结构）。
- 首次登录用户走完 3 步引导后 dashboard 不再触发引导。
- 切换深色模式视觉无破绽（截图对比脚本）。
- iPhone 12 viewport（390×844）下，Dashboard / Vocab / Reading / Settings 无横向滚动。
- `chrome://inspect/` 看到 service worker active；离线刷新可见已访问页面壳。
- `app/i18n.js` 存在，`messages.zh.json` 至少覆盖 80% 字面量（不要求 en 翻译，留 TODO 即可）。

---

## §7  Wave 4 — 性能 & 打磨（串行 / ~2–4h）

```text
/simplify
全仓库扫描：
- 死代码、重复组件、可合并的工具函数
- screens/ 与 app/pages/ 的视觉漂移（若有）
- 同一段 fetch / 状态机重复出现 ≥ 3 次的，抽公共 hook
- API 客户端 retry / debounce / cancel 是否齐全
产出 SIMPLIFY_NOTES.md 与对应 patch。
```

```text
/brainstorming
性能预算：
- 首屏 LCP < 2.5s
- 路由切换 < 200ms
- API 接口 p95 < 300ms（本地）
- 静态资源总大小 < 1.5 MB（gzip 前）
找出当前距离预算最远的 3 项，写到 PERF_PLAN.md。
```

```text
/writing-plans
基于 PERF_PLAN.md 写实施计划，常见手段：
- 路由级 React.lazy / 动态 <script>
- localStorage 缓存 /api/me 与统计
- 数据库索引（user_words(user_id, next_review_at), articles(level), mistakes(user_id, category)）
- 静态资源 Cache-Control: immutable
- AI 调用并发去重（同 word 同时多次请求只发一次）
```

```text
/executing-plans + /test-driven-development
性能优化每条改动都要有"前后对比数据"（autocannon 或 lighthouse CI）。
```

```text
/security-review
第二轮安全审查，重点：
- 越权（横向：用户 A 能否访问用户 B 的 word/article/mistake/favorite）
- 注入（自由文本字段 → SQL / HTML / prompt injection）
- 速率限制有效性（绕过尝试）
- 文件上传（如有）路径穿越
```

**Wave 4 DoD**：
- Lighthouse Performance ≥ 85（local desktop preset）。
- 全部新增索引列入迁移文件。
- SIMPLIFY_NOTES.md 列出至少 10 项裁剪 / 抽象。
- 第二轮 security-review 0 high / 0 critical。

---

## §8  Wave 5 — 完整测试金字塔（~4–6h）

> 这一波不是写新功能，而是**把所有东西测完**。

### 8.1 单元 & 集成（已有基础，补齐）
```text
/test-driven-development
针对覆盖率不足 ≥ 90% 的模块（按 npx vitest --coverage 报告）逐文件补测试。
重点：listening.js / speaking.js / settings.js / favorites.js / migrations 入口 / 输入校验 schema。
```

### 8.2 前端组件测试
```text
/writing-plans
计划：引入 vitest + @testing-library/react + jsdom（仅测试用，不进生产 bundle）。
对 14 个共享组件（UI.jsx）和 12 个 page 写 smoke 测试（render 不抛错 + 关键交互）。
```

### 8.3 E2E
```text
/writing-plans
计划：引入 Playwright，配置 webServer 自动启动 server，使用 baseURL=http://localhost:5000。
脚本覆盖：
[Happy] 注册 → 登录 → Dashboard 显示 → 加单词 → 复习一次 → 看到统计变化 → 登出
[Happy] 登录 demo → 阅读列表 → 打开文章 → 标记单词 → 返回
[Happy] 登录 → 写作 → 提交 → AI 批改返回（mock AI 端点）
[Happy] 听力 → 播放 → 听写一条 → 提交得分
[Happy] 口语 → 进入场景 → 文字输入降级 → AI 回复 → 评分
[Happy] 设置 → 切换深色 → 导出 JSON
[Happy] 收藏 → 加心 → 收藏页可见
[Error] 错误密码登录 → 提示且不跳转
[Error] AI 未配置时调 /api/ai/* → 友好降级
[Error] 网络断开（模拟）后路由切换 → ErrorState + 重试
[Error] 401 token 过期 → 自动跳登录
[Error] 速率限制触发 → 显示限流提示
```

```text
/executing-plans
按上面计划实现 e2e/ 目录，CI 友好配置（headless）。AI 接口 mock 用 MSW 或 Playwright route.fulfill()。
```

### 8.4 性能 / 负载 / 可访问性
```text
/executing-plans
- autocannon 跑 /api/words?limit=20，1000 req @ 20 并发，记录 p50/p95/p99 → PERF_REPORT.md
- @axe-core/playwright 跑 12 个页面，0 critical / 0 serious → A11Y_REPORT.md
- 视觉回归：Playwright snapshot 12 个页面浅/深双主题 → snapshots/
```

### 8.5 测试 DoD
- 全量 `npm test` 全绿。
- 覆盖率：总行覆盖 ≥ 80%，关键模块 ≥ 90%。
- Playwright：12 个 E2E 全绿。
- PERF_REPORT.md / A11Y_REPORT.md 落盘且达到 §1 指标。

---

## §9  Wave 6 — 发布门（~1–2h）

### 9.1 文档闭环
```text
/writing-plans
产出三份发布文档：
- RUNBOOK.md（启停、迁移、备份、回滚、常见故障 5 条）
- CHANGELOG.md（Keep a Changelog 格式，列出 Wave 1–5 的 feat/fix/refactor）
- RELEASE_NOTES_v1.0.0.md（面向用户的"我们带来了什么"）
更新 ARCHITECTURE.md 的"已实现功能清单"和"待实现"。
```

### 9.2 最终安全 + Code Review
```text
/security-review
第三轮全量。
/requesting-code-review
对 main..baseline 的完整 diff 做"上线前评审"，给出 must-fix / nice-to-have。
/receiving-code-review
处理所有 must-fix；nice-to-have 写入 BACKLOG.md。
```

### 9.3 版本与构建签名
```text
/executing-plans
- 把 package.json 升到 1.0.0
- 注入构建 sha：在启动时把 git rev-parse HEAD 写到 server/src/build-info.js
- 设置页"关于"显示版本 + sha
- 生成 SBOM：npx @cyclonedx/cyclonedx-npm --output-file sbom.json
```

### 9.4 完成
```text
/finishing-a-development-branch
把所有 wt-* worktree 删除；确认 main 干净；打 tag v1.0.0。
```

### 9.5 交付报告
```text
按 AUTOMATION_PLAYBOOK.md §B 验收清单逐项 self-check。
产出 RELEASE_REPORT.md：
- 每一项 ✅/❌ + 证据（命令输出 / 文件路径 / 截图链接）
- 全部 ✅ 则结束运行；否则进入修复循环并重新 verification。
```

---

## §A  恢复指令 & 常见卡点

### A.1 换会话续作
原会话上下文过满时，新开会话并粘贴：
````text
你是接力 agent，继续执行 AUTOMATION_PLAYBOOK.md 定义的自治流程。
- 读取 PROGRESS.md 最后 50 行，定位上一会话停在哪
- 读取 MASTER_PLAN.md 未打勾的下一个 Task
- 读取 BLOCKERS.md 如有，先处理
- 严格遵守主提示词的 10 条元规则
继续执行。
````

### A.2 测试卡死
```text
/systematic-debugging
- 跑 npm test 看具体失败用例
- 二分法定位（git bisect 如已跨多次提交）
- 修复后必须新增一个回归用例，避免再栽同一坑
- 修完跑 /verification-before-completion
```

### A.3 合并冲突
```text
/systematic-debugging
- 列出冲突文件
- 优先保留更晚改动的语义，但所有冲突都要让我（assistant）显式标注解决方案
- 合并后跑全量 npm test + e2e smoke
- 不通过则 git merge --abort，回到 worktree 内继续局部修复
```

### A.4 AI 接口降级
- AI key 未配置或返回错误时，**前端不要白屏**：所有 /api/ai/* 调用必须用 try/catch 包，并在 UI 显示 ErrorState + "AI 暂不可用" + 重试按钮。
- 测试套件里所有 AI 调用必须 mock，不连真接口。

### A.5 卡点 ≥ 3 次重试
- 写到 BLOCKERS.md：时间、Wave/Task、尝试过的方案、当前错误、建议下一步。
- 跳过此 Task 继续；最后阶段统一回头处理。
- 不允许"先合并一个不完整的实现"。

---

## §B  交付前验收清单 — 全部 ✅ 才算完成

复制下面这份清单，主提示词在 §9.5 会要求逐条 self-check。

```text
[ ] git log --oneline main 显示 Wave 1–6 全部 commit，无残留 wt-* 工作区
[ ] git tag 包含 v1.0.0
[ ] npm test 全绿，覆盖率（总行）≥ 80%，关键模块 ≥ 90%
[ ] npm run lint 0 error；npm run typecheck 0 error（如启用 checkJs）
[ ] npm run migrate 在空数据库可重建
[ ] 12 条 Playwright E2E 全绿
[ ] A11Y_REPORT.md 0 critical / 0 serious
[ ] PERF_REPORT.md 满足 §1.1 性能预算
[ ] 三轮 /security-review 0 high / 0 critical
[ ] 听力 / 口语 / 设置 / 收藏 / Anki / 引导 / 深色 / 响应式 / PWA / i18n 骨架均可用
[ ] 设置页 GDPR 导出 / 删除账号可用
[ ] /api/health 与 /api/ready 返回正确状态
[ ] CHANGELOG.md / RUNBOOK.md / RELEASE_NOTES_v1.0.0.md / RELEASE_REPORT.md 齐备
[ ] .env.example 列全所有变量
[ ] package.json version=1.0.0；设置页"关于"显示版本 + sha
[ ] sbom.json 已生成
[ ] BLOCKERS.md 为空，或所有阻塞项都有结论
[ ] AUTOMATION_PLAYBOOK.md / MASTER_PLAN.md 全部复选框打勾
[ ] 浏览器 DevTools 全程无 console error 跑完一遍：注册 → 登录 → 加词 → 复习 → 登出
[ ] 部署新版本后旧浏览器普通刷新（非 hard refresh）能看到新内容
[ ] npm run dev 与 npm run build && npm start 行为完全一致（同一组手测脚本两边跑结果一致）
```

---

## 附录 C  Superpowers 技能调用速查（给 Claude 自己看）

| 阶段动作 | 调用顺序 |
|---|---|
| 任何新功能 | brainstorming → writing-plans → using-git-worktrees → test-driven-development → executing-plans / subagent-driven-development → verification-before-completion → simplify → security-review → requesting-code-review → receiving-code-review → finishing-a-development-branch |
| 并行多模块 | dispatching-parallel-agents（在每个 agent 内部仍走上面那条链）+ 主线 loop 监控 |
| 修 bug | systematic-debugging → test-driven-development（写回归）→ executing-plans → verification |
| 减少打断 | update-config + fewer-permission-prompts（仅 §2 阶段做一次） |
| 调 Anthropic SDK | claude-api（凡是 server/src/lib/ai.js 涉及 Claude 路径都先看一遍） |
| 写技能 / 修剧本 | writing-skills（如需迭代本剧本） |

---

> 本剧本本身是 **可演化** 的。当 Wave 0 的 GAP 分析发现 §1 没覆盖到的差距时，先更新 §1 与 §B，再继续 Wave 1+。变更 commit message 用 `docs(playbook): ...`。
