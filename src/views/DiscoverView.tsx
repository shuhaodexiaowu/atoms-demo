import { useMemo, useState, type MouseEvent } from "react";
import type { User } from "@supabase/supabase-js";
import styles from "../App.module.css";
import type { ProjectCard, ProjectLikeState } from "../types/app";

type DiscoverSort = "latest" | "popular";

type DiscoverViewProps = {
  currentUser: User | null;
  userLabel: string;
  projectsLoading: boolean;
  projects: ProjectCard[];
  projectLikes: Record<string, ProjectLikeState>;
  likePendingProjectId: string | null;
  sidebarOpen: boolean;
  onToggleSidebar: () => void;
  onGoWorkspace: () => void;
  onOpenAuth: () => void;
  onOpenProject: (projectId: string) => void;
  onToggleProjectLike: (projectId: string) => void;
};

function getAvatarLabel(userLabel: string) {
  const cleaned = userLabel.trim();
  return cleaned ? cleaned.slice(0, 1).toUpperCase() : "A";
}

function getCoverLabel(name: string) {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length >= 2) {
    return `${parts[0][0] ?? "A"}${parts[1][0] ?? "P"}`.toUpperCase();
  }

  return (parts[0]?.slice(0, 2) ?? "AP").toUpperCase();
}

function formatPublishedTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "刚刚发布";
  }

  const diff = Date.now() - date.getTime();
  const hour = 1000 * 60 * 60;
  const day = hour * 24;
  const week = day * 7;
  const month = day * 30;

  if (diff < hour) {
    return "刚刚发布";
  }

  if (diff < day) {
    return `${Math.max(1, Math.floor(diff / hour))} 小时前`;
  }

  if (diff < week) {
    return `${Math.floor(diff / day)} 天前`;
  }

  if (diff < month) {
    return `${Math.floor(diff / week)} 周前`;
  }

  return `${Math.floor(diff / month)} 个月前`;
}

export function DiscoverView({
  currentUser,
  userLabel,
  projectsLoading,
  projects,
  projectLikes,
  likePendingProjectId,
  sidebarOpen,
  onToggleSidebar,
  onGoWorkspace,
  onOpenAuth,
  onOpenProject,
  onToggleProjectLike,
}: DiscoverViewProps) {
  const [sortMode, setSortMode] = useState<DiscoverSort>("latest");
  const avatarLabel = getAvatarLabel(userLabel);
  const sortedProjects = useMemo(() => {
    const nextProjects = [...projects];
    if (sortMode === "popular") {
      nextProjects.sort((left, right) => {
        if (right.likeNumber !== left.likeNumber) {
          return right.likeNumber - left.likeNumber;
        }
        return new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime();
      });
      return nextProjects;
    }

    nextProjects.sort((left, right) => new Date(right.createdAt).getTime() - new Date(left.createdAt).getTime());
    return nextProjects;
  }, [projects, sortMode]);

  function handleLikeClick(event: MouseEvent<HTMLButtonElement>, projectId: string) {
    event.stopPropagation();
    if (!currentUser) {
      onOpenAuth();
      return;
    }
    onToggleProjectLike(projectId);
  }

  return (
    <section className={styles.discoverView}>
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

      <div className={styles.discoverHero}>
        <div className={styles.discoverToolbar}>
          <div className={styles.discoverHeading}>
            <h1 className={styles.discoverTitle}>发现应用世界</h1>
            <p className={styles.discoverBody}>浏览正在构建中的应用灵感。当前先展示你现有项目列表里的内容，用统一卡片样式集中查看。</p>
          </div>
          <label className={styles.discoverSort}>
            <span>排序</span>
            <select value={sortMode} onChange={(event) => setSortMode(event.target.value as DiscoverSort)}>
              <option value="latest">最新</option>
              <option value="popular">热门</option>
            </select>
          </label>
        </div>
      </div>

      <div className={styles.discoverGrid}>
        {projectsLoading ? <div className={styles.emptyState}>正在整理应用列表...</div> : null}
        {!projectsLoading && projects.length === 0 ? (
          <div className={styles.emptyState}>还没有应用可展示，先从“新项目”开始创建一个。</div>
        ) : null}
        {sortedProjects.map((project) => {
          const likeState = projectLikes[project.id] ?? { likeId: null, liked: false };
          const likePending = likePendingProjectId === project.id;

          return (
            <article key={project.id} className={styles.discoverCard}>
              <button className={styles.discoverCardLink} onClick={() => onOpenProject(project.id)} type="button">
                <div className={styles.discoverCover}>
                  <div className={styles.discoverCoverLabel}>{getCoverLabel(project.name)}</div>
                </div>
                <div className={styles.discoverCardBody}>
                  <div className={styles.discoverAuthorRow}>
                    <div className={styles.discoverAvatar}>{avatarLabel}</div>
                    <div className={styles.discoverAuthorMeta}>
                      <strong>{project.name}</strong>
                      <span>{userLabel}</span>
                    </div>
                  </div>
                </div>
              </button>
              <div className={styles.discoverStats}>
                <button
                  aria-label={likeState.liked ? `取消点赞 ${project.name}` : `点赞 ${project.name}`}
                  className={`${styles.likeButton} ${likeState.liked ? styles.likeButtonActive : ""}`}
                  disabled={likePending}
                  onClick={(event) => handleLikeClick(event, project.id)}
                  type="button"
                >
                  <span className={styles.likeButtonIcon}>{likeState.liked ? "♥" : "♡"}</span>
                  <span>{project.likeNumber}</span>
                </button>
                <span>{formatPublishedTime(project.createdAt)}</span>
              </div>
            </article>
          );
        })}
      </div>
    </section>
  );
}
