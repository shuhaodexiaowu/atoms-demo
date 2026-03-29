# Atoms Demo

一个面向笔试场景实现的 `Atoms Mini Workspace`。它不是对 Atoms 的完整复刻，而是围绕题目要求，抽取出最关键的产品体验：`工作台式交互`、`Agent 驱动的应用生成流程`、`可视化预览`、`数据持久化`，并尽量在有限时间内做成一个可运行、可体验、可继续扩展的产品原型。

## 在线地址

- Demo: `待补充`

## 项目亮点

- `Atoms` 风格工作台：包含首页、认证页、工作台、发现页，不是单列聊天页。
- 多 Agent 流程感：通过 `Planner / Designer / Builder` 三阶段模拟需求分析、设计确认和构建过程。
- 可视化预览：生成结果直接在右侧预览区展示，而不是只输出文本。
- 真实交互：支持登录/注册、创建项目、设计决策、进入发现页、点赞等交互。
- 持久化：项目与点赞等数据接入 Supabase，工作流会话状态保存在本地。

## 实现边界

当前版本是一个稳定优先的 Demo，而不是完整平台：

- 生成能力采用模板化、配置驱动的页面生成，不是真实 LLM 代码生成。
- 多 Agent 是前端流程模拟，不是真正的并行智能体编排系统。
- 发现页当前展示的是当前用户项目，而不是全站公共应用流。

这个取舍是有意为之，核心目标是用 `KISS / YAGNI` 的方式，在 6-8 小时笔试约束下优先保证可运行、可演示和可扩展。

## 技术栈

- `React 19`
- `TypeScript`
- `Vite`
- `CSS Modules`
- `Supabase`

## 功能概览

### 已完成

- 用户认证：登录 / 注册
- 项目创建、切换、重命名、删除
- 基于提示词触发的应用生成工作流
- 设计确认问题流转
- 右侧页面预览
- 发现页列表展示
- 点赞与取消点赞
- 本地会话恢复

### 适合作为下一步增强

- 版本快照与历史回退
- 更丰富的页面模板和 section 组合
- 公共发现流 / 分享页
- 更完整的错误态、测试和数据校验

## 目录结构

```text
src/
  components/
    ProjectSidebar.tsx
  lib/
    app-generator.ts
    supabase.ts
  styles/
    global.css
  types/
    app.ts
  views/
    AuthView.tsx
    DiscoverView.tsx
    HomeView.tsx
    WorkspaceView.tsx
  App.tsx
  App.module.css
  main.tsx
```

## 核心设计

### 1. 工作台结构

项目采用单页状态切换，不引入额外路由库，保持结构简单。当前主要视图有：

- `HomeView`：首页入口与新项目创建
- `AuthView`：登录 / 注册
- `WorkspaceView`：主工作台与生成预览
- `DiscoverView`：应用发现与点赞

### 2. 生成思路

“应用生成”当前不是自由代码生成，而是规则驱动的页面生成器：

- 先根据用户提示词构造规划结果
- 再通过设计问题收集关键选择
- 最后由生成器输出预览页面

这样做的好处是稳定、可控、易于演示，也更容易扩展成多轮修改和版本能力。

### 3. 数据策略

- `Supabase`：认证、项目、点赞
- `localStorage`：当前用户工作流会话、临时状态恢复

这个分层能在不引入复杂后端的前提下，满足“真实交互 + 数据持久化”的题目要求。

## 本地运行

### 1. 安装依赖

```bash
npm install
```

### 2. 配置环境变量

复制 `.env.example` 为 `.env.local`，并填入 Supabase 项目配置：

```env
VITE_SUPABASE_URL=https://your-project-ref.supabase.co
VITE_SUPABASE_PUBLISHABLE_KEY=your_publishable_key
```

### 3. 启动开发环境

```bash
npm run dev
```

### 4. 构建生产版本

```bash
npm run build
```

### 5. 本地预览构建结果

```bash
npm run preview
```

## Supabase 说明

当前前端依赖 Supabase 完成以下能力：

- 用户登录与注册
- `projects` 表读取与写入
- `likes` 表点赞状态管理

如果你使用了点赞计数触发器方案，建议把 `projects.like_number` 的更新放在数据库侧完成，而不是由前端直接更新。

## 推荐演示路径

1. 打开首页并登录
2. 创建一个新项目
3. 输入需求，触发生成流程
4. 完成设计确认，查看右侧预览
5. 进入发现页查看项目卡片
6. 对项目点赞 / 取消点赞
7. 刷新页面，确认数据仍能恢复

## 当前完成度判断

如果以“笔试交付 Demo”而不是“完整平台”来衡量，我认为当前完成度约为 **75%-80%**。

已经具备较好的产品原型说服力，但仍有几块值得继续投入：

- 版本能力
- 更真实的生成能力
- 公共发现流
- 自动化测试和异常处理

## 相关文档

- [实现说明](C:/bryan/myProjects/AtomsDemo/笔试实现说明.md)
- [Repository Guidelines](C:/bryan/myProjects/AtomsDemo/AGENTS.md)

如果继续迭代，优先级应当是：先稳主链路，再补版本能力和生成能力，最后才扩展分享、社区和更复杂的产品外围功能。
