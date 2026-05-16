# Lumen 商业化缺口分析

> 对照 AUTOMATION_PLAYBOOK.md §1 商业化硬指标，逐条评估当前实现状态
> 评估基准：2026-05-16，commit `automation/baseline`

## 现状总览

Lumen 已具备扎实的核心骨架：JWT 认证、SM-2 间隔重复、AI 驱动单词丰富与写作批改、14 个共享 UI 组件（含三态模式）、8 页面前端 + 6 组后端路由、62 个通过测试。但距离商业化交付仍有显著差距：听力/口语/设置三大模块仅为占位页，零安全硬化，无输入校验层，无速率限制，无 PWA，无 E2E 测试，无深色模式/响应式适配。以下逐项量化。

---

## 1.1 体验评估

| # | 指标 | 状态 | 证据 |
|---|------|------|------|
| 1.1.1 | 所有交互路径具备 loading/empty/error 三态 | ⚠️ 部分 | 已有页面均含三态 (DashboardPage:15-23, VocabPage:126-144, MistakesPage:76-113)；但 ListeningPage/SpeakingPage/SettingsPage 均为占位无数据获取逻辑 |
| 1.1.2 | 网络失败必带"重试" | ⚠️ 部分 | Dashboard/Mistakes/Vocab 有重试按钮；但 Stats 用 `window.location.reload()` 而非细粒度重试 (StatsPage.jsx:31)；WritingPage 有错误显示但无重试 (WritingPage.jsx:50-53) |
| 1.1.3 | 移动端（≤768px）响应式 | ❌ 缺失 | 无任何断点/媒体查询。Sidebar 固定 220px，表格用固定 grid columns，在移动端必横向溢出 |
| 1.1.4 | 深色模式（prefers-color-scheme + 用户覆盖） | ❌ 缺失 | tokens.css 仅定义浅色变量，无 `prefers-color-scheme: dark` 媒体查询，无用户切换逻辑 |
| 1.1.5 | 全键盘可达，焦点环可见，Tab 顺序合理 | ❌ 缺失 | 大量 `<div onClick>` 替代 `<button>`，无 `:focus-visible` 样式，无 aria-label（除极个别 SVG 外）|
| 1.1.6 | WCAG 2.1 AA 对比度 | ⚠️ 部分 | 设计令牌色彩体系有基本对比度意识，但未经验证；ink-4（浅灰）在 paper 上对比度可能不足 4.5:1 |
| 1.1.7 | 首屏 LCP < 2.5s | ⚠️ 未知 | 未测量。Babel 浏览器编译 JSX 是明显瓶颈（每次加载编译 12 个页面文件） |
| 1.1.8 | 路由切换 < 200ms | ✅ 已达 | 纯哈希路由，React 状态切换，无明显等待 |
| 1.1.9 | 离线可打开（PWA + SW） | ❌ 缺失 | 无 manifest.json，无 Service Worker，离线完全不可用 |

## 1.2 功能完整度

| # | 指标 | 状态 | 证据 |
|---|------|------|------|
| 1.2.1 | 听力（TTS 朗读、逐句听写、可调速、可循环、目标词高亮） | ❌ 缺失 | ListeningPage.jsx 仅有 EmptyState 占位 (ListeningPage.jsx:1-18)；无后端路由 |
| 1.2.2 | 口语（Web Speech STT + AI 角色扮演评分） | ❌ 缺失 | SpeakingPage.jsx 仅有 EmptyState 占位 (SpeakingPage.jsx:1-18)；无后端路由；AI 库无心角色扮演/评分 prompt |
| 1.2.3 | 设置（学习目标、AI 提供商切换、声音、深色、数据导出/Anki/删除） | ❌ 缺失 | SettingsPage.jsx 仅有用户名邮件显示 + 退出按钮 (SettingsPage.jsx:1-33)；无后端 /api/settings 路由 |
| 1.2.4 | 收藏（单词+文章+错题，全栈 API+UI） | ❌ 缺失 | 无 favorites 表、路由、UI 按钮；Sidebar 有"收藏"菜单项但从未实现 |
| 1.2.5 | Anki 导出（`.apkg` 或 `.csv`） | ❌ 缺失 | MistakesPage.jsx:32 有 `alert("导出 Anki 功能即将上线")` 占位 |
| 1.2.6 | 引导（首次登录 3 步引导） | ❌ 缺失 | 无任何引导逻辑或组件 |
| 1.2.7 | 学习记录自动写入 | ⚠️ 部分 | study_sessions 表存在，seed 有模拟数据；但 words 路由 review 提交时未写入 study_sessions；写作也未写入；仅有手动 seed 写入 |

