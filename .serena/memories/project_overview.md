# AtomsDemo 项目概览

- 项目定位：一个面向笔试/MVP 场景的 `Atoms Mini Workspace`，目标是模拟 Atoms 风格的 AI 应用生成工作台。
- 当前状态：前端静态/半静态原型，重点完成 Welcome + Workspace 三栏布局、角色团队展示、消息时间线、预览 iframe、版本列表等 UI 骨架。
- 背景文档：根目录有 `开发任务清单.md`、`时间方案.md`、`系统设计草图.md`、`计划执行方案.md`，完整描述了产品边界、时间分配、系统设计和实现计划。
- 核心业务目标：支持用户进入工作台、输入需求生成网页应用原型、可视化预览、多轮修改、版本回退、localStorage 持久化、在线部署。
- 当前实现与目标差距：文档规划了 `generator / parser / storage / versioning / mockAgents / templates` 等模块，但代码尚未拆分，核心生成链路仍是 mock 数据 + 固定 `srcDoc` HTML。
- 技术栈：React 19 + TypeScript + Vite 7，样式以 CSS Modules + 全局 CSS 为主。
- 页面形态：单页面状态切换，不引入路由；视图仅 `welcome` 与 `workspace` 两态。
- 当前主要文件：`src/App.tsx`、`src/App.module.css`、`src/main.tsx`、`src/styles/global.css`。
