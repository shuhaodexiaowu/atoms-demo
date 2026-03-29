import type { KeyboardEvent, RefObject } from "react";
import styles from "../App.module.css";
import type { User } from "@supabase/supabase-js";
import { templateIdeas } from "../types/app";

type HomeViewProps = {
  currentUser: User | null;
  homePrompt: string;
  homeBusy: boolean;
  homeError: string;
  homePromptRef: RefObject<HTMLTextAreaElement | null>;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onGoWorkspace: () => void;
  onOpenAuth: () => void;
  onHomePromptChange: (value: string) => void;
  onHomePromptKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onHomeSubmit: () => void;
  onTemplateSelect: (idea: string) => void;
};

export function HomeView({
  currentUser,
  homePrompt,
  homeBusy,
  homeError,
  homePromptRef,
  sidebarOpen,
  onToggleSidebar,
  onGoWorkspace,
  onOpenAuth,
  onHomePromptChange,
  onHomePromptKeyDown,
  onHomeSubmit,
  onTemplateSelect,
}: HomeViewProps) {
  return (
    <section className={styles.homeView}>
      <div className={styles.bgGlow} />
      <header className={styles.homeTopbar}>
        <div className={styles.topbarBrand}>
          <button
            aria-expanded={sidebarOpen}
            aria-label="打开项目侧边栏"
            className={styles.logoButton}
            onClick={onToggleSidebar}
            type="button"
          >
            <span className={styles.logoMark} />
            <span className={styles.logoWordmark}>Atoms</span>
          </button>
        </div>
        <div className={styles.topbarActions}>
          {currentUser ? <span className={styles.userPill}>{currentUser.email}</span> : null}
          {currentUser ? (
            <button className={styles.ghostButton} onClick={onGoWorkspace} type="button">
              进入工作台
            </button>
          ) : (
            <button className={styles.ghostButton} onClick={onOpenAuth} type="button">
              登录 / 注册
            </button>
          )}
        </div>
      </header>

      <div className={styles.homeGrid}>
        <main className={styles.heroPanel}>
          <div className={styles.brandRow}>
            <span className={styles.brandDot} />
            <span className={styles.brandWordmark}>Build with AI employees</span>
          </div>
          <h1 className={styles.heroTitle}>把想法变成可销售的产品。</h1>
          <p className={styles.heroBody}>
            用一组 AI 员工验证需求、拆解任务、设计页面并开始构建。把研究、规划、编码和后续迭代放进同一个工作台里。
          </p>
          <div className={styles.heroComposer}>
            <label className={styles.inputLabel} htmlFor="homePrompt">
              你想构建什么？
            </label>
            <textarea
              ref={homePromptRef}
              id="homePrompt"
              className={styles.heroInput}
              onChange={(event) => onHomePromptChange(event.target.value)}
              onKeyDown={onHomePromptKeyDown}
              placeholder={currentUser ? "例如：做一个 AI 员工驱动的 SaaS 落地页" : "先登录，再输入你的项目想法"}
              value={homePrompt}
            />
            <button className={styles.heroSendButton} disabled={homeBusy} onClick={onHomeSubmit} type="button">
              <span className={styles.sendArrow}>↑</span>
            </button>
          </div>
          {homeError ? <div className={styles.authError}>{homeError}</div> : null}
          <div className={styles.templateRow}>
            {templateIdeas.map((idea) => (
              <button key={idea} className={styles.templateChip} onClick={() => onTemplateSelect(idea)} type="button">
                {idea}
              </button>
            ))}
          </div>
        </main>

        <aside className={styles.homeAside}>
          <div className={styles.featureCard}>
            <span className={styles.featureIndex}>01</span>
            <strong>AI 员工验证想法</strong>
            <p>先判断需求是否清晰，再拆成合理子任务，避免一开始就直接盲做页面。</p>
          </div>
          <div className={styles.featureCard}>
            <span className={styles.featureIndex}>02</span>
            <strong>从对话直接生成项目</strong>
            <p>首页输入一句话就创建项目，并立刻进入规划、设计、构建这条工作流。</p>
          </div>
          <div className={styles.featureCard}>
            <span className={styles.featureIndex}>03</span>
            <strong>继续优化和切换项目</strong>
            <p>项目保存在你的账号下，之后可以切回旧项目继续调整颜色、结构和模块。</p>
          </div>
        </aside>
      </div>
    </section>
  );
}
