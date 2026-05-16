# Lumen 完整架构文档

> AI 英语学习软件 — 全栈架构、文件职责、数据链路、功能实现
> 最后更新：2026-05-16

---

## 目录

1. [项目总览](#一项目总览)
2. [技术栈](#二技术栈)
3. [目录结构](#三目录结构)
4. [双入口架构](#四双入口架构)
5. [前端架构](#五前端架构)
6. [设计系统](#六设计系统)
7. [后端架构](#七后端架构)
8. [数据库设计](#八数据库设计)
9. [API 完整参考](#九api-完整参考)
10. [核心数据链路](#十核心数据链路)
11. [AI 模型接入](#十一ai-模型接入)
12. [安全设计](#十二安全设计)
13. [测试体系](#十三测试体系)
14. [已实现功能清单](#十四已实现功能清单)

---

## 一、项目总览

Lumen 是一个**本地优先、AI 驱动**的英语学习平台。支持间隔重复（SRS）单词复习、AI 释义/例句/阅读出题/写作批改。前端为浏览器原生的 React UMD 应用（无打包器），后端为 Node.js + Express + SQLite。

### 核心特性

- **SM-2 间隔重复**：基于 SuperMemo SM-2 算法的科学复习
- **AI 单词丰富**：自动生成中文释义、记忆法、例句、同义词、反义词
- **阅读 + 词汇标记**：文章库与词汇表联动
- **错题本**：按语法/拼写/用词/搭配/逻辑衔接分类
- **学习分析**：连续天数、能力雷达图、活动热力图、模块用时
- **写作批改**：雅思风格的多维度 AI 批改
- **三 AI 提供商**：Claude / OpenAI / DeepSeek 可切换

---

## 二、技术栈

| 层 | 技术 | 版本 |
|----|------|------|
| 前端框架 | React (UMD/CDN) | 18.3.1 |
| JSX 编译 | Babel standalone (浏览器) | 7.29.0 |
| 路由 | 纯哈希路由 (window.location.hash) | 自研 |
| 样式 | CSS 自定义属性 (设计令牌) | — |
| 字体 | Source Serif 4 + Geist + Geist Mono | Google Fonts |
| 后端框架 | Express | 4.21 |
| 数据库 | SQLite + better-sqlite3 | 11.7 |
| ORM | Drizzle ORM | 0.38 |
| 认证 | JWT (jsonwebtoken + bcryptjs) | — |
| AI | Claude / OpenAI / DeepSeek HTTP API | — |
| 测试 | Vitest + istanbul | 4.1 |

---

## 三、目录结构

```
lumen/
├── app.html                  ← 正式应用入口（浏览器直接打开）
├── index.html                ← 设计画布入口（原型预览）
├── tokens.css                ← 设计令牌（CSS 变量：颜色/字体/阴影/动画/按钮）
├── UI.jsx                    ← 共享 UI 组件（14 个组件，挂载到 window）
├── design-canvas.jsx         ← 设计画布框架（Figma 风格预览器）
│
├── app/                      ← 【正式应用】前端
│   ├── api.js                │    API 客户端（封装 fetch + JWT）
│   ├── auth.jsx              │    AuthContext（用户状态、登录/注册/登出）
│   ├── router.js             │    哈希路由（matchRoute + Router + navigate）
│   ├── app.jsx               │    根组件（路由表 + AuthProvider + ProtectedRouter）
│   └── pages/                │    12 个真实页面
│       ├── LoginPage.jsx     │      登录/注册
│       ├── DashboardPage.jsx │      今日概览（统计 + 快捷操作）
│       ├── VocabPage.jsx     │      词库管理（列表/搜索/翻页/添加单词）
│       ├── VocabReviewPage.jsx│      SRS 复习卡片（正面→翻转→评分）
│       ├── ReadingPage.jsx   │      文章列表 + 文章详情
│       ├── ListeningPage.jsx │      听力（占位）
│       ├── SpeakingPage.jsx  │      口语（占位）
│       ├── WritingPage.jsx   │      写作编辑器 + AI 批改
│       ├── MistakesPage.jsx  │      错题本（分类/筛选）
│       ├── StatsPage.jsx     │      学习分析（KPI/雷达图/热力图/模块用时）
│       └── SettingsPage.jsx  │      设置（用户信息/退出）
│
├── screens/                  ← 【设计原型】mockup 页面（硬编码数据，不参与生产）
│   ├── Login.jsx             │
│   ├── Dashboard.jsx         │   每个模块的设计稿
│   ├── Vocab.jsx             │   用于视觉参考和交互原型
│   ├── Reading.jsx           │
│   ├── Listening.jsx         │
│   ├── Speaking.jsx          │
│   ├── Writing.jsx           │
│   ├── Mistakes.jsx          │
│   ├── Stats.jsx             │
│   ├── Settings.jsx          │
│   ├── Variants.jsx          │   组件变体演示
│   ├── Animations.jsx        │   动画效果演示
│   ├── EmptyStates.jsx       │   空状态演示
│   └── States.jsx            │   状态机演示
│
├── server/                   ← 后端
│   ├── package.json
│   ├── vitest.config.js
│   ├── .env
│   └── src/
│       ├── index.js          ← Express 入口 + 中间件链 + 路由挂载
│       ├── config.js         ← 环境变量配置 + 启动校验
│       ├── db/
│       │   ├── index.js      ← SQLite 初始化 + 建表 + 种子数据
│       │   ├── schema.js     ← Drizzle ORM 表结构定义
│       │   └── seed.js       ← 独立种子脚本
│       ├── middleware/
│       │   └── auth.js       ← JWT 认证中间件 + generateToken
│       ├── lib/
│       │   ├── srs.js        ← SM-2 间隔重复算法
│       │   └── ai.js         ← AI 接口封装（3 提供商 + safeParseJSON）
│       └── routes/
│           ├── auth.js       ← POST /register, /login, GET /me
│           ├── words.js      ← 词库 CRUD + 复习卡片 + 提交评分
│           ├── articles.js   ← 文章列表/详情/创建
│           ├── mistakes.js   ← 错题列表/添加/删除
│           ├── stats.js      ← 统计总览/雷达图/热力图
│           └── ai.js         ← AI 释义/例句/阅读理解/写作批改
│
├── docs/
│   └── frontend-requirements.md  ← 前端需求和页面规格
│
├── uploads/                  ← 上传文件目录
├── ARCHITECTURE.md           ← 本文档
└── PLAN.md                   ← 修复+完善+测试执行记录
```

---

## 四、双入口架构

项目有两个 HTML 入口，分别服务不同用途：

| 入口 | HTML | 加载的页面 | 用途 |
|------|------|-----------|------|
| **正式应用** | `app.html` | `app/pages/*.jsx` (12 页) | 真实 App，接入后端 API，真实用户数据 |
| **设计画布** | `index.html` | `screens/*.jsx` (14 文件) | 原型预览，硬编码数据，展示所有页面和状态 |

### 文件加载顺序（app.html）

```
1. tokens.css                  → 设计令牌
2. react.development.js (CDN) → React 核心
3. react-dom.development.js   → ReactDOM
4. babel.min.js (CDN)         → JSX 浏览器编译
5. UI.jsx                     → 共享组件 Object.assign(window, {...})
6. app/api.js                 → window.api = { ... }
7. app/auth.jsx               → AuthProvider + useAuth
8. app/router.js              → Router + matchRoute + navigate
9. app/pages/LoginPage.jsx    → 所有页面组件先于 App 加载
...
19. app/pages/SettingsPage.jsx
20. app/app.jsx                → App 根组件（组装路由 + AuthProvider）
21. ReactDOM.createRoot(...)   → <App /> 渲染到 #root
```

关键机制：所有文件通过 `<script type="text/babel">` 加载，组件通过 `window` 全局作用域共享（无需 import/export）。

### 服务器路由

- `GET /` → 返回 `app.html`（正式应用）
- `GET /design` → 返回 `index.html`（设计画布）
- `/api/*` → API 端点

---

## 五、前端架构

### 5.1 路由系统

纯前端哈希路由，基于 `window.location.hash`。路由表定义在 `app/app.jsx`：

| 路径 | 组件 | 需要登录 | 状态 |
|------|------|---------|------|
| `#/login` | `LoginPage` | 否 | ✅ |
| `#/` | `DashboardPage` | 是 | ✅ |
| `#/vocab` | `VocabPage` | 是 | ✅ |
| `#/vocab/review` | `VocabReviewPage` | 是 | ✅ |
| `#/reading` | `ReadingPage` | 是 | ✅ |
| `#/reading/:id` | `ReadingPage(id)` | 是 | ✅ |
| `#/listening` | `ListeningPage` | 是 | ✅ |
| `#/speaking` | `SpeakingPage` | 是 | ✅ |
| `#/writing` | `WritingPage` | 是 | ✅ |
| `#/mistakes` | `MistakesPage` | 是 | ✅ |
| `#/stats` | `StatsPage` | 是 | ✅ |
| `#/settings` | `SettingsPage` | 是 | ✅ |

**路由守卫** (`ProtectedRouter` in app.jsx):
1. Auth 加载中 → 显示 Loading（LumenMark + "加载中..."）
2. 路由需登录但未登录 → 重定向到 `#/login`
3. 已登录访问 `/login` → 重定向到 `#/`
4. 路由未匹配 → 显示 404

**路由参数**：`matchRoute()` 解析 `:id` 参数，作为 props 传给组件。如 `ReadingPage({ id })` 根据是否收到 `id` 决定渲染列表还是详情。

### 5.2 认证流程

```
auth.jsx: AuthProvider
    │
    ├── 挂载时：检查 localStorage("lumen_token")
    │   ├── 有 token → window.api.me() 获取用户信息 → setUser
    │   └── 无 token → setLoading(false)，未登录态
    │
    ├── login(email, pwd)  → api.login() → setToken + setUser
    ├── register(name, email, pwd) → api.register() → setToken + setUser
    └── logout() → clearToken + setUser(null) → 跳转 #/login

api.js 拦截器：
    每个请求自动带 Authorization: Bearer <token>
    如果 401 → clearToken() + 跳转 #/login
```

### 5.3 页面状态机

每个真实页面遵循三态模式：

```
[loading=true]   → 渲染 Skeleton / 加载中
[error 非空]     → 渲染 ErrorState（错误信息 + 重试按钮）
[数据为空]       → 渲染 EmptyState（引导操作）
[数据正常]       → 渲染业务内容
```

### 5.4 页面间数据共享

由于全局作用域机制：
- `useAuth()` 获取 `{ user, loading, login, register, logout }`
- `window.api.*()` 调用后端 API
- `navigate(path)` 跳转路由（设置 `window.location.hash`）
- `AppShell` 透传 `user` 和 `streak` 给 `Sidebar`

---

## 六、设计系统

### 6.1 设计令牌（tokens.css）

| 组 | 令牌 | 用途 |
|----|------|------|
| Surface | `--paper`, `--paper-2`, `--paper-3`, `--surface` | 暖白纸色调背景层级 |
| Ink | `--ink` ~ `--ink-5` | 5 级灰度文字颜色 |
| Border | `--border`, `--border-soft`, `--border-strong` | 边框 |
| Brand | `--coral`, `--coral-hover`, `--coral-soft`, `--coral-tint` | 品牌色（珊瑚橘） |
| Semantic | `--sage`, `--amber`, `--rose`, `--sky` 及其 soft | 语义色（成功/警告/错误/信息） |
| Motion | `--ease-spring`, `--ease-out`, `--ease-soft` | Apple 风格弹簧动画曲线 |
| Font | `--font-display` (Source Serif 4), `--font-sans` (Geist), `--font-mono` (Geist Mono) | 三套字体 |

### 6.2 共享组件（UI.jsx，14 个）

全部通过 `Object.assign(window, {...})` 全局暴露。

| 组件 | 说明 | Props |
|------|------|-------|
| `Icon` | SVG 图标库（42 个 lucide 风格路径） | name, size, stroke, fill |
| `Pill` | 标签/徽章 | tone, size, children |
| `Avatar` | 圆形首字母头像 | name, size, bg, color |
| `Bar` | 进度条 | value, height |
| `Sparkline` | 迷你折线图 | data, width, height |
| `Card` | 卡片容器（可选 hover） | children, padding, hover, style |
| `Sidebar` | 侧边导航栏（8 项 + 收藏 + 用户信息） | active, compact, user, streak |
| `AppShell` | 页面壳（Sidebar + TopBar + 内容区） | active, children, topbar, scroll, user, streak |
| `TopBar` | 顶部栏（标题/面包屑 + 右侧操作） | title, eyebrow, right, breadcrumbs |
| `LumenMark` | Logo 图形 | size |
| `NAV` | 导航配置数组（8 项，分"学习"和"复习"两区） | — |
| `Toast` | 操作反馈通知（右上角，3s 消失） | type (success/error/info), message, onClose |
| `Modal` | 弹窗（点击背景关闭） | open, title, children, onClose, actions |
| `Skeleton` | 骨架屏加载占位（脉冲动画） | width, height, variant (text/card/circle) |
| `EmptyState` | 空数据引导 | icon, title, description, actionLabel, onAction |
| `ErrorState` | 错误降级 + 重试 | message, onRetry |

### 6.3 导航结构

```
═══ 学习 ═══
  今日      home         #/
  词汇      vocab       #/vocab
  阅读      reading     #/reading
  听力      listening   #/listening
  口语      speaking    #/speaking
  写作      writing     #/writing
═══ 复习 ═══
  错题本    mistakes    #/mistakes
  分析      stats       #/stats
```

侧边栏底部：用户头像 + 名字 + 连续天数 + 设置齿轮。

---

## 七、后端架构

### 7.1 中间件链

```
请求进入
  │
  ├── cors()                             ← 跨域
  ├── express.json()                     ← JSON body 解析
  ├── express.static(root)               ← 静态文件（.css/.jsx/.js 等）
  │
  ├── GET /      → app.html              ← 正式应用
  ├── GET /design → index.html           ← 设计画布
  │
  ├── /api/auth/*                        ← 公开路由（注册/登录）
  │
  ├── authMiddleware                     ← JWT 验证（解析并设置 req.userId）
  │
  ├── /api/words/*     → words.js        ← 受保护
  ├── /api/articles/*  → articles.js
  ├── /api/mistakes/*  → mistakes.js
  ├── /api/stats/*     → stats.js
  ├── /api/ai/*        → ai.js
  │
  ├── GET /api/health                    ← 健康检查
  └── GET /api/debug                     ← 调试信息
```

### 7.2 启动流程

```
server/src/index.js
  → import "dotenv/config"               ← 加载 .env
  → import { config, validateConfig }    ← 验证 JWT_SECRET 等必需配置
  → validateConfig()                     ← 缺少必需配置时抛 FATAL 错误
  → initializeDatabase()                 ← 建表 + 种子数据（如果为空）
  → app.listen(config.port)              ← 启动 HTTP 服务
```

---

## 八、数据库设计

### 8.1 9 张表

```
users                    用户
┌─────────────────┐
│ id (PK)         │
│ name            │
│ email (UNIQUE)  │
│ password_hash   │    ← bcrypt 哈希
│ target_level    │    默认 B2
│ daily_goal_min  │    默认 30
│ daily_new_words │    默认 20
│ created_at      │
└────────┬────────┘
         │
         │  ┌──────────────┐
         ├──│ user_words    │  ← 每个用户的每词 SRS 状态
         │  │ id (PK)      │
         │  │ user_id (FK) │
         │  │ word_id (FK) │
         │  │ stage (0-6)  │     0=新词 1-5=学习中 6=已掌握
         │  │ ease_factor  │     SM-2 简易因子（默认 2.5）
         │  │ interval_days│     下次复习间隔（天）
         │  │ repetitions  │     成功复习次数
         │  │ next_review  │     下次复习日期
         │  │ last_review  │     上次复习日期
         │  │ created_at   │
         │  └──────┬───────┘
         │         │
words    │         │
┌────────┴──┐     │
│ id (PK)   │◄────┘
│ word      │
│ pos       │     词性 (n./v./adj.)
│ definition│     释义
│ phonetic  │     音标
│ level     │     CEFR 级别 (A1-C2)
│ created_at│
└─────┬─────┘
      │
      │  ┌─────────────────┐
      └──│ word_examples    │  ← 一个词多条例句
         │ id (PK)         │
         │ word_id (FK)    │
         │ sentence        │
         │ translation     │
         └─────────────────┘

articles                文章
┌──────────────┐
│ id (PK)      │
│ title        │
│ source       │     来源
│ content      │     正文
│ level        │     CEFR 级别
│ word_count   │     词数
│ created_at   │
└──────┬───────┘
       │
       │  ┌─────────────────┐
       └──│ article_words    │  ← 文章中的标记词汇
          │ id (PK)         │
          │ article_id (FK) │
          │ word_id (FK)    │
          └─────────────────┘

mistakes                错题本
┌──────────────┐
│ id (PK)      │
│ user_id (FK) │
│ category     │     grammar/spelling/word-choice/collocation/logic
│ from_text    │     错误原文
│ to_text      │     订正文本
│ source       │     来源标注
│ review_count │     复习次数
│ reviewed_at  │
│ created_at   │
└──────────────┘

study_sessions          学习记录
┌──────────────┐
│ id (PK)      │
│ user_id (FK) │
│ module       │     vocab/reading/listening/speaking/writing
│ duration_min │     学习时长（分钟）
│ created_at   │
└──────────────┘

settings                用户设置
┌──────────────┐
│ id (PK)      │
│ user_id (FK) │
│ key          │     设置键
│ value        │     设置值
└──────────────┘
```

### 8.2 种子数据

首次启动时自动插入：
- 1 个演示用户：`demo@lumen.app` / `123456`（林深）
- 10 个单词（meticulous, undermine, serendipity, pragmatic, mitigate, eloquent, linger, precarious, vernacular, consolidate）
- 每个单词 2 条例句
- 10 条 user_words 关联（部分到期、部分未到期）
- 7 条错题记录（语法/拼写/用词）
- 30 天模拟学习记录（vocab/reading/listening）

---

## 九、API 完整参考

### 公开接口（无需认证）

| 方法 | 路径 | 说明 | 请求体 | 响应 |
|------|------|------|--------|------|
| POST | `/api/auth/register` | 注册 | `{ name, email, password }` | `{ token, user }` |
| POST | `/api/auth/login` | 登录 | `{ email, password }` | `{ token, user }` |
| GET | `/api/auth/me` | 当前用户 | —（需 token） | `{ user }` |

### 词汇接口（需 JWT）

| 方法 | 路径 | 说明 | 关键参数 |
|------|------|------|---------|
| GET | `/api/words` | 词库列表 | `?search=&level=&status=&sort=&page=&limit=` |
| GET | `/api/words/review/due` | 到期复习卡片 | `?limit=20` |
| POST | `/api/words/review` | 提交评分 | `{ userWordId, quality (0-3) }` |
| GET | `/api/words/:id` | 单词详情 | — |
| POST | `/api/words` | 添加单词 | `{ word, autoEnrich (bool) }` |

### 文章接口（需 JWT）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/articles` | 文章列表 `?level=&page=&limit=` |
| GET | `/api/articles/:id` | 文章详情（含标记词汇） |
| POST | `/api/articles` | 创建文章 `{ title, source, content, level }` |

### 错题接口（需 JWT）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/mistakes` | 错题列表（按类别分组）`?category=&page=&limit=` |
| POST | `/api/mistakes` | 添加错题 `{ category, fromText, toText, source }` |
| DELETE | `/api/mistakes/:id` | 删除错题 |

### 统计接口（需 JWT）

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/stats` | 总览：词数/掌握/到期/连续天数/学习时长/模块分布 |
| GET | `/api/stats/radar` | 能力雷达图（6 维度：听/说/读/写/词汇/语法） |
| GET | `/api/stats/heatmap` | 12 周活动热力图（每周 7 天方格） |

### AI 接口（需 JWT + AI 已配置）

| 方法 | 路径 | 说明 |
|------|------|------|
| POST | `/api/ai/explain` | AI 释义 + 助记法 `{ word }` |
| POST | `/api/ai/examples` | AI 生成例句 `{ word, count }` |
| POST | `/api/ai/reading-question` | AI 阅读理解 `{ paragraph }` |
| POST | `/api/ai/review-writing` | AI 写作批改 `{ essay, topic }` |

### 工具接口

| 方法 | 路径 | 说明 |
|------|------|------|
| GET | `/api/health` | 健康检查 `{ ok: true, timestamp }` |
| GET | `/api/debug` | 调试信息 |

---

## 十、核心数据链路

### 10.1 用户登录链路

```
LoginPage.jsx
  → useAuth().login(email, password)
    → app/api.js: request("POST", "/auth/login", { email, password })
      → fetch("/api/auth/login")
        → server/routes/auth.js: POST /login
          → 查询 users 表 WHERE email = ?
          → bcrypt.compare(password, user.passwordHash)
          → jwt.sign({ userId }, JWT_SECRET, { expiresIn: "30d" })
          → 返回 { token, user: { id, name, email } }
    → localStorage.setItem("lumen_token", token)
    → setUser(data.user)
  → navigate("/") 跳转首页
```

### 10.2 JWT 认证链路

```
浏览器请求 /api/words?page=1
  → app/api.js: request("GET", "/words?page=1")
    → headers: { Authorization: "Bearer <token>" }
  → Express middleware: authMiddleware
    → 从 header 提取 token
    → jwt.verify(token, JWT_SECRET)
    → req.userId = payload.userId
    → next()
  → routes/words.js: GET /
    → 使用 req.userId 查询该用户的单词数据
```

### 10.3 SRS 复习链路

```
1. 获取复习卡片
VocabPage.jsx
  → api.reviewDue(20)
    → GET /api/words/review/due?limit=20
      → SELECT uw.*, w.* FROM user_words uw
          INNER JOIN words w ON uw.word_id = w.id
          WHERE uw.user_id = x AND uw.next_review_at <= now
          ORDER BY next_review_at LIMIT 20
      → 查询 word_examples（用 inArray 防注入）
      → 返回 { cards: [{ ...word, examples }], total }

2. 提交评分
VocabReviewPage.jsx
  → 用户按 1/2/3/4（对应 quality 0/1/2/3）
  → api.submitReview(userWordId, quality)
    → POST /api/words/review { userWordId, quality }
      → 校验 quality 0-3
      → 查询当前卡片（验证 userId 所有权）
      → sm2(quality, card) 计算新状态
      → nextReviewDate(intervalDays) 计算下次日期
      → UPDATE user_words SET stage, easeFactor, intervalDays,
          repetitions, nextReviewAt, lastReviewAt
      → 返回更新后的状态
```

### 10.4 SM-2 算法

```
quality < 2 (忘记/勉强):
  → stage = 0
  → easeFactor = max(1.3, easeFactor - 0.2)
  → intervalDays = 0
  → repetitions = 0

quality >= 2 (记得/太简单):
  → easeFactor = max(1.3, easeFactor +
      (0.1 - (3-quality) * (0.08 + (3-quality) * 0.02)))
  → repetitions += 1
  → repetitions=1 → intervalDays = 1
  → repetitions=2 → intervalDays = 3
  → repetitions=3 → intervalDays = 6
  → repetitions>=4 → intervalDays = round(intervalDays * easeFactor)
  → stage = min(stage + 1, 6)
```

### 10.5 AI 单词丰富链路

```
POST /api/words { word: "meticulous", autoEnrich: true }
  → 检查 words 表是否已存在
  → 不存在且 isAIConfigured() === true:
    → explainWord("meticulous")
      → callAI(systemPrompt, "Word: meticulous")
        → 根据 AI_PROVIDER 分发到 callClaude / callOpenAI / callDeepSeek
        → HTTP POST 到对应 API
      → safeParseJSON(response)
        → 清理 markdown 代码块和空白
        → JSON.parse，失败则返回 error 对象
      → 返回 { definition_cn, definition_en, pos, mnemonic, synonyms, antonyms }
    → generateExamples("meticulous", 2)
      → 返回 [{ sentence, translation }, ...]
  → INSERT INTO words
  → INSERT INTO word_examples (每条一句)
  → INSERT INTO user_words (关联到当前用户，stage=0)
  → 返回 { wordId, existed: false }
```

### 10.6 写作批改链路

```
WritingPage.jsx
  → 用户输入作文 + 题目
  → ai.reviewWriting(essay, topic)
    → POST /api/ai/review-writing { essay, topic }
      → isAIConfigured() 检查
      → reviewWriting(essay, topic)
        → callAI(IELTS examiner prompt, essay text)
        → safeParseJSON(response)
      → 返回 {
          score: 7.5,
          scores: { taskResponse: 8, coherence: 7, vocabulary: 8, grammar: 7 },
          feedback: [{ type, from, to, explanation }],
          summary: "整体不错..."
        }
    → WritingPage 渲染评分、分维度得分、逐条反馈
```

### 10.7 静态资源服务链路

```
浏览器 GET /
  → Express res.sendFile("app.html")
  → 浏览器解析 HTML，逐个请求 <script src="...">
    → express.static(root) 从项目根目录提供文件
      如 GET /UI.jsx → d:\...\UI.jsx
      如 GET /app/pages/LoginPage.jsx → d:\...\app\pages\LoginPage.jsx
    → CDN 资源从 unpkg.com 加载（React, ReactDOM, Babel）
    → Babel 在浏览器中实时编译 JSX → React.createElement
```

---

## 十一、AI 模型接入

### 11.1 配置方式

在 `server/.env` 中设置：

```env
# 选择提供商: claude / openai / deepseek
AI_PROVIDER=deepseek

# Claude (Anthropic)
ANTHROPIC_API_KEY=sk-ant-xxxxx

# OpenAI
OPENAI_API_KEY=sk-xxxxx

# DeepSeek (OpenAI 兼容 API)
DEEPSEEK_API_KEY=sk-xxxxx
DEEPSEEK_MODEL=deepseek-chat    # 或 deepseek-reasoner
```

### 11.2 三个提供商的 API 细节

| 提供商 | 端点 | 认证方式 | 模型 | 响应解析 |
|--------|------|---------|------|---------|
| Claude | `api.anthropic.com/v1/messages` | `x-api-key` header | `claude-sonnet-4-20250514` | `data.content[0].text` |
| OpenAI | `api.openai.com/v1/chat/completions` | `Authorization: Bearer` | `gpt-4o-mini` | `data.choices[0].message.content` |
| DeepSeek | `api.deepseek.com/v1/chat/completions` | `Authorization: Bearer` | `deepseek-chat` (可配) | `data.choices[0].message.content` |

### 11.3 分发逻辑

```
callAI(systemPrompt, userMessage)
  ├── AI_PROVIDER === "openai"    → callOpenAI()
  ├── AI_PROVIDER === "deepseek"  → callDeepSeek()
  └── 默认                        → callClaude()
```

### 11.4 JSON 安全解析

所有 AI 响应经过 `safeParseJSON()`:
1. 检查输入是否为空
2. 清理 ```json 和 ``` 标记
3. JSON.parse() 包裹在 try/catch 中
4. 解析失败返回 `{ error: "AI 返回格式异常：..." }` 而非 crash

### 11.5 isAIConfigured 判断

```
if provider === "openai"   → API key 非空 且 ≠ "your-openai-api-key"
if provider === "deepseek" → API key 非空 且 ≠ "your-deepseek-api-key"
if provider === "claude"   → API key 非空 且 ≠ "your-anthropic-api-key"
```

---

## 十二、安全设计

| 机制 | 实现 |
|------|------|
| 密码存储 | bcrypt hash（10 轮 salt） |
| 认证 | JWT（30 天过期），无硬编码回退密钥 |
| 启动保护 | 缺少 `JWT_SECRET` 时服务拒绝启动（FATAL 错误） |
| SQL 注入防护 | Drizzle ORM 参数化查询；IN 子句用 `inArray()` 代替字符串拼接 |
| 所有权校验 | 所有数据操作验证 `userId` 归属（如复习卡片、错题删除） |
| API 错误处理 | 所有 AI 响应经 `safeParseJSON` 防 crash |
| CORS | 允许跨域 |
| .env | API key 通过环境变量注入，不提交到代码 |

---

## 十三、测试体系

### 13.1 测试框架

- **Vitest** 4.1 + istanbul 覆盖率
- 8 个测试文件，62 个测试用例，0 失败
- 运行：`cd server && npm test`

### 13.2 测试文件

| 文件 | 覆盖目标 | 用例数 |
|------|---------|--------|
| `smoke.test.js` | 框架验证 | 1 |
| `config.test.js` | JWT 密钥无硬编码 | 2 |
| `lib/__tests__/srs.test.js` | SM-2 算法 | 11 |
| `lib/__tests__/ai-parse.test.js` | safeParseJSON + isAIConfigured + AI 函数 + DeepSeek | 24 |
| `middleware/__tests__/auth.test.js` | JWT 中间件 + generateToken | 7 |
| `routes/__tests__/words.test.js` | 词汇 API 路由 | 7 |
| `routes/__tests__/auth.test.js` | 认证 API 逻辑 | 8 |
| `__tests__/words-review.test.js` | 复习卡片 SQL 安全性 | 2 |

### 13.3 覆盖率（关键模块）

| 模块 | 行 | 函数 | 分支 |
|------|-----|------|------|
| `srs.js` | 100% | 100% | 100% |
| `middleware/auth.js` | 100% | 100% | 100% |
| `lib/ai.js` | 92.1% | 100% | 86.4% |

---

## 十四、已实现功能清单

### 用户系统
- [x] 注册（name + email + password, bcrypt 哈希）
- [x] 登录（JWT token, 30 天有效期）
- [x] 自动加载用户信息（localStorage token → /api/auth/me）
- [x] 登出（清除 token + 重定向）
- [x] 路由守卫（未登录重定向 /login，已登录跳过 /login）
- [x] Sidebar 显示真实用户名和连续天数

### 词汇学习
- [x] 词库列表（分页、搜索、按级别/状态筛选）
- [x] 添加单词（手动输入，自动 AI 释义 + 例句）
- [x] 单词详情（释义、例句、用户 SRS 状态）
- [x] SRS 复习卡片（正面 → 空格翻转 → 1-4 评分）
- [x] SM-2 算法（stage 0-6, easeFactor, 间隔递增）
- [x] 键盘快捷键（Space 翻转、1-4 评分）
- [x] 复习进度条

### 阅读
- [x] 文章列表（分页、按级别筛选）
- [x] 文章详情（正文 + 标记词汇）
- [x] 添加文章（标题、来源、内容、级别）

### 写作
- [x] 编辑器 + 题目输入
- [x] AI 批改（雅思风格：总分 + 分维度 + 逐条反馈 + 总结）

### 错题本
- [x] 按类别分组（语法/拼写/用词/搭配/逻辑衔接）
- [x] 分类筛选
- [x] 统计（累计/已巩固/高频错点）

### 学习分析
- [x] 总览 KPI（词库总量/已掌握/待复习/连续天数）
- [x] 能力雷达图（听/说/读/写/词汇/语法 6 维度）
- [x] 12 周活动热力图
- [x] 各模块用时分布

### AI 能力
- [x] 单词释义 + 记忆法（中英文释义、词性、同义词、反义词）
- [x] 生成例句（含中文翻译）
- [x] 阅读理解出题（4 选项 + 答案解析）
- [x] 写作批改（多维度评分 + 逐条订正）
- [x] 三提供商：Claude / OpenAI / DeepSeek
- [x] JSON 安全解析（防 crash）

### UI/UX
- [x] 42 个 SVG 图标
- [x] 设计令牌系统（CSS 自定义属性）
- [x] 14 个共享组件（含 Toast/Modal/Skeleton/EmptyState/ErrorState）
- [x] 三态模式（loading/error/empty）
- [x] Apple 风格弹簧动画
- [x] 侧边栏导航（8 项 + 收藏 + 用户信息）
- [x] 所有导航可点击跳转

### 待实现
- [ ] 听力模块（TTS + 逐句听写）
- [ ] 口语模块（语音转写 + 角色扮演）
- [ ] 设置页面完整功能（学习目标/AI 模型切换/音频/数据导出/外观）
- [ ] 收藏功能（后端 API + 前端交互）
- [ ] 导出 Anki
- [ ] 前端自动化测试（jsdom/browser）
- [ ] E2E 测试
- [ ] PWA 离线支持
