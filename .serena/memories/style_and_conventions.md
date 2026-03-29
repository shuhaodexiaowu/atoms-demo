# 风格与约定

- 语言：代码与配置使用英文标识；项目说明文档与 UI 文案大量使用中文。
- 编码风格：TypeScript 开启 `strict`、`noUnusedLocals`、`noUnusedParameters`、`noFallthroughCasesInSwitch`。
- React 风格：函数组件 + Hooks；当前 `App.tsx` 使用 `useState`、`useMemo`。
- 架构倾向：遵循 KISS/YAGNI，避免过度设计；当前阶段先完成单页面状态切换和 mock 骨架，再补模块化生成逻辑。
- 样式方案：`App.module.css` 承担组件级样式，`src/styles/global.css` 提供 reset 与全局字体/背景；视觉偏暖白工作台风格。
- 命名：类型与组件用 PascalCase，变量/状态用 camelCase，CSS Modules 使用语义化类名。
- 设计原则：文档明确强调 KISS、YAGNI、DRY、SOLID，建议后续把 `App.tsx` 中的数据结构、生成器、存储、版本管理拆分成独立模块。
