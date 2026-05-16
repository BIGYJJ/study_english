# Lumen v1.0.0 — 首个商业化版本

Lumen 是一款 **本地优先、AI 驱动** 的英语学习工作台。它把间隔重复（SRS）、AI 单词丰富、逐句听写、角色扮演口语、写作批改放在一个安静的工具里。

## 这个版本带来了什么

### 六大学习模块
- **词汇** — SRS 间隔重复复习，AI 自动释义、例句、记忆法
- **阅读** — 文章库，单词标记，AI 阅读理解出题
- **听力** — 逐句听写，TTS 朗读，变速/循环/进度追踪
- **口语** — AI 角色扮演对话，语音识别输入，五维评分
- **写作** — AI 雅思风格批改，分维度评分 + 逐句反馈
- **错题本** — 按语法/拼写/用词/搭配/逻辑分类归档

### 完整用户体验
- 深色模式（跟随系统 + 手动切换）
- 手机/平板自适应（底部导航栏，竖屏友好）
- 离线可用（PWA，Service Worker 缓存）
- 首次登录三步引导（设目标 → 选兴趣 → 加种子词）

### 数据可控
- 导出全部数据（JSON，GDPR 友好）
- 导出 Anki 牌组（CSV + .apkg 双格式）
- 删除账号（软删除，30 天保留期）
- 本地 SQLite 数据库，数据归你所有

### 安全与性能
- 全接口输入校验 + 速率限制
- 结构化日志 + 请求追踪
- 数据库索引优化
- 静态资源缓存

### 技术栈
- 前端：React 18 + Babel standalone（零打包器）
- 后端：Express 4 + Drizzle ORM + SQLite
- AI：Claude / OpenAI / DeepSeek 三选一

## 开始使用
```bash
cd server
cp .env.example .env
# 编辑 .env 设置 JWT_SECRET 和 AI 提供商
npm install
npm start
# 打开 http://localhost:3001
```

演示账号：`demo@lumen.app` / `123456`

---

**Lumen — Read, listen, speak — thoughtfully.**
