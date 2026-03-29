type AppKind = "landing" | "table";

type PlannerTask = {
  id: string;
  title: string;
  detail: string;
};

type PlanningResult = {
  appKind: AppKind;
  summary: string;
  tasks: PlannerTask[];
  questions: Array<{
    id: string;
    taskId: string;
    label: string;
    options: Array<{
      value: string;
      label: string;
      description: string;
    }>;
  }>;
};

export type GeneratedApp = {
  title: string;
  subtitle: string;
  appKind: AppKind;
  summary: string;
  previewHtml: string;
};

type BuildAppInput = {
  prompt: string;
  projectName: string;
  planning: PlanningResult;
  selectedAnswers: Record<string, string>;
};

type LandingTone = "enterprise" | "tech-forward" | "editorial";
type LandingFocus = "conversion" | "features" | "trust";
type LandingCta = "start-now" | "book-demo" | "view-plan";
type TableLayout = "compact-grid" | "cards-table" | "split-layout";
type TableFocus = "search-filter" | "batch-actions" | "analytics";
type TableTone = "ops-console" | "data-lab" | "light-tool";

function escapeHtml(value: string) {
  return value
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll("\"", "&quot;")
    .replaceAll("'", "&#39;");
}

function pickLandingTone(value?: string): LandingTone {
  if (value === "enterprise" || value === "tech-forward" || value === "editorial") {
    return value;
  }
  return "tech-forward";
}

function pickLandingFocus(value?: string): LandingFocus {
  if (value === "conversion" || value === "features" || value === "trust") {
    return value;
  }
  return "conversion";
}

function pickLandingCta(value?: string): LandingCta {
  if (value === "start-now" || value === "book-demo" || value === "view-plan") {
    return value;
  }
  return "start-now";
}

function pickTableLayout(value?: string): TableLayout {
  if (value === "compact-grid" || value === "cards-table" || value === "split-layout") {
    return value;
  }
  return "cards-table";
}

function pickTableFocus(value?: string): TableFocus {
  if (value === "search-filter" || value === "batch-actions" || value === "analytics") {
    return value;
  }
  return "search-filter";
}

function pickTableTone(value?: string): TableTone {
  if (value === "ops-console" || value === "data-lab" || value === "light-tool") {
    return value;
  }
  return "data-lab";
}

