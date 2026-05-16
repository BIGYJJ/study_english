# Lumen 商业化 · 主实施计划

> 基于 COMMERCIAL_GAP_ANALYSIS.md（41 gaps），按 AUTOMATION_PLAYBOOK.md Wave 1–6 拆分
> 最后更新：2026-05-16

---

## 全局甘特草图

```
Wave 0  ██░░░░░░░░░░░░░░ (done: gap analysis + this plan)
Wave 1  ████░░░░░░░░░░░░ (串行, ~4–8h)
Wave 2  ░░░░████████░░░░ (并行 3 agents, ~6–12h)
Wave 3  ░░░░░░░░░░██████ (并行 4 agents, ~6–10h)
Wave 4  ░░░░░░░░░░░░░░██ (串行, ~2–4h)
Wave 5  ░░░░░░░░░░░░░░░█ (串行+并行, ~4–6h)
Wave 6  ░░░░░░░░░░░░░░░░ (串行, ~1–2h)
Total   ████████████████ (~23–42h machine time)
```

**依赖链**: Wave 1 → Wave 2 → Wave 3 → Wave 4 → Wave 5 → Wave 6

---

## Wave 0 — 发现与主计划（一次性）

| # | Task | 依赖 | 估时 | 并行 | Owner | AC |
|---|------|------|------|------|------|-----|
| 0.1 | COMMERCIAL_GAP_ANALYSIS.md | - | 30m | 串行 | brainstorming | ≥30 gaps 列出，含文件:行证据 |
| 0.2 | MASTER_PLAN.md | 0.1 | 20m | 串行 | writing-plans | ≥25 tasks，每个有 owner skill |

- [ ] 0.1 COMMERCIAL_GAP_ANALYSIS.md
- [x] 0.2 MASTER_PLAN.md ← 当前

---

## Wave 1 — 基础硬化（串行/~4–8h）

> 所有 Task 影响全局，必须串行。通过 worktree 隔离 + TDD 循环 + 审查链。

| # | Task | 依赖 | 估时 | 技能链 | AC |
|---|------|------|------|--------|-----|
| 1.1 | 输入校验层（zod schema 覆盖所有 mutating 路由） | - | 60m | TDD→executing-plans→verification | 所有 POST/PUT/DELETE 路由经 zod 校验；非法输入返回 400 |
| 1.2 | 全局错误中间件 + 客户端 ErrorBoundary + `/api/log/client-error` | 1.1 | 45m | TDD→executing-plans→verification | Express 全局 error handler 捕获未处理异常；React ErrorBoundary 渲染降级 UI 并上报 |
| 1.3 | 结构化日志（pino + requestId + 脱敏） | 1.2 | 30m | executing-plans→verification | 所有 console.* 替换为 pino；每请求带 requestId；password/token/key 字段自动脱敏 |
| 1.4 | 速率限制（express-rate-limit + AI 接口独立桶） | 1.3 | 30m | TDD→executing-plans→verification | `/api/auth/login` 1分钟100次触发 429；`/api/ai/*` 独立更严格限额 |
| 1.5 | 密码策略 + bcrypt 轮次升级（10→12） | - | 20m | TDD→executing-plans→verification | 注册要求 ≥8 位+字母+数字；登录用 bcrypt 12 rounds |
| 1.6 | Origin/CSRF 防御（SameSite=Strict + Origin 白名单） | - | 30m | TDD→executing-plans→verification | 所有 mutating 请求验证 Origin/Referer；CORS 限制为已知 origin |
| 1.7 | 数据库迁移系统（drizzle-kit + migrations/ + npm run migrate） | - | 40m | executing-plans→verification | `npm run migrate` 从空库重建完整 schema；移除 `createTables()` 裸 SQL |
| 1.8 | `.env.example` + 环境变量校验加强 | 1.3 | 15m | executing-plans | `.env.example` 列出所有 12+ 变量并附中文说明；缺失必需变量拒绝启动 |
| 1.9 | 健康检查升级 `/api/health` + 新增 `/api/ready` | 1.3 | 20m | TDD→verification | `/api/health` 含 uptime+DB状态；`/api/ready` 含 DB ping + AI provider ping |
| 1.10 | 安全审查（首次） | 1.1–1.9 | 30m | security-review | 0 high / 0 critical |
| 1.11 | 合并到 main | 1.10 | 10m | finishing-a-development-branch | 所有 Task squash merge 到 main；MASTER_PLAN.md 复选框打勾 |

