import type { MouseEvent as ReactMouseEvent } from "react";
import styles from "../App.module.css";
import type { ProjectCard, ProjectMenuState } from "../types/app";

type ProjectSidebarProps = {
  visible: boolean;
  userLabel: string;
  currentUserEmail: string | null;
  projectsLoading: boolean;
  projects: ProjectCard[];
  activeProjectId: string | null;
  projectMenu: ProjectMenuState | null;
  onClose: () => void;
  onNewProject: () => void;
  onDiscover: () => void;
  onProjectClick: (projectId: string) => void;
  onProjectMenuToggle: (projectId: string, event: ReactMouseEvent<HTMLButtonElement>) => void;
  onProjectRename: (projectId: string) => void | Promise<void>;
  onProjectDelete: (projectId: string) => void | Promise<void>;
};

export function ProjectSidebar({
  visible,
  userLabel,
  currentUserEmail,
  projectsLoading,
  projects,
  activeProjectId,
  projectMenu,
  onClose,
  onNewProject,
  onDiscover,
  onProjectClick,
  onProjectMenuToggle,
  onProjectRename,
  onProjectDelete,
}: ProjectSidebarProps) {
  return (
    <>
      {visible ? <button aria-label="关闭侧边栏" className={styles.sidebarBackdrop} onClick={onClose} type="button" /> : null}

      <aside className={`${styles.sidebarDrawer} ${visible ? styles.sidebarDrawerOpen : ""}`}>
        <div className={styles.sidebarBrand}>
          <button aria-label="前往发现页" className={styles.sidebarBrandButton} onClick={onDiscover} type="button">
            <span className={styles.logoMark} />
            <div>
              <div className={styles.sidebarBrandName}>Atoms</div>
              <div className={styles.sidebarBrandCaption}>AI product studio</div>
            </div>
          </button>
        </div>

        <nav aria-label="侧边栏导航" className={styles.sidebarNav}>
          <button className={styles.sidebarNavItem} onClick={onNewProject} type="button">
            <strong>新项目</strong>
            <span>回到首页，立刻新建一个项目。</span>
          </button>
          <button className={styles.sidebarNavItem} onClick={onDiscover} type="button">
            <strong>发现</strong>
            <span>浏览首页入口、模板想法和已有流程。</span>
          </button>
        </nav>

        <div className={styles.sidebarContent}>
          <div className={`${styles.panel} ${styles.sidebarSection}`}>
            <div className={styles.panelHeader}>
              <span className={styles.panelEyebrow}>项目列表</span>
              <span className={styles.inlineMeta}>{projects.length}</span>
            </div>
            <div className={styles.projectList}>
              {projectsLoading ? <div className={styles.emptyState}>正在读取项目...</div> : null}
              {!projectsLoading && projects.length === 0 ? <div className={styles.emptyState}>还没有项目，先从“新项目”开始。</div> : null}
              {projects.map((project) => (
                <div key={project.id} className={`${styles.projectCard} ${project.id === activeProjectId ? styles.projectCardActive : ""}`}>
                  <button className={styles.projectCardMain} onClick={() => onProjectClick(project.id)} type="button">
                    <strong>{project.name}</strong>
                    <span className={styles.projectTimestamp}>{project.statusLabel}</span>
                  </button>
                  <div className={styles.projectActions}>
                    <button
                      aria-expanded={projectMenu?.projectId === project.id}
                      aria-label={`打开${project.name}的项目操作`}
                      className={styles.projectMenuTrigger}
                      onClick={(event) => onProjectMenuToggle(project.id, event)}
                      type="button"
                    >
                      <span />
                      <span />
                      <span />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

        </div>

        <div className={`${styles.panel} ${styles.sidebarProfile}`}>
          <div className={styles.panelHeader}>
            <span className={styles.panelEyebrow}>个人资料</span>
            <span className={styles.inlineMeta}>account</span>
          </div>
          <div className={styles.operatorName}>{userLabel}</div>
          <p className={styles.panelBody}>{currentUserEmail ?? "登录后可查看并管理你的项目。"}</p>
        </div>
      </aside>

      {projectMenu ? (
        <div className={styles.projectMenuPortal} style={{ top: projectMenu.top, left: projectMenu.left }}>
          <button className={styles.projectMenuAction} onClick={() => void onProjectRename(projectMenu.projectId)} type="button">
            重命名
          </button>
          <button
            className={`${styles.projectMenuAction} ${styles.projectMenuDanger}`}
            onClick={() => void onProjectDelete(projectMenu.projectId)}
            type="button"
          >
            删除
          </button>
        </div>
      ) : null}
    </>
  );
}
