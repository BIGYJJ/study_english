# Lumen 前端需求清单

> 供 UI 设计参考——列出所有需要的页面、组件和状态。具体视觉风格由你决定。

---

## 一、页面清单（10 个）

| 页面 | 路由 | 说明 |
|------|------|------|
| Login | `/login` | 登录/注册双栏页 |
| Dashboard | `/` | 今日概览：连续天数、到期复习数、模块入口、最近活动、热力图 |
| Vocab | `/vocab` | 词书列表 + 词条表，筛选/排序 |
| VocabReview | `/vocab/review` | SRS 复习卡片，正面→翻转→评分 |
| Reading | `/reading` | 文库列表 + 难度筛选 |
| ReadingArticle | `/reading/:id` | 沉浸阅读器：正文 + 划词弹窗 + AI 助手侧栏 |
| Listening | `/listening` | 播放器 + 逐句听写面板 |
| Speaking | `/speaking` | 角色扮演对话 + 转写 + 反馈卡片 |
| Writing | `/writing` | 编辑器 + AI 批改侧栏 |
| Mistakes | `/mistakes` | 错题分组列表，按错误类型归类 |
| Stats | `/stats` | 分析面板：KPI、雷达图、热力图、模块用时、词汇分布、AI 周报 |
| Settings | `/settings` | 学习偏好 / AI 模型 / 音频 / 数据 / 外观 |

---

## 二、通用组件清单

这些组件在 `UI.jsx`（或等价文件）中实现，所有页面共用：

- **Icon** — SVG 图标库（已有 42 个）
- **Pill** — 标签/徽章（已有）
- **Card** — 卡片容器（已有）
- **Bar / Sparkline** — 进度条 / 迷你折线图（已有）
- **Sidebar** — 侧边栏导航（已有，需改为 8 项）
- **AppShell** — 页面壳：侧边栏 + 顶栏 + 内容区（已有）
- **TopBar** — 顶部栏：标题/面包屑 + 右侧操作（已有）
- **Avatar** — 头像（已有）
- **LumenMark** — Logo 标记（已有）

### 需要新增的组件

- **Toast** — 操作反馈通知，右上角弹出，3 秒消失
  - Props: `type` (success / error / info), `message`, `duration`
  
- **Modal** — 弹窗
  - Props: `open`, `title`, `children`, `onClose`, `actions`

- **Skeleton** — 骨架屏加载占位
  - Props: `width`, `height`, `variant` (text / card / circle)

- **EmptyState** — 空数据引导
  - Props: `icon`, `title`, `description`, `actionLabel`, `onAction`

- **ErrorState** — 错误降级 + 重试
  - Props: `message`, `onRetry`, `helpLink`

---

## 三、每个页面需要的状态

**所有数据展示页面都需要处理这三种状态：**

```
[数据加载中] → 显示 Skeleton
[数据为空]   → 显示 EmptyState（含引导操作）
[加载失败]   → 显示 ErrorState（含重试按钮）
[数据正常]   → 显示正常内容
```

### 各页面空状态文案建议

| 页面 | 空状态标题 | 引导操作 |
|------|-----------|---------|
| Dashboard | "欢迎使用 Lumen" | 设置学习目标 → 导入第一个词库 |
| Vocab | "还没有词书" | 导入词库 / AI 生成生词表 |
| Reading | "文库为空" | 粘贴文章 / AI 推荐文章 |
| Listening | "还没有节目" | 从推荐列表选择 |
| Speaking | "选择一个场景开始" | 浏览角色扮演场景 |
| Writing | "开始你的第一篇作文" | 选择题目 / AI 出题 |
| Mistakes | "错题本为空，继续保持！" | 查看学习记录 |
| Stats | "数据还不够" | 再学习几天后回来看分析 |

---

## 四、导航结构

侧边栏 8 项，分区：

```
═══ 学习 ═══
  今日      /
  词汇      /vocab
  阅读      /reading
  听力      /listening
  口语      /speaking
  写作      /writing
═══ 复习 ═══
  错题本    /mistakes
  分析      /stats
```

---

## 五、交互细节补充

- **Toast**：保存、删除、导出等操作后弹出反馈
- **Modal**：导出 Anki、删除确认、重要操作二次确认
- **快捷键提示**：复习页（1/2/3/4 评分）、听写（Tab 提示）、口语（Space 录音）
- **表单验证**：登录/注册、设置保存、导入文章
- **自动保存**：写作编辑器定时保存草稿

---

有任何歧义的地方随时问我。
