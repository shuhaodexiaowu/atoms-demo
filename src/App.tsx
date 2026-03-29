import { useEffect, useRef, useState, type KeyboardEvent, type MouseEvent as ReactMouseEvent } from "react";
import type { User } from "@supabase/supabase-js";
import styles from "./App.module.css";
import { ProjectSidebar } from "./components/ProjectSidebar";
import { buildGeneratedApp, type GeneratedApp } from "./lib/app-generator";
import { isSupabaseConfigured, supabase } from "./lib/supabase";
import type {
  AppKind,
  AuthMode,
  DesignOption,
  LikeRow,
  Message,
  PlannerTask,
  PlanningResult,
  ProjectCard,
  ProjectLikeState,
  ProjectMenuState,
  ProjectRow,
  ProjectSession,
  ProjectSessionMap,
  View,
} from "./types/app";
import { AuthView } from "./views/AuthView";
import { DiscoverView } from "./views/DiscoverView";
import { HomeView } from "./views/HomeView";
import { WorkspaceView } from "./views/WorkspaceView";

const sessionStoragePrefix = "atoms-project-sessions";

function createId(prefix: string) {
  return `${prefix}-${Math.random().toString(36).slice(2, 8)}`;
}

function createEmptySession(): ProjectSession {
  return {
    stage: "idle",
    messages: [],
    planningResult: null,
    selectedAnswers: {},
    activeQuestionIndex: 0,
    promptInput: "",
    sourcePrompt: "",
    generatedApp: null,
  };
}

function getSessionStorageKey(userId: string) {
  return `${sessionStoragePrefix}:${userId}`;
}

function normalizeSession(value: unknown): ProjectSession {
  if (!value || typeof value !== "object") {
    return createEmptySession();
  }

  const candidate = value as Partial<ProjectSession>;
  return {
    stage: candidate.stage ?? "idle",
    messages: Array.isArray(candidate.messages) ? candidate.messages : [],
    planningResult: candidate.planningResult ?? null,
    selectedAnswers: candidate.selectedAnswers && typeof candidate.selectedAnswers === "object" ? candidate.selectedAnswers : {},
    activeQuestionIndex: typeof candidate.activeQuestionIndex === "number" ? candidate.activeQuestionIndex : 0,
    promptInput: typeof candidate.promptInput === "string" ? candidate.promptInput : "",
    sourcePrompt: typeof candidate.sourcePrompt === "string" ? candidate.sourcePrompt : "",
    generatedApp:
      candidate.generatedApp && typeof candidate.generatedApp === "object"
        ? (candidate.generatedApp as GeneratedApp)
        : null,
  };
}

function loadStoredSessions(userId: string): ProjectSessionMap {
  if (typeof window === "undefined") {
    return {};
  }

  try {
    const raw = window.localStorage.getItem(getSessionStorageKey(userId));
    if (!raw) {
      return {};
    }

    const parsed = JSON.parse(raw) as Record<string, unknown>;
    return Object.fromEntries(Object.entries(parsed).map(([projectId, session]) => [projectId, normalizeSession(session)]));
  } catch {
    return {};
  }
}

function detectAppKind(prompt: string): AppKind {
  const lowerPrompt = prompt.toLowerCase();
  if (
    lowerPrompt.includes("table") ||
    prompt.includes("表格") ||
    prompt.includes("列表") ||
    prompt.includes("管理") ||
    prompt.includes("搜索")
  ) {
    return "table";
  }

  return "landing";
}