- [x] 1.1 输入校验层
- [x] 1.2 全局错误中间件 + 客户端 ErrorBoundary
- [x] 1.3 结构化日志
- [x] 1.4 速率限制
- [x] 1.5 密码策略 + bcrypt 升级
- [x] 1.6 Origin/CSRF 防御
- [x] 1.7 数据库迁移系统
- [x] 1.8 .env.example + 环境变量校验加强
- [x] 1.9 健康检查升级
- [ ] 1.10 安全审查（首次）
- [ ] 1.11 合并

---

## Wave 2 — 模块补全（并行 3 agents/~6–12h）

> 听力 / 口语 / 设置三个模块互不依赖；通过 dispatching-parallel-agents 并行推进。

### Agent A — 听力模块

| # | Task | 依赖 | 估时 | AC |
|---|------|------|------|-----|
| 2A.1 | 后端路由 `server/src/routes/listening.js` | - | 60m | GET episodes 列表 + POST submit dictation + POST record session |
| 2A.2 | 数据库表 `listening_episodes` + `listening_dictations` | - | 20m | drizzle-kit 迁移文件；含 episode title/audio_url/transcript/level |
| 2A.3 | 前端 `app/pages/ListeningPage.jsx` 完整实现 | 2A.1 | 90m | 剧集列表→播放器（HTML5 audio + Web Speech TTS 备选）→逐句听写→变速/循环/锚点→完成后写 study_sessions |
| 2A.4 | 测试：路由集成 + 前端 smoke | 2A.1–3 | 30m | ≥8 测试用例（路由 CRUD + 前端渲染） |
| 2A.5 | simplify + security-review + code-review 链 | 2A.4 | 30m | 0 high / 0 critical |

### Agent B — 口语模块

| # | Task | 依赖 | 估时 | AC |
|---|------|------|------|-----|
| 2B.1 | AI 扩展 `server/src/lib/ai.js`（角色扮演 + 评分 prompt） | - | 30m | `startRoleplay()` 和 `scoreSpeech()` 两函数；含 prompt 模板 |
| 2B.2 | 后端路由 `server/src/routes/speaking.js` | 2B.1 | 45m | GET scenarios + POST start-session + POST send-message + POST end-session |
| 2B.3 | 数据库表 `speaking_scenarios` + `speaking_sessions` | - | 15m | drizzle-kit 迁移；含 scenario title/context_prompt/level |
| 2B.4 | 前端 `app/pages/SpeakingPage.jsx` 完整实现 | 2B.2 | 90m | 场景列表→对话界面→Web Speech SR（降级文字输入）→AI 回复→评分→写 study_sessions |
| 2B.5 | 测试：路由集成 + 前端 smoke | 2B.2–4 | 30m | ≥8 测试用例 |
| 2B.6 | simplify + security-review + code-review 链 | 2B.5 | 30m | 0 high / 0 critical |

### Agent C — 设置模块

| # | Task | 依赖 | 估时 | AC |
|---|------|------|------|-----|
| 2C.1 | 后端路由 `server/src/routes/settings.js` | - | 60m | GET/PUT profile + PUT ai-provider + PUT appearance + GET export-json + POST export-anki + DELETE account（软删除） |
| 2C.2 | 数据库表 `account_deletion_queue` + 扩展 users 表（软删除） | - | 20m | drizzle-kit 迁移；users 加 `deleted_at` 列 |
| 2C.3 | Anki 导出 `server/src/lib/anki-export.js` | - | 30m | CSV 格式导出（含 word/definition/phonetic/pos）；`.apkg` 用 genanki-js 或结构 zip |
| 2C.4 | 前端 `app/pages/SettingsPage.jsx` 完整实现 | 2C.1 | 90m | 账号区（改名/改密/删除确认）→学习目标→AI 提供商→外观（深色/字号）→声音→数据（导出 JSON/Anki/删除全部）→隐私链接 |
| 2C.5 | 测试：路由集成 + 前端 smoke | 2C.1–4 | 30m | ≥8 测试用例；导出 JSON 可被 `JSON.parse` 校验 |
| 2C.6 | simplify + security-review + code-review 链 | 2C.5 | 30m | 0 high / 0 critical |