function buildLandingApp(input: BuildAppInput): GeneratedApp {
  const tone = pickLandingTone(input.selectedAnswers.tone);
  const focus = pickLandingFocus(input.selectedAnswers.focus);
  const cta = pickLandingCta(input.selectedAnswers.cta);

  const toneMap: Record<LandingTone, { shell: string; surface: string; accent: string; muted: string; tag: string }> = {
    enterprise: {
      shell: "#f4efe8",
      surface: "#fffdfa",
      accent: "#17334a",
      muted: "#5f676f",
      tag: "Professional B2B",
    },
    "tech-forward": {
      shell: "#eef4ea",
      surface: "#fffef9",
      accent: "#345f1d",
      muted: "#59634f",
      tag: "Product Velocity",
    },
    editorial: {
      shell: "#f3ece5",
      surface: "#fffaf3",
      accent: "#5a2d18",
      muted: "#73665e",
      tag: "Editorial Brand",
    },
  };

  const focusMap: Record<LandingFocus, { sectionTitle: string; sectionBody: string; sectionItems: string[] }> = {
    conversion: {
      sectionTitle: "把首屏转成可以直接成交的入口",
      sectionBody: "首屏先讲清楚价值，再把行动按钮和承诺一起打强，减少用户判断成本。",
      sectionItems: ["更清晰的价值主张", "更明确的行动按钮", "更短的决策路径"],
    },
    features: {
      sectionTitle: "用模块化信息解释产品能力",
      sectionBody: "把复杂能力拆成更容易理解的几块，让访问者快速知道产品能做什么、为什么值得。",
      sectionItems: ["功能区块更完整", "能力解释更聚焦", "适合产品导向型官网"],
    },
    trust: {
      sectionTitle: "先建立信任，再推动转化",
      sectionBody: "通过客户反馈、数据指标和实施方式，让访问者先放心，再继续深入了解。",
      sectionItems: ["客户背书更突出", "指标展示更醒目", "适合 ToB 决策流程"],
    },
  };

  const ctaMap: Record<LandingCta, { primary: string; secondary: string }> = {
    "start-now": { primary: "立即试用", secondary: "查看产品导览" },
    "book-demo": { primary: "预约演示", secondary: "获取实施方案" },
    "view-plan": { primary: "查看方案", secondary: "了解功能清单" },
  };

  const heroTitle = input.projectName || "新网页应用";
  const heroBody = `围绕“${input.prompt}”生成的首版页面，已按规划师拆出的任务和设计师确认的关键决策完成首轮结构搭建。`;
  const toneConfig = toneMap[tone];
  const focusConfig = focusMap[focus];
  const ctaConfig = ctaMap[cta];

  return {
    title: heroTitle,
    subtitle: "Landing Page",
    appKind: "landing",
    summary: `已生成落地页首版，当前语气为 ${toneConfig.tag}，重点突出${focusConfig.sectionTitle.replace("把", "").replace("用", "")}。`,
    previewHtml: `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(heroTitle)}</title>
    <style>
      :root {
        --shell: ${toneConfig.shell};
        --surface: ${toneConfig.surface};
        --accent: ${toneConfig.accent};
        --muted: ${toneConfig.muted};
        --line: rgba(24, 23, 20, 0.12);
        --text: #171612;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif;
        background:
          radial-gradient(circle at top left, rgba(255,255,255,0.92), transparent 34%),
          linear-gradient(180deg, var(--shell), #f7f3ec 60%, #efe7db);
        color: var(--text);
      }
      .page {
        width: min(1120px, calc(100vw - 40px));
        margin: 0 auto;
        padding: 28px 0 40px;
      }
      .hero {
        background: var(--surface);
        border: 1px solid var(--line);
        border-radius: 28px;
        padding: 28px;
        box-shadow: 0 18px 50px rgba(31, 27, 19, 0.08);
      }
      .eyebrow {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 999px;
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
        background: rgba(255,255,255,0.74);
        color: var(--muted);
      }
      .eyebrow::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--accent);
      }
      h1 {
        margin: 18px 0 0;
        max-width: 10ch;
        font-family: Georgia, "Times New Roman", serif;
        font-size: clamp(44px, 8vw, 84px);
        line-height: 0.92;
        letter-spacing: -0.05em;
      }
      .hero p {
        max-width: 52ch;
        color: var(--muted);
        line-height: 1.8;
        margin: 18px 0 0;
      }
      .hero-actions {
        display: flex;
        flex-wrap: wrap;
        gap: 12px;
        margin-top: 24px;
      }
      .primary,
      .secondary {
        border-radius: 999px;
        padding: 14px 18px;
        font-weight: 700;
        text-decoration: none;
      }
      .primary {
        background: var(--accent);
        color: #f9f8f2;
      }
      .secondary {
        border: 1px solid var(--line);
        color: var(--text);
        background: rgba(255,255,255,0.76);
      }
      .grid {
        display: grid;
        grid-template-columns: 1.3fr 0.9fr;
        gap: 18px;
        margin-top: 18px;
      }
      .card {
        background: rgba(255,255,255,0.74);
        border: 1px solid var(--line);
        border-radius: 24px;
        padding: 22px;
        box-shadow: 0 14px 34px rgba(31, 27, 19, 0.06);
      }
      .card h2,
      .card h3 {
        margin: 0;
        font-family: Georgia, "Times New Roman", serif;
      }
      .card p {
        color: var(--muted);
        line-height: 1.75;
      }
      ul {
        margin: 18px 0 0;
        padding: 0;
        list-style: none;
        display: grid;
        gap: 12px;
      }
      li {
        padding: 14px 16px;
        border-radius: 16px;
        background: rgba(255,255,255,0.72);
        border: 1px solid rgba(24, 23, 20, 0.08);
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(3, minmax(0, 1fr));
        gap: 12px;
        margin-top: 18px;
      }
      .stat {
        padding: 16px;
        border-radius: 18px;
        background: rgba(255,255,255,0.82);
        border: 1px solid rgba(24, 23, 20, 0.08);
      }
      .stat strong {
        display: block;
        font-size: 24px;
      }
      .stat span {
        display: block;
        margin-top: 6px;
        color: var(--muted);
      }
      @media (max-width: 820px) {
        .page { width: min(100vw - 24px, 1120px); }
        .grid { grid-template-columns: 1fr; }
        .stats { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main class="page">
      <section class="hero">
        <span class="eyebrow">${escapeHtml(toneConfig.tag)}</span>
        <h1>${escapeHtml(heroTitle)}</h1>
        <p>${escapeHtml(heroBody)}</p>
        <div class="hero-actions">
          <a href="#" class="primary">${escapeHtml(ctaConfig.primary)}</a>
          <a href="#" class="secondary">${escapeHtml(ctaConfig.secondary)}</a>
        </div>
        <div class="stats">
          <div class="stat"><strong>3 步</strong><span>从需求到首版上线结构</span></div>
          <div class="stat"><strong>4 个模块</strong><span>按照规划任务组织页面</span></div>
          <div class="stat"><strong>1 次确认</strong><span>关键设计决策已经锁定</span></div>
        </div>
      </section>
      <section class="grid">
        <article class="card">
          <h2>${escapeHtml(focusConfig.sectionTitle)}</h2>
          <p>${escapeHtml(focusConfig.sectionBody)}</p>
          <ul>
            ${focusConfig.sectionItems.map((item) => `<li>${escapeHtml(item)}</li>`).join("")}
          </ul>
        </article>
        <article class="card">
          <h3>当前构建策略</h3>
          <p>${escapeHtml(input.planning.summary)}</p>
          <ul>
            ${input.planning.tasks.map((task) => `<li><strong>${escapeHtml(task.title)}</strong><br />${escapeHtml(task.detail)}</li>`).join("")}
          </ul>
        </article>
      </section>
    </main>
  </body>
</html>`,
  };
}

