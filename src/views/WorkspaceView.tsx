import type { KeyboardEvent } from "react";
import styles from "../App.module.css";
import type { DesignOption, DesignQuestion, PlannerTask, ProjectSession } from "../types/app";

type WorkspaceViewProps = {
  sidebarOpen: boolean;
  activeProjectName: string;
  activeSession: ProjectSession;
  activeQuestion: DesignQuestion | null;
  currentTask: PlannerTask | null;
  inputLocked: boolean;
  activeGeneratedAppTitle: string | null;
  activeGeneratedAppPreviewHtml: string | null;
  onToggleSidebar: () => void;
  onNewProject: () => void;
  onSignOut: () => void;
  onDecision: (option: DesignOption) => void;
  onPromptChange: (value: string) => void;
  onPromptKeyDown: (event: KeyboardEvent<HTMLTextAreaElement>) => void;
  onPromptSubmit: () => void;
};

export function WorkspaceView({
  sidebarOpen,
  activeProjectName,
  activeSession,
  activeQuestion,
  currentTask,
  inputLocked,
  activeGeneratedAppTitle,
  activeGeneratedAppPreviewHtml,
  onToggleSidebar,
  onNewProject,
  onSignOut,
  onDecision,
  onPromptChange,
  onPromptKeyDown,
  onPromptSubmit,
}: WorkspaceViewProps) {
  return (
    <section className={styles.workspace}>
      <header className={styles.topbar}>
        <div className={styles.topbarBrand}>
          <button
            aria-expanded={sidebarOpen}
            aria-label="打开工作台侧边栏"
            className={styles.logoButton}
            onClick={onToggleSidebar}
            type="button"
          >
            <span className={styles.logoMark} />
            <span className={styles.logoWordmark}>Atoms</span>
          </button>
          <div>
            <div className={styles.topbarLabel}>当前项目</div>
            <h2 className={styles.topbarTitle}>{activeProjectName}</h2>
          </div>
        </div>
        <div className={styles.topbarActions}>
          <button className={styles.ghostButton} onClick={onNewProject} type="button">
            新建项目
          </button>
          <button className={styles.ghostButton} onClick={onSignOut} type="button">
            退出登录
          </button>
        </div>
      </header>

      <div className={styles.workspaceGrid}>
        <main className={styles.chatColumn}>
          <div className={styles.chatPanel}>
            <div className={styles.panelHeader}>
              <span className={styles.panelEyebrow}>对话区</span>
            </div>

            <div className={styles.messageList}>
              {activeSession.messages.length === 0 ? <div className={styles.emptyState}>从首页创建一个项目后，这里会开始规划、设计和构建流程。</div> : null}
              {activeSession.messages.map((message) => (
                <article key={message.id} className={message.role === "user" ? styles.userMessage : styles.agentMessage}>
                  {message.role === "agent" ? (
                    <div className={styles.messageHeader}>
                      <div className={styles.agentIdentity}>
                        <span className={styles.avatar}>{message.author?.slice(0, 1)}</span>
                        <div>
                          <span className={styles.messageRole}>{message.author}</span>
                          {message.kind === "thinking" ? <span className={styles.agentRoleText}>思考中</span> : null}
                        </div>
                      </div>
                      {message.kind === "thinking" ? <span className={styles.spinner} aria-hidden="true" /> : null}
                      {message.kind === "building" ? (
                        <span className={styles.buildingDots} aria-hidden="true">
                          <span />
                          <span />
                          <span />
                        </span>
                      ) : null}
                    </div>
                  ) : (
                    <span className={styles.messageRole}>用户</span>
                  )}
                  <p>{message.content}</p>
                  {message.kind === "tasks" && message.tasks ? (
                    <div className={styles.taskListInline}>
                      {message.tasks.map((task) => (
                        <div key={task.id} className={styles.taskInlineCard}>
                          <strong>{task.title}</strong>
                          <span>{task.detail}</span>
                        </div>
                      ))}
                    </div>
                  ) : null}
                </article>
              ))}
            </div>

            {activeSession.stage === "awaiting-decisions" && activeQuestion ? (
              <div className={styles.questionDock}>
                <div className={styles.questionHeader}>
                  <div>
                    <span className={styles.panelEyebrow}>设计师提问</span>
                    <h4>{activeQuestion.label}</h4>
                  </div>
                  <span className={styles.inlineMeta}>{currentTask?.title}</span>
                </div>
                <div className={styles.choiceList}>
                  {activeQuestion.options.map((option) => (
                    <button key={option.value} className={styles.choiceCard} onClick={() => onDecision(option)} type="button">
                      <strong>{option.label}</strong>
                      <span>{option.description}</span>
                    </button>
                  ))}
                </div>
              </div>
            ) : null}

            <div className={styles.composer}>
              <textarea
                disabled={inputLocked}
                id="promptInput"
                className={styles.promptInput}
                onChange={(event) => onPromptChange(event.target.value)}
                onKeyDown={onPromptKeyDown}
                placeholder={inputLocked ? "构建师正在写代码..." : "例如：把主色换成蓝色，首屏更简洁一点"}
                value={activeSession.promptInput}
              />
              <div className={styles.composerActions}>
                <button aria-label="发送需求" className={styles.sendButton} disabled={inputLocked} onClick={onPromptSubmit} type="button">
                  <span className={styles.sendArrow}>↑</span>
                </button>
              </div>
            </div>
          </div>
        </main>

        <aside className={styles.viewerColumn}>
          <div className={styles.viewerPanel}>
            <div className={styles.panelHeader}>
              <div>
                <span className={styles.panelEyebrow}>应用区</span>
                <h3 className={styles.sectionTitle}>{activeGeneratedAppTitle ?? "等待构建输出"}</h3>
              </div>
              <span className={styles.viewerBadge}>{activeGeneratedAppPreviewHtml ? "已生成" : "构建中"}</span>
            </div>
            <div className={styles.viewerPlaceholder}>
              {activeGeneratedAppPreviewHtml && activeGeneratedAppTitle ? (
                <div className={styles.previewFrameShell}>
                  <iframe className={styles.previewFrame} srcDoc={activeGeneratedAppPreviewHtml} title={`${activeGeneratedAppTitle} 预览`} />
                </div>
              ) : (
                <>
                  <div className={styles.viewerPlaceholderMark}>App Viewer</div>
                  <h4>构建师完成后会在这里展示网页应用</h4>
                  <p>当前先保留规划、设计和构建流程。等构建阶段结束，右侧会直接渲染当前项目的首版网页。</p>
                </>
              )}
            </div>
          </div>
        </aside>
      </div>
    </section>
  );
}