### 合并（主线串行）

| # | Task | 依赖 | AC |
|---|------|------|-----|
| 2M.1 | 合并 Agent A（听力）→ main | 2A.5 | 全量 npm test 绿 |
| 2M.2 | 合并 Agent B（口语）→ main | 2M.1, 2B.6 | 全量 npm test 绿 |
| 2M.3 | 合并 Agent C（设置）→ main | 2M.2, 2C.6 | 全量 npm test 绿；MASTER_PLAN.md 复选框打勾 |

- [x] 2A.1–5 听力模块全部
- [x] 2B.1–6 口语模块全部
- [x] 2C.1–6 设置模块全部
- [x] 2M.1–3 合并完成

---

## Wave 3 — 跨切面（并行 4 agents/~6–10h）

> 收藏 / Anki+引导 / 深色+响应式 / PWA+i18n 四路并行。

### Agent D — 收藏

| # | Task | AC |
|---|------|-----|
| 3D.1 | 数据库表 `favorites`（user_id, item_type, item_id, created_at） | drizzle-kit 迁移 |
| 3D.2 | 后端路由 `server/src/routes/favorites.js`（GET list + POST toggle + DELETE） | 按 type=word/article/mistake 筛选 |
| 3D.3 | 前端：词汇/文章/错题三处加心形按钮 + Sidebar"收藏"页 | 心形按钮 toggle；收藏页聚合展示 |
| 3D.4 | 测试 + simplify + review 链 | ≥6 测试用例 |

### Agent E — Anki & 引导

| # | Task | AC |
|---|------|-----|
| 3E.1 | Anki `.apkg` 导出（zip 内 SQLite）或 CSV 双轨 | 文件可下载；`unzip -l` 检查结构 |
| 3E.2 | 前端：SettingsPage Anki 导出按钮调用 3E.1 | 下载触发；成功/失败 toast |
| 3E.3 | 首次登录引导（3 步 Modal：设目标→选兴趣→加种子词） | 引导完成后不再触发；进度存 localStorage |
| 3E.4 | 引导状态持久化（users 表加 `onboarding_done` 或 localStorage） | 刷新不重置 |
| 3E.5 | 测试 + simplify + review 链 | ≥6 测试用例 |

### Agent F — 深色模式 & 响应式

| # | Task | AC |
|---|------|-----|
| 3F.1 | tokens.css 扩展 `prefers-color-scheme: dark` 变体 | 颜色变量双主题完整 |
| 3F.2 | 用户深色模式覆盖（SettingsPage toggle + localStorage + `<html data-theme>`） | prefers-color-scheme 优先；用户选择覆盖 |
| 3F.3 | 响应式：所有页面 ≤768px 适配 | Sidebar→bottom nav 或 hamburger；grid→stack；表格→卡片 |
| 3F.4 | 视觉回归：npx playwright snapshot baseline 浅/深双主题 | 12 页面无破绽 |
| 3F.5 | 测试 + simplify + review 链 | 0 high / 0 critical |

### Agent G — PWA & i18n 骨架

| # | Task | AC |
|---|------|-----|
| 3G.1 | `manifest.json` + Service Worker（壳缓存 + API stale-while-revalidate） | skipWaiting/clientsClaim；版本号控制 |
| 3G.2 | i18n 提取：`app/i18n.js` + `messages.zh.json` + `messages.en.json` | 覆盖 80% 字面量；框架就位即可 |
| 3G.3 | 前端页面使用 i18n 函数（至少 Dashboard/Vocab/Reading） | t("key") 替换硬编码中文 |
| 3G.4 | 测试 + simplify + review 链 | SW 注册无报错；离线可见已访问页面壳 |