function buildTableApp(input: BuildAppInput): GeneratedApp {
  const layout = pickTableLayout(input.selectedAnswers.layout);
  const focus = pickTableFocus(input.selectedAnswers.focus);
  const tone = pickTableTone(input.selectedAnswers.tone);

  const toneMap: Record<TableTone, { shell: string; surface: string; accent: string; panel: string; tag: string }> = {
    "ops-console": {
      shell: "#edf1ee",
      surface: "#fdfefc",
      accent: "#284a39",
      panel: "#f4f7f4",
      tag: "Operations Console",
    },
    "data-lab": {
      shell: "#eef2f6",
      surface: "#fbfdff",
      accent: "#1d4870",
      panel: "#f4f8fb",
      tag: "Data Lab",
    },
    "light-tool": {
      shell: "#f4efe9",
      surface: "#fffdf9",
      accent: "#5d4624",
      panel: "#f7f2ea",
      tag: "Light Tool",
    },
  };

  const focusMap: Record<TableFocus, { toolbar: string[]; summary: string }> = {
    "search-filter": {
      toolbar: ["全局搜索", "状态筛选", "创建视图"],
      summary: "工具栏先解决定位和筛选效率，适合高频查找数据。",
    },
    "batch-actions": {
      toolbar: ["批量标记", "批量导出", "批量分配"],
      summary: "工具栏更强调执行动作，适合运营处理型页面。",
    },
    analytics: {
      toolbar: ["趋势切换", "导出看板", "口径说明"],
      summary: "先把关键指标和看板放前面，适合分析场景。",
    },
  };

  const layoutTitle =
    layout === "compact-grid" ? "紧凑表格视图" : layout === "split-layout" ? "左右分栏视图" : "卡片与表格混排";
  const toneConfig = toneMap[tone];
  const focusConfig = focusMap[focus];
  const title = input.projectName || "数据工作台";

  return {
    title,
    subtitle: "Table App",
    appKind: "table",
    summary: `已生成表格应用首版，当前采用 ${layoutTitle}，操作重点是${focusConfig.toolbar[0]}。`,
    previewHtml: `<!doctype html>
<html lang="zh-CN">
  <head>
    <meta charset="UTF-8" />
    <meta name="viewport" content="width=device-width, initial-scale=1.0" />
    <title>${escapeHtml(title)}</title>
    <style>
      :root {
        --shell: ${toneConfig.shell};
        --surface: ${toneConfig.surface};
        --panel: ${toneConfig.panel};
        --accent: ${toneConfig.accent};
        --line: rgba(25, 24, 21, 0.1);
        --text: #171612;
        --muted: #66717b;
      }
      * { box-sizing: border-box; }
      body {
        margin: 0;
        font-family: "Segoe UI", "PingFang SC", sans-serif;
        background: linear-gradient(180deg, var(--shell), #f6f8fa);
        color: var(--text);
      }
      .app {
        width: min(1180px, calc(100vw - 32px));
        margin: 0 auto;
        padding: 22px 0 32px;
      }
      .shell {
        background: rgba(255,255,255,0.82);
        border: 1px solid var(--line);
        border-radius: 26px;
        overflow: hidden;
        box-shadow: 0 20px 46px rgba(29, 32, 37, 0.08);
      }
      .topbar {
        display: flex;
        justify-content: space-between;
        gap: 16px;
        padding: 18px 20px;
        border-bottom: 1px solid var(--line);
        background: var(--surface);
      }
      .tag {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        padding: 8px 12px;
        border-radius: 999px;
        background: var(--panel);
        color: var(--muted);
        font-size: 12px;
        letter-spacing: 0.12em;
        text-transform: uppercase;
      }
      .tag::before {
        content: "";
        width: 8px;
        height: 8px;
        border-radius: 999px;
        background: var(--accent);
      }
      h1 {
        margin: 10px 0 0;
        font-size: 30px;
      }
      p {
        color: var(--muted);
        line-height: 1.7;
      }
      .toolbar {
        display: flex;
        flex-wrap: wrap;
        gap: 10px;
        padding: 16px 20px;
        background: var(--panel);
        border-bottom: 1px solid var(--line);
      }
      .chip {
        padding: 10px 14px;
        border-radius: 999px;
        border: 1px solid var(--line);
        background: rgba(255,255,255,0.86);
      }
      .content {
        display: grid;
        grid-template-columns: ${layout === "split-layout" ? "280px 1fr" : "1fr"};
        gap: 18px;
        padding: 20px;
      }
      .sidebar {
        display: ${layout === "split-layout" ? "block" : "none"};
        padding: 18px;
        border-radius: 22px;
        background: var(--panel);
        border: 1px solid var(--line);
      }
      .stats {
        display: grid;
        grid-template-columns: repeat(${layout === "compact-grid" ? "4" : "3"}, minmax(0, 1fr));
        gap: 12px;
      }
      .stat {
        padding: 16px;
        border-radius: 20px;
        background: var(--panel);
        border: 1px solid var(--line);
      }
      .table-card {
        margin-top: 18px;
        border: 1px solid var(--line);
        border-radius: 22px;
        overflow: hidden;
        background: var(--surface);
      }
      table {
        width: 100%;
        border-collapse: collapse;
      }
      th, td {
        padding: 14px 16px;
        text-align: left;
        border-bottom: 1px solid var(--line);
      }
      th {
        font-size: 12px;
        letter-spacing: 0.08em;
        text-transform: uppercase;
        color: var(--muted);
        background: rgba(255,255,255,0.82);
      }
      .pill {
        display: inline-block;
        padding: 6px 10px;
        border-radius: 999px;
        background: rgba(40, 74, 57, 0.1);
        color: var(--accent);
      }
      @media (max-width: 840px) {
        .app { width: min(100vw - 20px, 1180px); }
        .content { grid-template-columns: 1fr; }
        .sidebar { display: none; }
        .stats { grid-template-columns: 1fr; }
      }
    </style>
  </head>
  <body>
    <main class="app">
      <section class="shell">
        <header class="topbar">
          <div>
            <span class="tag">${escapeHtml(toneConfig.tag)}</span>
            <h1>${escapeHtml(title)}</h1>
            <p>${escapeHtml(input.prompt)}</p>
          </div>
          <div>
            <p>${escapeHtml(focusConfig.summary)}</p>
          </div>
        </header>
        <div class="toolbar">
          ${focusConfig.toolbar.map((item) => `<span class="chip">${escapeHtml(item)}</span>`).join("")}
        </div>
        <div class="content">
          <aside class="sidebar">
            <strong>${escapeHtml(layoutTitle)}</strong>
            <p>当前页面按规划师任务和设计师确认结果，生成了一版适合继续迭代的数据工作台。</p>
          </aside>
          <section>
            <div class="stats">
              <div class="stat"><strong>128</strong><p>总记录数</p></div>
              <div class="stat"><strong>18</strong><p>待处理项目</p></div>
              <div class="stat"><strong>92%</strong><p>本周完成率</p></div>
              ${layout === "compact-grid" ? '<div class="stat"><strong>3.2m</strong><p>平均处理时长</p></div>' : ""}
            </div>
            <div class="table-card">
              <table>
                <thead>
                  <tr>
                    <th>项目</th>
                    <th>负责人</th>
                    <th>状态</th>
                    <th>更新时间</th>
                  </tr>
                </thead>
                <tbody>
                  <tr><td>北区线索清洗</td><td>运营组</td><td><span class="pill">进行中</span></td><td>10:24</td></tr>
                  <tr><td>财务对账校验</td><td>财务组</td><td><span class="pill">待复核</span></td><td>09:18</td></tr>
                  <tr><td>客户回访看板</td><td>增长组</td><td><span class="pill">已完成</span></td><td>昨天</td></tr>
                  <tr><td>季度目标拆解</td><td>销售组</td><td><span class="pill">新建</span></td><td>昨天</td></tr>
                </tbody>
              </table>
            </div>
          </section>
        </div>
      </section>
    </main>
  </body>
</html>`,
  };
}

export function buildGeneratedApp(input: BuildAppInput): GeneratedApp {
  if (input.planning.appKind === "table") {
    return buildTableApp(input);
  }

  return buildLandingApp(input);
}