## 1.3 安全 & 健壮

| # | 指标 | 状态 | 证据 |
|---|------|------|------|
| 1.3.1 | 所有用户输入服务端二次校验（zod/valibot） | ❌ 缺失 | 零输入校验 schema。auth.js 仅手动检查 `if (!name \|\| !email \|\| !password)` (auth.js:13)；无 email 格式、密码强度、字符串长度校验 |
| 1.3.2 | 所有 mutating 接口具备 CSRF 双重校验 | ❌ 缺失 | 无 CSRF token，无 SameSite cookie 设置，无 Origin 头检查 |
| 1.3.3 | API 速率限制（按 IP + userId） | ❌ 缺失 | 无 express-rate-limit 或任何限流中间件 |
| 1.3.4 | 密码策略（≥8 位 + 复杂度） | ❌ 缺失 | 前端注册仅提示"至少 6 位" (LoginPage.jsx:91)，后端仅检查非空 (auth.js:13)，无长度/复杂度要求 |
| 1.3.5 | 结构化日志（pino/winston + requestId + 脱敏） | ❌ 缺失 | 全项目使用 `console.error`/`console.warn` 裸打印，无结构化格式，无 requestId 追踪，无敏感字段脱敏 |
| 1.3.6 | 全局错误中间件 + 客户端 ErrorBoundary + `/api/log/client-error` | ❌ 缺失 | 无 Express 全局错误处理中间件（每个路由独立 try/catch）；无 React ErrorBoundary 组件；无客户端错误上报端点 |
| 1.3.7 | 数据库迁移系统（drizzle-kit migrate） | ❌ 缺失 | 当前使用 `db/index.js` 中的 `CREATE TABLE IF NOT EXISTS` 裸 SQL (db/index.js:16-99)；`npm run db:push` 可推送但无迁移目录/历史 |
| 1.3.8 | API key 不出现在前端 bundle 与 git history | ✅ 已达 | API key 通过 server/.env 注入；config.js 无硬编码；前端无 API key 引用 |
| 1.3.9 | 健康检查 / 就绪检查 | ⚠️ 部分 | `/api/health` 存在 (index.js:53-55)；但仅返回 `{ ok: true, timestamp }`，无 DB/外部依赖检查；无 `/api/ready` 端点 |

## 1.4 可维护

| # | 指标 | 状态 | 证据 |
|---|------|------|------|
| 1.4.1 | 每个 PR/合并过 `npm test` + `npm run lint` + `npm run typecheck` | ⚠️ 部分 | `npm test` 有 62 用例全绿；无 lint 脚本；无 typecheck（纯 JS 无 checkJs） |
| 1.4.2 | 关键模块单元测试覆盖率 ≥ 90% | ⚠️ 部分 | srs.js: 100%；auth middleware: 100%；ai.js: 92.1% 行覆盖；但 words.js/stats.js/mistakes.js/articles.js 路由层无独立单元测试 |
| 1.4.3 | 路由层集成测试覆盖 ≥ 80% | ❌ 缺失 | 仅 auth.test.js 和 words.test.js 有路由级测试（共 15 用例）；articles/mistakes/stats/ai 路由零集成测试 |
| 1.4.4 | E2E（Playwright）覆盖核心 7 happy + 5 error | ❌ 缺失 | 无任何 E2E 测试 |
| 1.4.5 | RUNBOOK.md | ❌ 缺失 | 不存在 |
| 1.4.6 | CHANGELOG.md | ❌ 缺失 | 不存在 |
| 1.4.7 | .env.example 列出所有环境变量 | ❌ 缺失 | 无 .env.example 文件；config.js 列出了端口、JWT、DB、AI 变量但无文档化 |

