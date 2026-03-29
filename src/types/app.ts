import type { GeneratedApp } from "../lib/app-generator";

export type View = "home" | "discover" | "auth" | "workspace";
export type AuthMode = "login" | "register";
export type WorkflowStage =
  | "idle"
  | "planner-thinking"
  | "designer-thinking"
  | "awaiting-decisions"
  | "builder-thinking"
  | "builder-started"
  | "ready";
export type AgentState = "ready" | "thinking" | "waiting" | "building" | "done";
export type AppKind = "landing" | "table";
export type AgentName = "规划师" | "设计师" | "构建师";

export type AgentCard = {
  name: AgentName;
  role: string;
  state: AgentState;
  summary: string;
};

export type ProjectRow = {
  id: string | number;
  created_at: string;
  name: string;
  user_id: string;
  is_active: number;
  like_number: number | null;
};

export type ProjectCard = {
  id: string;
  name: string;
  createdAt: string;
  ownerUserId: string;
  isActive: boolean;
  statusLabel: string;
  likeNumber: number;
};

export type LikeRow = {
  id: string | number;
  project_id: string | number;
  from_user_id: string;
  owner_user_id: string;
  is_active: number;
  created_at: string;
  updated_at: string;
};

export type ProjectLikeState = {
  likeId: string | null;
  liked: boolean;
};

export type MessageKind = "text" | "thinking" | "tasks" | "building";

export type PlannerTask = {
  id: string;
  title: string;
  detail: string;
};

export type Message = {
  id: string;
  role: "user" | "agent";
  author?: AgentName;
  content: string;
  kind?: MessageKind;
  tasks?: PlannerTask[];
};

export type DesignOption = {
  value: string;
  label: string;
  description: string;
};

export type DesignQuestion = {
  id: string;
  taskId: string;
  label: string;
  options: DesignOption[];
};

export type PlanningResult = {
  appKind: AppKind;
  summary: string;
  tasks: PlannerTask[];
  questions: DesignQuestion[];
};

export type ProjectSession = {
  stage: WorkflowStage;
  messages: Message[];
  planningResult: PlanningResult | null;
  selectedAnswers: Record<string, string>;
  activeQuestionIndex: number;
  promptInput: string;
  sourcePrompt: string;
  generatedApp: GeneratedApp | null;
};

export type ProjectSessionMap = Record<string, ProjectSession>;

export type ProjectMenuState = {
  projectId: string;
  top: number;
  left: number;
};

export const templateIdeas = ["AI Tool", "Internal Tool", "SaaS", "Dashboard", "Landing Page", "Personal App"];