### 合并（串行：D → E → G → F）

- [ ] 3D.1–4 收藏全部
- [ ] 3E.1–5 Anki & 引导全部
- [ ] 3F.1–5 深色 & 响应式全部
- [ ] 3G.1–4 PWA & i18n 骨架全部
- [ ] 3M.1–4 合并完成

---

## Wave 4 — 性能 & 打磨（串行/~2–4h）

| # | Task | 估时 | AC |
|---|------|------|-----|
| 4.1 | `/simplify` 全仓库扫描 | 30m | SIMPLIFY_NOTES.md ≥10 项裁剪/抽象 |
| 4.2 | `/brainstorming` 性能预算评估 | 20m | PERF_PLAN.md 列出离预算最远 3 项 |
| 4.3 | 实施性能优化（DB 索引、localStorage 缓存、静态资源 Cache-Control） | 60m | Lighthouse Performance ≥85（desktop） |
| 4.4 | 第二轮 `/security-review` | 30m | 0 high / 0 critical；重点越权/注入/速率绕过 |

- [ ] 4.1 全仓库简化
- [ ] 4.2 性能预算评估
- [ ] 4.3 性能优化实施
- [ ] 4.4 第二轮安全审查

---

## Wave 5 — 完整测试金字塔（~4–6h）

| # | Task | 估时 | AC |
|---|------|------|-----|
| 5.1 | 单元测试补全（listening/speaking/settings/favorites/迁移/校验 schema） | 60m | 关键模块行覆盖 ≥90% |
| 5.2 | 前端组件测试（vitest + @testing-library/react + jsdom） | 60m | 14 共享组件 + 12 page smoke 测试 |
| 5.3 | E2E Playwright：7 happy + 5 error paths | 90m | 12 E2E 全绿 |
| 5.4 | 性能/负载/无障碍报告 | 45m | PERF_REPORT.md + A11Y_REPORT.md 落盘 |
| 5.5 | 全量 `npm test` 验收 | 15m | 总行覆盖 ≥80%；关键模块 ≥90%；所有 E2E 绿 |

- [ ] 5.1 单元测试补全
- [ ] 5.2 前端组件测试
- [ ] 5.3 E2E Playwright
- [ ] 5.4 性能/负载/无障碍报告
- [ ] 5.5 全量验收

---

## Wave 6 — 发布门（~1–2h）

| # | Task | 估时 | AC |
|---|------|------|-----|
| 6.1 | 文档：RUNBOOK.md + CHANGELOG.md + RELEASE_NOTES_v1.0.0.md | 30m | 三份文档齐备；ARCHITECTURE.md 更新 |
| 6.2 | 第三轮全量 `/security-review` + `/requesting-code-review` | 30m | 0 high / 0 critical；must-fix 已处理 |
| 6.3 | 版本号 1.0.0 + 构建 sha 注入 + 设置页"关于" | 15m | `package.json` version=1.0.0；设置页显示版本+sha |
| 6.4 | SBOM 生成（`npx @cyclonedx/cyclonedx-npm`） | 10m | `sbom.json` 落盘 |
| 6.5 | 清理 worktree + 打 tag v1.0.0 + 最终验收 | 15m | `git tag` 含 v1.0.0；§B 验收清单全部 ✅ |

- [ ] 6.1 文档闭环
- [ ] 6.2 最终安全+Code Review
- [ ] 6.3 版本与构建签名
- [ ] 6.4 SBOM
- [ ] 6.5 最终清理与 tag

---

## 统计

- **总 Task 数**: 46
- **串行 Task**: 20（Wave 1 + Wave 4 + Wave 5 部分 + Wave 6）
- **并行 Task**: 26（Wave 2 三路 + Wave 3 四路）
- **涉及技能**: brainstorming, writing-plans, executing-plans, subagent-driven-development, test-driven-development, verification-before-completion, simplify, security-review, requesting-code-review, receiving-code-review, finishing-a-development-branch, dispatching-parallel-agents, using-git-worktrees