function buildPlanningResult(prompt: string): PlanningResult {
  const appKind = detectAppKind(prompt);

  if (appKind === "table") {
    const tasks: PlannerTask[] = [
      {
        id: "table-task-1",
        title: "定义应用场景",
        detail: "识别数据主题、主要使用者和页面的核心目标。",
      },
      {
        id: "table-task-2",
        title: "安排操作区",
        detail: "确认搜索、筛选、批量操作和主按钮的优先级。",
      },
      {
        id: "table-task-3",
        title: "控制信息密度",
        detail: "决定使用紧凑表格、卡片混排还是左右分栏。",
      },
      {
        id: "table-task-4",
        title: "补充辅助模块",
        detail: "决定是否突出统计卡片、状态筛选和顶部摘要。",
      },
    ];

    return {
      appKind,
      summary: "我把这个需求识别为 Table App，会围绕数据主题、操作区、信息密度和辅助模块来推进。",
      tasks,
      questions: [
        {
          id: "layout",
          taskId: tasks[2].id,
          label: "针对“控制信息密度”，你更希望页面采用哪种布局？",
          options: [
            { value: "compact-grid", label: "紧凑表格", description: "列表优先，适合高频操作。" },
            { value: "cards-table", label: "卡片+表格", description: "先看摘要，再看明细。" },
            { value: "split-layout", label: "左右分栏", description: "左筛选右结果，结构更清晰。" },
          ],
        },
        {
          id: "focus",
          taskId: tasks[1].id,
          label: "针对“安排操作区”，你最希望突出哪类操作？",
          options: [
            { value: "search-filter", label: "搜索筛选", description: "先解决快速定位问题。" },
            { value: "batch-actions", label: "批量操作", description: "强调执行效率。" },
            { value: "analytics", label: "统计概览", description: "先把关键数据展示出来。" },
          ],
        },
        {
          id: "tone",
          taskId: tasks[3].id,
          label: "针对“补充辅助模块”，整体视觉语气你更偏向哪种？",
          options: [
            { value: "ops-console", label: "运营后台", description: "稳定、克制、信息密度高。" },
            { value: "data-lab", label: "数据分析", description: "更强调指标和面板感。" },
            { value: "light-tool", label: "轻量工具", description: "更轻、更快、更日常。" },
          ],
        },
      ],
    };
  }

  const tasks: PlannerTask[] = [
    {
      id: "landing-task-1",
      title: "明确定位",
      detail: "提炼产品主张、受众对象和希望用户记住的价值点。",
    },
    {
      id: "landing-task-2",
      title: "拆分页面区块",
      detail: "确定首屏、功能亮点、信任区和行动区的组织方式。",
    },
    {
      id: "landing-task-3",
      title: "设定视觉方向",
      detail: "决定版式语气、强调色和整体氛围。",
    },
    {
      id: "landing-task-4",
      title: "组织转化动作",
      detail: "确认 CTA 文案、重点模块和是否突出客户信任。",
    },
  ];

  return {
    appKind,
    summary: "我把这个需求识别为 Landing Page，会围绕定位、区块结构、视觉方向和转化动作来推进。",
    tasks,
    questions: [
      {
        id: "tone",
        taskId: tasks[2].id,
        label: "针对“设定视觉方向”，你更偏好哪种页面语气？",
        options: [
          { value: "enterprise", label: "专业企业", description: "更稳，更像 B2B 官网。" },
          { value: "tech-forward", label: "轻快科技", description: "更有速度感和产品感。" },
          { value: "editorial", label: "编辑感品牌", description: "更强调排版和品牌表达。" },
        ],
      },
      {
        id: "focus",
        taskId: tasks[1].id,
        label: "针对“拆分页面区块”，你最想突出哪一块？",
        options: [
          { value: "conversion", label: "首屏转化", description: "先把价值和按钮打强。" },
          { value: "features", label: "功能说明", description: "重点解释产品能力。" },
          { value: "trust", label: "客户信任", description: "加强背书和评价。" },
        ],
      },
      {
        id: "cta",
        taskId: tasks[3].id,
        label: "针对“组织转化动作”，主按钮你希望是什么？",
        options: [
          { value: "start-now", label: "立即试用", description: "直接进入产品。" },
          { value: "book-demo", label: "预约演示", description: "适合 ToB 转化。" },
          { value: "view-plan", label: "查看方案", description: "更偏咨询与内容转化。" },
        ],
      },
    ],
  };
}

function formatProjectTime(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "刚刚创建";
  }

  return `${date.getMonth() + 1}/${date.getDate()} ${String(date.getHours()).padStart(2, "0")}:${String(date.getMinutes()).padStart(2, "0")}`;
}

function mapProject(project: ProjectRow): ProjectCard {
  return {
    id: String(project.id),
    name: project.name,
    createdAt: project.created_at,
    ownerUserId: project.user_id,
    isActive: project.is_active === 1,
    statusLabel: formatProjectTime(project.created_at),
    likeNumber: Math.max(0, project.like_number ?? 0),
  };
}