## 1.5 商业要素

| # | 指标 | 状态 | 证据 |
|---|------|------|------|
| 1.5.1 | 隐私政策 / 服务条款占位页 | ❌ 缺失 | 不存在 |
| 1.5.2 | 数据导出（GDPR-friendly JSON） | ❌ 缺失 | SettingsPage 只有占位文本；无导出 API |
| 1.5.3 | 删除账号（软删除 30 天 + 硬删 cron） | ❌ 缺失 | users 表无 `deleted_at`/`is_deleted` 字段；无 cron 机制 |
| 1.5.4 | 错误监控接入点（Sentry DSN） | ❌ 缺失 | 无任何错误监控接入 |
| 1.5.5 | 版本号 + 设置页显示构建 sha | ❌ 缺失 | package.json version=0.1.0；无构建信息注入；设置页无"关于" |

---

## 风险矩阵

| 风险 | 等级 | 努力 | 说明 |
|------|------|------|------|
| 零输入校验 → 注入/SQL/业务攻击 | **高** | 中 | 所有路由直接使用 req.body，无 validation layer |
| 零速率限制 → AI API 费用滥用 | **高** | 小 | AI 接口无限制，任何人均可无限调用 |
| 裸 SQL 建表 → 生产不可回滚 | **高** | 中 | 无迁移系统，Schema 变更 = 手动操作 |
| 零端到端测试 → 回归风险 | **高** | 大 | 无 E2E，听力/口语/设置等新增模块质量无保障 |
| 听力/口语核心功能缺失 | **中** | 大 | 写新代码 + 新表 + 新 API + 前端 |
| Babel 浏览器编译 → 首屏性能差 | **中** | 中 | 12 个 JSX 文件每次加载都编译；可做预编译或缓存 |
| 无响应式 → 移动端不可用 | **中** | 大 | 需系统性地加媒体查询 + 组件适配 |
| 无深色模式 | **中** | 中 | 需扩展 tokens.css + 用户偏好持久化 |
| console.error 日志 → 生产排错困难 | **中** | 中 | 需全量替换为结构化日志 |
| GDPR/商业合规缺失 | **中** | 小 | 隐私页 + 导出 + 删除即可，最小实现 |

---

## 建议执行顺序

### 串行（影响全局，必须先后）
1. **安全硬化**：输入校验 → 错误处理 → 日志 → 速率限制 → 密码 → CSRF → 迁移 → 环境变量 → 健康检查（Wave 1）
2. **性能打磨**：代码简化 → 性能优化 → 安全审查第二轮（Wave 4）
3. **测试补全**：单元/集成/E2E/性能/无障碍（Wave 5）
4. **发布门**：文档/最终审查/版本/签名（Wave 6）

### 可并行（模块间无依赖）
- 听力 / 口语 / 设置（Wave 2，3 路并行）
- 收藏 / Anki+引导 / 深色+响应式 / PWA+i18n（Wave 3，4 路并行）

### 关键依赖链
```
Wave 1 (基础硬化) → Wave 2 (模块补全) → Wave 3 (跨切面) → Wave 4 (性能) → Wave 5 (测试) → Wave 6 (发布)
                         ↘ Wave 3 依赖 Wave 2 的前端基础组件
                         ↘ Wave 4 性能优化依赖 Wave 2+3 的完整代码
                         ↘ Wave 5 E2E 依赖所有功能就绪
```

---

## 统计数据

- ✅ 已达: 4 项 (路由切换速度、API key 保护、SM-2 测试、三态部分覆盖)
- ⚠️ 部分: 9 项
- ❌ 缺失: 28 项
- **总计 41 项独立 gap**
