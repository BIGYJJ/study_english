# Lumen — 设计审核 & MVP 实现规格

> 基于前端原型审核结果，定义导航修复、缺失组件、空/加载/错误状态，以及后端实现范围。

---

## 一、导航结构修复

### 当前问题
- 侧边栏 6 项，错题本和分析没有独立入口
- Mistakes 页面 `active="vocab"`（错误高亮）
- Stats 页面 `active="home"`（错误高亮）

### 修复方案
侧边栏从 6 项扩展为 8 项，用分隔线区分"学习"和"复习"：

```
学习模块（上方）
  🏠 今日      home
  📚 词汇      vocab
  📖 阅读      reading
  👂 听力      listening
  🎤 口语      speaking
  ✏️ 写作      writing
  ─────────
复习分析（下方）
  📋 错题本    mistakes
  📊 分析      stats
```

### 涉及文件
- `UI.jsx` — NAV 数组新增 mistakes、stats 两项
- `screens/Mistakes.jsx` — active 改为 "mistakes"
- `screens/Stats.jsx` — active 改为 "stats"

---

## 二、新增通用组件

以下组件需要添加到 `UI.jsx`，供所有页面使用：

### Toast
- 右上角固定定位，3 秒自动消失
- Props: `type` (success/error/info), `message`, `onClose`
- 使用场景：保存成功、AI 请求失败、导出完成

### Modal
- 居中覆盖层，点击背景可关闭
- Props: `open`, `title`, `children`, `onClose`, `actions`
- 使用场景：导出确认、删除确认、详情查看

### Skeleton
- 内容加载占位，脉冲动画
- Props: `width`, `height`, `count`, `variant` (text/card/circle)

### EmptyState
- 数据为空时的引导展示
- Props: `icon`, `title`, `description`, `action` (label + onClick)

### ErrorState
- 错误降级展示 + 重试入口
- Props: `message`, `onRetry`, `helpLink`

### Dropdown (可选)
- 点击触发下拉菜单
- 使用场景：模型选择、排序切换、更多操作

---

## 三、各页面状态覆盖

每个页面需处理三种非正常状态：**加载中 / 空数据 / 出错**

| 页面 | 空状态 | 加载态 | 错误态 |
|------|--------|--------|--------|
| Dashboard | 新用户引导（设置目标、导入词库） | 统计数字 Skeleton | 数据加载失败 + 重试 |
| Vocab | 无词书 → 导入/ AI 生成 | 词表 Skeleton | — |
| Reading | 无文章 → 粘贴/ AI 推荐 | 文库 Skeleton | — |
| Listening | 无节目 → 从推荐选择 | 列表 Skeleton | TTS 不可用提示 |
| Speaking | 无场景 → 选择角色扮演 | — | 麦克风权限/ASR 错误 |
| Writing | 无草稿 → 开始新作文 | 批改结果 Skeleton | AI 批改失败 + 重试 |
| Mistakes | 无错题 → 鼓励提示 | 列表 Skeleton | — |
| Stats | 数据不足 → "再学 3 天" | 图表 Skeleton | — |

---

## 四、后端 MVP 范围（第 1 阶段）

参照框架文档的阶段 1，结合已有前端原型确定：

### 4.1 技术选型
- **后端框架**：Node.js + Express（轻量，独立于前端）
- **数据库**：SQLite + better-sqlite3（同步 API，无需连接池）
- **ORM**：Drizzle ORM（比 Prisma 更轻，SQLite 支持好）
- **AI**：Claude API / OpenAI API（通过环境变量配置）
- **TTS**：可后续接入，MVP 阶段先跳过

### 4.2 数据库表
```
users         — id, name, email, password_hash, created_at
words         — id, word, pos, definition, phonetic, level, created_at
word_examples — id, word_id, sentence, translation
user_words    — id, user_id, word_id, stage, ease_factor, interval_days, next_review_at, created_at
articles      — id, title, source, content, level, word_count, created_at
user_article_progress — id, user_id, article_id, progress_pct, completed_at
mistakes      — id, user_id, category, from_text, to_text, source, reviewed_at, created_at
study_sessions — id, user_id, module, duration_minutes, created_at
```

### 4.3 API 路由
```
POST   /api/auth/register
POST   /api/auth/login
GET    /api/auth/me

GET    /api/words              # 词库列表，支持筛选
POST   /api/words              # 添加生词
GET    /api/words/:id          # 单词详情 + 例句
GET    /api/words/review/due   # 到期复习列表
POST   /api/words/review       # 提交复习结果（更新 SRS）

POST   /api/ai/explain         # AI 解释单词/生成口诀
POST   /api/ai/example         # AI 生成例句

GET    /api/articles           # 文章库
GET    /api/articles/:id       # 文章详情
POST   /api/articles           # 导入/创建文章

GET    /api/mistakes           # 错题列表（支持分类筛选）
POST   /api/mistakes           # 添加错题
DELETE /api/mistakes/:id       # 移除错题

GET    /api/stats              # 统计数据
GET    /api/stats/radar        # 能力雷达数据
GET    /api/stats/heatmap      # 活跃热图数据
```

---

## 五、不在此次范围

- 向量数据库 / RAG（第 3 阶段）
- 语音识别 / TTS（第 2-3 阶段）
- 听力/口语/写作模块的完整后端（第 2-3 阶段）
- 多用户（MVP 先单用户，用户表预留）
- 移动端 PWA

---

*文档版本：v1.0｜审核 + 规格*