function App() {
  const [view, setView] = useState<View>("home");
  const [authMode, setAuthMode] = useState<AuthMode>("login");
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [name, setName] = useState("Bryan");
  const [authEmail, setAuthEmail] = useState("");
  const [authPassword, setAuthPassword] = useState("");
  const [authBusy, setAuthBusy] = useState(false);
  const [authError, setAuthError] = useState("");
  const [authHint, setAuthHint] = useState("");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [homePrompt, setHomePrompt] = useState("");
  const [homeBusy, setHomeBusy] = useState(false);
  const [homeError, setHomeError] = useState("");
  const [projects, setProjects] = useState<ProjectCard[]>([]);
  const [projectsLoading, setProjectsLoading] = useState(false);
  const [projectLikes, setProjectLikes] = useState<Record<string, ProjectLikeState>>({});
  const [likePendingProjectId, setLikePendingProjectId] = useState<string | null>(null);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [projectMenu, setProjectMenu] = useState<ProjectMenuState | null>(null);
  const [sessions, setSessions] = useState<ProjectSessionMap>({});
  const timersRef = useRef<Record<string, number[]>>({});
  const homePromptRef = useRef<HTMLTextAreaElement | null>(null);

  function clearProjectTimers(projectId: string) {
    const timers = timersRef.current[projectId] ?? [];
    timers.forEach((timer) => window.clearTimeout(timer));
    delete timersRef.current[projectId];
  }

  function clearAllTimers() {
    Object.values(timersRef.current).forEach((timers) => {
      timers.forEach((timer) => window.clearTimeout(timer));
    });
    timersRef.current = {};
  }

  useEffect(() => {
    if (!supabase) {
      return;
    }

    let mounted = true;

    supabase.auth.getSession().then(({ data }) => {
      if (!mounted) {
        return;
      }

      const nextUser = data.session?.user ?? null;
      setCurrentUser(nextUser);
      if (nextUser?.user_metadata.display_name) {
        setName(String(nextUser.user_metadata.display_name));
      }
      if (!nextUser) {
        setView("home");
      }
    });

    const {
      data: { subscription },
    } = supabase.auth.onAuthStateChange((_event, session) => {
      const nextUser = session?.user ?? null;
      setCurrentUser(nextUser);
      if (nextUser?.user_metadata.display_name) {
        setName(String(nextUser.user_metadata.display_name));
      }
      setView((current) => {
        if (!nextUser) {
          return "home";
        }

        return current === "auth" ? "home" : current;
      });
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    return () => {
      clearAllTimers();
    };
  }, []);

  useEffect(() => {
    if (view === "home") {
      window.setTimeout(() => homePromptRef.current?.focus(), 0);
    }
  }, [view]);

  useEffect(() => {
    if (!projectMenu) {
      return;
    }

    const closeMenu = () => setProjectMenu(null);
    window.addEventListener("scroll", closeMenu, true);
    window.addEventListener("resize", closeMenu);

    return () => {
      window.removeEventListener("scroll", closeMenu, true);
      window.removeEventListener("resize", closeMenu);
    };
  }, [projectMenu]);

  useEffect(() => {
    if (!currentUser) {
      setProjects([]);
      setProjectLikes({});
      setActiveProjectId(null);
      setSessions({});
      return;
    }

    const storedSessions = loadStoredSessions(currentUser.id);
    setSessions(storedSessions);
  }, [currentUser]);

  useEffect(() => {
    if (!currentUser) {
      return;
    }

    window.localStorage.setItem(getSessionStorageKey(currentUser.id), JSON.stringify(sessions));
  }, [currentUser, sessions]);

  useEffect(() => {
    if (!supabase || !currentUser) {
      setProjects([]);
      setProjectLikes({});
      setActiveProjectId(null);
      return;
    }

    const client = supabase;
    let active = true;
    setProjectsLoading(true);

    client
      .from("projects")
      .select("id, created_at, name, user_id, is_active, like_number")
      .eq("user_id", currentUser.id)
      .order("created_at", { ascending: false })
      .then(async ({ data, error }) => {
        if (!active) {
          return;
        }

        if (error) {
          setProjects([]);
          setProjectLikes({});
          setProjectsLoading(false);
          return;
        }

        const nextProjects = (data ?? []).map((item) => mapProject(item as ProjectRow));
        setProjects(nextProjects);
        setActiveProjectId((current) => current ?? nextProjects[0]?.id ?? null);
        setSessions((current) => {
          const nextSessions = Object.fromEntries(
            nextProjects.map((project) => [project.id, current[project.id] ?? loadStoredSessions(currentUser.id)[project.id] ?? createEmptySession()]),
          );
          return nextSessions;
        });

        if (nextProjects.length === 0) {
          setProjectLikes({});
          setProjectsLoading(false);
          return;
        }

        setProjectsLoading(false);
      });

    return () => {
      active = false;
    };
  }, [currentUser]);

  useEffect(() => {
    if (!supabase || !currentUser) {
      setProjectLikes({});
      return;
    }

    if (projects.length === 0) {
      setProjectLikes({});
      return;
    }

    const client = supabase;
    const projectIds = projects.map((project) => Number(project.id)).filter((projectId) => Number.isFinite(projectId));
    if (projectIds.length === 0) {
      setProjectLikes({});
      return;
    }

    let active = true;

    client
      .from("likes")
      .select("id, project_id, from_user_id")
      .eq("from_user_id", currentUser.id)
      .eq("is_active", 1)
      .in("project_id", projectIds)
      .then(({ data, error }) => {
        if (!active) {
          return;
        }

        if (error) {
          setProjectLikes({});
          return;
        }

        const nextProjectLikes = (data ?? []).reduce<Record<string, ProjectLikeState>>((accumulator, item) => {
          const row = item as Pick<LikeRow, "id" | "project_id">;
          const currentProjectId = String(row.project_id);
          accumulator[currentProjectId] = {
            likeId: String(row.id),
            liked: true,
          };
          return accumulator;
        }, {});

        setProjectLikes(nextProjectLikes);
      });

    return () => {
      active = false;
    };
  }, [currentUser, projects, view]);

  const activeSession = activeProjectId ? sessions[activeProjectId] ?? createEmptySession() : createEmptySession();
  const activeQuestion = activeSession.planningResult?.questions[activeSession.activeQuestionIndex] ?? null;
  const currentTask = activeSession.planningResult?.tasks.find((task) => task.id === activeQuestion?.taskId) ?? null;
  const inputLocked = activeSession.stage === "builder-thinking" || activeSession.stage === "builder-started";
  const userLabel = currentUser?.user_metadata.display_name || currentUser?.email || name || "访客";
  const activeProject = projects.find((project) => project.id === activeProjectId) ?? null;
  const activeGeneratedApp = activeSession.generatedApp;

  function updateProjectSession(projectId: string, updater: (session: ProjectSession) => ProjectSession) {
    setSessions((current) => {
      const baseSession = current[projectId] ?? createEmptySession();
      return {
        ...current,
        [projectId]: updater(baseSession),
      };
    });
  }

  function resetProjectSession(projectId: string) {
    updateProjectSession(projectId, () => createEmptySession());
  }

  function updateProjectStatus(projectId: string, statusLabel: string) {
    setProjects((current) => current.map((project) => (project.id === projectId ? { ...project, statusLabel } : project)));
  }

  function schedule(projectId: string, callback: () => void, delay: number) {
    const timer = window.setTimeout(callback, delay);
    timersRef.current[projectId] = [...(timersRef.current[projectId] ?? []), timer];
  }

  function replaceMessageInSession(session: ProjectSession, messageId: string, nextMessage: Message) {
    return {
      ...session,
      messages: session.messages.map((message) => (message.id === messageId ? nextMessage : message)),
    };
  }

  function goHomeForNewProject() {
    setSidebarOpen(false);
    setProjectMenu(null);
    setView("home");
    setHomePrompt("");
  }

  function goDiscover() {
    setSidebarOpen(false);
    setProjectMenu(null);
    setView("discover");
  }

  function openAuth(mode: AuthMode) {
    setAuthMode(mode);
    setAuthError("");
    setAuthHint("");
    setView("auth");
  }

  function handleProjectClick(projectId: string) {
    setActiveProjectId(projectId);
    setProjectMenu(null);
    setSidebarOpen(false);
    setView("workspace");
    setSessions((current) => ({
      ...current,
      [projectId]: current[projectId] ?? createEmptySession(),
    }));
  }

  function handleProjectMenuToggle(projectId: string, event: ReactMouseEvent<HTMLButtonElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setProjectMenu((current) =>
      current?.projectId === projectId
        ? null
        : {
            projectId,
            top: rect.top,
            left: rect.right + 10,
          },
    );
  }

  async function handleProjectRename(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project || !supabase) {
      return;
    }

    const nextName = window.prompt("请输入新的项目名称", project.name)?.trim();
    setProjectMenu(null);
    if (!nextName || nextName === project.name) {
      return;
    }

    const { error } = await supabase.from("projects").update({ name: nextName }).eq("id", projectId);
    if (error) {
      window.alert(error.message || "重命名失败，请稍后重试。");
      return;
    }

    setProjects((current) => current.map((item) => (item.id === projectId ? { ...item, name: nextName } : item)));
  }

  async function handleProjectDelete(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project || !supabase) {
      return;
    }

    const confirmed = window.confirm(`确认删除项目“${project.name}”吗？`);
    setProjectMenu(null);
    if (!confirmed) {
      return;
    }

    const { error } = await supabase.from("projects").delete().eq("id", projectId);
    if (error) {
      window.alert(error.message || "删除失败，请稍后重试。");
      return;
    }

    clearProjectTimers(projectId);
    setProjects((current) => current.filter((item) => item.id !== projectId));
    setProjectLikes((current) => {
      const next = { ...current };
      delete next[projectId];
      return next;
    });
    setSessions((current) => {
      const next = { ...current };
      delete next[projectId];
      return next;
    });
    setActiveProjectId((current) => {
      if (current !== projectId) {
        return current;
      }
      const remainingProjects = projects.filter((item) => item.id !== projectId);
      return remainingProjects[0]?.id ?? null;
    });
    setView((current) => {
      const remainingProjects = projects.filter((item) => item.id !== projectId);
      return current === "workspace" && remainingProjects.length === 0 ? "home" : current;
    });
  }

  function updateProjectLikeCount(projectId: string, delta: number) {
    setProjects((current) =>
      current.map((item) =>
        item.id === projectId
          ? {
              ...item,
              likeNumber: Math.max(0, item.likeNumber + delta),
            }
          : item,
      ),
    );
  }

  async function handleProjectLikeToggle(projectId: string) {
    const project = projects.find((item) => item.id === projectId);
    if (!project || !supabase || !currentUser || likePendingProjectId === projectId) {
      return;
    }

    const currentUserId = currentUser.id;
    const ownerUserId = project.ownerUserId;
    const numericProjectId = Number(project.id);

    if (!currentUserId || !ownerUserId || !Number.isFinite(numericProjectId)) {
      window.alert("点赞参数不完整，请刷新后重试。");
      return;
    }

    const client = supabase;
    const currentLikeState = projectLikes[projectId] ?? { likeId: null, liked: false };
    const nextLiked = !currentLikeState.liked;
    const delta = nextLiked ? 1 : -1;

    setLikePendingProjectId(projectId);
    setProjectLikes((current) => ({
      ...current,
      [projectId]: {
        likeId: currentLikeState.likeId,
        liked: nextLiked,
      },
    }));
    updateProjectLikeCount(projectId, delta);

    try {
      const { data: existingLikes, error: likeLookupError } = await client
        .from("likes")
        .select("id, is_active, updated_at")
        .eq("project_id", numericProjectId)
        .eq("from_user_id", currentUserId)
        .eq("owner_user_id", ownerUserId)
        .order("updated_at", { ascending: false });

      if (likeLookupError) {
        throw likeLookupError;
      }

      const latestExistingLike = existingLikes?.[0] ?? null;

      if (nextLiked) {
        if (existingLikes && existingLikes.length > 0) {
          const { error: likeUpdateError } = await client
            .from("likes")
            .update({ is_active: 1, updated_at: new Date().toISOString() })
            .eq("project_id", numericProjectId)
            .eq("from_user_id", currentUserId)
            .eq("owner_user_id", ownerUserId);

          if (likeUpdateError) {
            throw likeUpdateError;
          }

          setProjectLikes((current) => ({
            ...current,
            [projectId]: {
              likeId: latestExistingLike?.id ? String(latestExistingLike.id) : currentLikeState.likeId,
              liked: true,
            },
          }));
        } else {
          const likePayload = {
            project_id: numericProjectId,
            from_user_id: currentUserId,
            owner_user_id: ownerUserId,
            is_active: 1,
          };

          const { data: insertedLike, error: likeInsertError } = await client
            .from("likes")
            .insert(likePayload)
            .select("id")
            .single();

          if (likeInsertError) {
            throw likeInsertError;
          }

          setProjectLikes((current) => ({
            ...current,
            [projectId]: {
              likeId: insertedLike?.id ? String(insertedLike.id) : null,
              liked: true,
            },
          }));
        }
      } else {
        if (!existingLikes || existingLikes.length === 0) {
          setProjectLikes((current) => ({
            ...current,
            [projectId]: {
              likeId: null,
              liked: false,
            },
          }));
        } else {
          const { error: likeUpdateError } = await client
            .from("likes")
            .update({ is_active: 0, updated_at: new Date().toISOString() })
            .eq("project_id", numericProjectId)
            .eq("from_user_id", currentUserId)
            .eq("owner_user_id", ownerUserId);

          if (likeUpdateError) {
            throw likeUpdateError;
          }

          setProjectLikes((current) => ({
            ...current,
            [projectId]: {
              likeId: latestExistingLike?.id ? String(latestExistingLike.id) : null,
              liked: false,
            },
          }));
        }
      }

      const { count: activeLikeCount, error: activeLikeCountError } = await client
        .from("likes")
        .select("id", { count: "exact", head: true })
        .eq("project_id", numericProjectId)
        .eq("owner_user_id", ownerUserId)
        .eq("is_active", 1);

      if (activeLikeCountError) {
        throw activeLikeCountError;
      }

      setProjects((current) =>
        current.map((item) =>
          item.id === projectId
            ? {
                ...item,
                likeNumber: Math.max(0, activeLikeCount ?? 0),
              }
            : item,
        ),
      );
    } catch (error) {
      setProjectLikes((current) => ({
        ...current,
        [projectId]: currentLikeState,
      }));
      updateProjectLikeCount(projectId, -delta);
      const message = error instanceof Error ? error.message : "点赞操作失败，请稍后重试。";
      window.alert(message);
    } finally {
      setLikePendingProjectId((current) => (current === projectId ? null : current));
    }
  }

  function handlePromptKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      handlePromptSubmit();
    }
  }

  function handleHomePromptKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      void handleHomeSubmit();
    }
  }

  async function handleAuthSubmit() {
    if (!supabase || !isSupabaseConfigured) {
      setAuthError("Supabase 环境变量还没有配置完成。请检查 .env.local。");
      return;
    }

    const email = authEmail.trim();
    const password = authPassword.trim();

    if (!email || !password) {
      setAuthError("请输入邮箱和密码。");
      return;
    }

    setAuthBusy(true);
    setAuthError("");
    setAuthHint("");

    try {
      if (authMode === "register") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              display_name: name.trim() || email.split("@")[0],
            },
          },
        });

        if (error) {
          throw error;
        }

        if (!data.session) {
          setAuthHint("注册成功，但当前项目可能仍开启了邮箱确认。请到 Supabase 后台关闭 Confirm email。");
          return;
        }

        setAuthHint("注册成功，正在返回主页。");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        throw error;
      }

      setAuthHint("登录成功，正在返回主页。");
    } catch (error) {
      const message = error instanceof Error ? error.message : "登录失败，请稍后重试。";
      setAuthError(message);
    } finally {
      setAuthBusy(false);
    }
  }

  async function handleSignOut() {
    if (!supabase) {
      return;
    }

    clearAllTimers();
    await supabase.auth.signOut();
    setSessions({});
    setSidebarOpen(false);
    setHomePrompt("");
    setHomeError("");
  }

  function startWorkflow(prompt: string, projectId: string) {
    const planning = buildPlanningResult(prompt);
    const plannerThinkingId = createId("planner-thinking");
    const designerThinkingId = createId("designer-thinking");

    clearProjectTimers(projectId);
    setActiveProjectId(projectId);
    updateProjectSession(projectId, () => ({
      stage: "planner-thinking",
      messages: [
        { id: createId("user"), role: "user", content: prompt, kind: "text" },
        {
          id: plannerThinkingId,
          role: "agent",
          author: "规划师",
          content: "正在分析需求、识别网页类型并拆分任务。",
          kind: "thinking",
        },
      ],
      planningResult: null,
      selectedAnswers: {},
      activeQuestionIndex: 0,
      promptInput: "",
      sourcePrompt: prompt,
      generatedApp: null,
    }));

    updateProjectStatus(projectId, "规划中");

    schedule(projectId, () => {
      updateProjectSession(projectId, (session) => {
        const nextSession = replaceMessageInSession(session, plannerThinkingId, {
          id: plannerThinkingId,
          role: "agent",
          author: "规划师",
          content: planning.summary,
          kind: "tasks",
          tasks: planning.tasks,
        });

        return {
          ...nextSession,
          stage: "designer-thinking",
          planningResult: planning,
          messages: [
            ...nextSession.messages,
            {
              id: designerThinkingId,
              role: "agent",
              author: "设计师",
              content: "我先看一下这些任务里哪些设计细节必须由你确认。",
              kind: "thinking",
            },
          ],
        };
      });
      updateProjectStatus(projectId, "已拆分任务");
    }, 5600);

    schedule(projectId, () => {
      updateProjectSession(projectId, (session) => ({
        ...replaceMessageInSession(session, designerThinkingId, {
          id: designerThinkingId,
          role: "agent",
          author: "设计师",
          content: `我整理好了 ${planning.questions.length} 个关键问题，我们逐项确认，然后就交给构建师开始写代码。`,
          kind: "text",
        }),
        stage: "awaiting-decisions",
        planningResult: planning,
      }));
      updateProjectStatus(projectId, "设计确认中");
    }, 11200);
  }

  async function handleHomeSubmit() {
    if (!currentUser) {
      openAuth("login");
      return;
    }

    if (!supabase) {
      setHomeError("Supabase 还没有配置完成。");
      return;
    }

    const nextPrompt = homePrompt.trim();
    if (!nextPrompt) {
      return;
    }

    setHomeBusy(true);
    setHomeError("");

    try {
      const { data, error } = await supabase
        .from("projects")
        .insert({
          name: nextPrompt,
          user_id: currentUser.id,
          is_active: 1,
          like_number: 0,
        })
        .select("id, created_at, name, user_id, is_active, like_number")
        .single();

      if (error) {
        throw error;
      }

      const nextProject = mapProject(data as ProjectRow);
      setProjects((current) => [nextProject, ...current]);
      setProjectLikes((current) => ({
        ...current,
        [nextProject.id]: { likeId: null, liked: false },
      }));
      resetProjectSession(nextProject.id);
      setHomePrompt("");
      setView("workspace");
      startWorkflow(nextPrompt, nextProject.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "创建项目失败，请稍后重试。";
      setHomeError(message);
    } finally {
      setHomeBusy(false);
    }
  }

  function handlePromptSubmit(promptOverride?: string) {
    const nextPrompt = (promptOverride ?? activeSession.promptInput).trim();
    if (!nextPrompt) {
      return;
    }

    if (!activeProjectId) {
      goHomeForNewProject();
      return;
    }

    startWorkflow(nextPrompt, activeProjectId);
  }

  function handleDecision(option: DesignOption) {
    if (!activeQuestion || !activeSession.planningResult || !activeProjectId) {
      return;
    }

    const planningResult = activeSession.planningResult;
    const nextAnswers = { ...activeSession.selectedAnswers, [activeQuestion.id]: option.value };
    const isLast = activeSession.activeQuestionIndex >= planningResult.questions.length - 1;
    const projectName = activeProject?.name ?? "新项目";

    updateProjectSession(activeProjectId, (session) => ({
      ...session,
      selectedAnswers: nextAnswers,
      activeQuestionIndex: isLast ? session.activeQuestionIndex : session.activeQuestionIndex + 1,
      messages: [
        ...session.messages,
        {
          id: createId("user-answer"),
          role: "user",
          content: `${activeQuestion.label} 我选择“${option.label}”。`,
          kind: "text",
        },
        {
          id: createId("designer-answer"),
          role: "agent",
          author: "设计师",
          content: `收到，这一项我会按“${option.label}”处理。`,
          kind: "text",
        },
      ],
    }));

    if (!isLast) {
      return;
    }

    const builderThinkingId = createId("builder-thinking");

    updateProjectSession(activeProjectId, (session) => ({
      ...session,
      activeQuestionIndex: session.activeQuestionIndex + 1,
      stage: "builder-thinking",
      messages: [
        ...session.messages,
        {
          id: builderThinkingId,
          role: "agent",
          author: "构建师",
          content: "设计决策都确认了，我开始整理页面结构并准备写代码。",
          kind: "thinking",
        },
      ],
    }));

    updateProjectStatus(activeProjectId, "编码前整理中");

    schedule(activeProjectId, () => {
      const builderRunningId = createId("builder-running");

      updateProjectSession(activeProjectId, (session) => {
        const nextSession = replaceMessageInSession(session, builderThinkingId, {
          id: builderThinkingId,
          role: "agent",
          author: "构建师",
          content: "好的，任务和设计都已经锁定，我现在开始构建应用。",
          kind: "text",
        });

        return {
          ...nextSession,
          stage: "builder-started",
          messages: [
            ...nextSession.messages,
            {
              id: builderRunningId,
              role: "agent",
              author: "构建师",
              content: "正在写代码...",
              kind: "building",
            },
          ],
        };
      });
      updateProjectStatus(activeProjectId, "开始写代码");

      schedule(activeProjectId, () => {
        updateProjectSession(activeProjectId, (session) => {
          if (!session.planningResult) {
            return session;
          }

          const generatedApp = buildGeneratedApp({
            prompt: session.sourcePrompt || projectName,
            projectName,
            planning: session.planningResult,
            selectedAnswers: session.selectedAnswers,
          });

          const nextSession = replaceMessageInSession(session, builderRunningId, {
            id: builderRunningId,
            role: "agent",
            author: "构建师",
            content: `首版网页已经生成完成，右侧可以直接查看 ${generatedApp.subtitle} 预览。`,
            kind: "text",
          });

          return {
            ...nextSession,
            stage: "ready",
            generatedApp,
          };
        });
        updateProjectStatus(activeProjectId, "可预览");
      }, 3600);
    }, 5600);
  }

  return (
    <div className={styles.appShell}>
      {view !== "auth" ? (
        <ProjectSidebar
          visible={sidebarOpen}
          userLabel={userLabel}
          currentUserEmail={currentUser?.email ?? null}
          projectsLoading={projectsLoading}
          projects={projects}
          activeProjectId={activeProjectId}
          projectMenu={projectMenu}
          onClose={() => setSidebarOpen(false)}
          onNewProject={goHomeForNewProject}
          onDiscover={goDiscover}
          onProjectClick={handleProjectClick}
          onProjectMenuToggle={handleProjectMenuToggle}
          onProjectRename={handleProjectRename}
          onProjectDelete={handleProjectDelete}
        />
      ) : null}

      {view === "home" ? (
        <HomeView
          currentUser={currentUser}
          homePrompt={homePrompt}
          homeBusy={homeBusy}
          homeError={homeError}
          homePromptRef={homePromptRef}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((current) => !current)}
          onGoWorkspace={() => setView("workspace")}
          onOpenAuth={() => openAuth("login")}
          onHomePromptChange={setHomePrompt}
          onHomePromptKeyDown={handleHomePromptKeyDown}
          onHomeSubmit={() => void handleHomeSubmit()}
          onTemplateSelect={(idea) => setHomePrompt(`做一个${idea}`)}
        />
      ) : null}

      {view === "discover" ? (
        <DiscoverView
          currentUser={currentUser}
          userLabel={userLabel}
          projectsLoading={projectsLoading}
          projects={projects}
          projectLikes={projectLikes}
          likePendingProjectId={likePendingProjectId}
          sidebarOpen={sidebarOpen}
          onToggleSidebar={() => setSidebarOpen((current) => !current)}
          onGoWorkspace={() => setView("workspace")}
          onOpenAuth={() => openAuth("login")}
          onOpenProject={handleProjectClick}
          onToggleProjectLike={(projectId) => void handleProjectLikeToggle(projectId)}
        />
      ) : null}

      {view === "auth" ? (
        <AuthView
          authMode={authMode}
          authError={authError}
          authHint={authHint}
          authBusy={authBusy}
          name={name}
          authEmail={authEmail}
          authPassword={authPassword}
          onBack={() => setView("home")}
          onModeChange={(mode) => {
            setAuthMode(mode);
            setAuthError("");
            setAuthHint("");
          }}
          onNameChange={setName}
          onEmailChange={setAuthEmail}
          onPasswordChange={setAuthPassword}
          onSubmit={handleAuthSubmit}
        />
      ) : null}

      {view === "workspace" ? (
        <WorkspaceView
          sidebarOpen={sidebarOpen}
          activeProjectName={activeProject?.name ?? "未选择项目"}
          activeSession={activeSession}
          activeQuestion={activeQuestion}
          currentTask={currentTask}
          inputLocked={inputLocked}
          activeGeneratedAppTitle={activeGeneratedApp?.title ?? null}
          activeGeneratedAppPreviewHtml={activeGeneratedApp?.previewHtml ?? null}
          onToggleSidebar={() => setSidebarOpen((current) => !current)}
          onNewProject={goHomeForNewProject}
          onSignOut={() => void handleSignOut()}
          onDecision={handleDecision}
          onPromptChange={(value) => {
            if (!activeProjectId) {
              return;
            }
            updateProjectSession(activeProjectId, (session) => ({ ...session, promptInput: value }));
          }}
          onPromptKeyDown={handlePromptKeyDown}
          onPromptSubmit={handlePromptSubmit}
        />
      ) : null}
    </div>
  );
}

export default App;
