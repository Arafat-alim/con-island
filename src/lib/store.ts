import { create } from "zustand";

export type UserRole = "admin" | "manager" | "member" | "viewer";

export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  role: UserRole;
  teamId?: string;
}

export interface Team {
  id: string;
  name: string;
  members: string[];
}

export interface ProjectTask {
  id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done" | "blocked";
  priority: "low" | "medium" | "high" | "critical";
  assignee?: User;
  dueDate?: Date;
  startDate?: Date;
  estimatedHours?: number;
  actualHours?: number;
  dependencies?: string[];
  tags?: string[];
  comments?: Array<{ userId: string; content: string; createdAt: Date }>;
  createdAt: Date;
  updatedAt: Date;
}

export interface Project {
  id: string;
  name: string;
  description: string;
  status: "planning" | "active" | "completed" | "archived";
  tasks: ProjectTask[];
  teamId: string;
  startDate: Date;
  endDate?: Date;
  createdAt: Date;
}

export interface Sprint {
  id: string;
  name: string;
  projectId: string;
  startDate: Date;
  endDate: Date;
  tasks: string[];
  status: "planning" | "active" | "completed";
}

export interface TimeEntry {
  id: string;
  userId: string;
  taskId: string;
  date: Date;
  hours: number;
  description?: string;
}

interface AppState {
  // Auth
  user: User | null;
  isAuthenticated: boolean;
  
  // UI
  sidebarOpen: boolean;
  activeView: "dashboard" | "projects" | "tasks" | "team" | "time" | "resources" | "analytics" | "settings";
  
  // Projects
  projects: Project[];
  activeProjectId: string | null;
  
  // Tasks
  tasks: ProjectTask[];
  
  // Team
  teams: Team[];
  
  // Time tracking
  timeEntries: TimeEntry[];
  
  // Sprints
  sprints: Sprint[];
  
  // AI
  aiInsights: Array<{ type: string; message: string; severity: "info" | "warning" | "critical" }>;
  
  // Actions
  setUser: (user: User | null) => void;
  toggleSidebar: () => void;
  setActiveView: (view: AppState["activeView"]) => void;
  setActiveProject: (projectId: string | null) => void;
  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  addTask: (task: ProjectTask) => void;
  updateTask: (taskId: string, updates: Partial<ProjectTask>) => void;
  deleteTask: (taskId: string) => void;
  addTeam: (team: Team) => void;
  addTimeEntry: (entry: TimeEntry) => void;
  addSprint: (sprint: Sprint) => void;
  addAIInsight: (insight: { type: string; message: string; severity: "info" | "warning" | "critical" }) => void;
}

export const useStore = create<AppState>((set) => ({
  // Initial state
  user: null,
  isAuthenticated: false,
  sidebarOpen: true,
  activeView: "dashboard",
  projects: [],
  activeProjectId: null,
  tasks: [],
  teams: [],
  timeEntries: [],
  sprints: [],
  aiInsights: [],
  
  // Actions
  setUser: (user) => set({ user, isAuthenticated: !!user }),
  
  toggleSidebar: () => set((state) => ({ sidebarOpen: !state.sidebarOpen })),
  
  setActiveView: (activeView) => set({ activeView }),
  
  setActiveProject: (activeProjectId) => set({ activeProjectId }),
  
  addProject: (project) => set((state) => ({ projects: [...state.projects, project] })),
  
  updateProject: (projectId, updates) => set((state) => ({
    projects: state.projects.map((p) => p.id === projectId ? { ...p, ...updates } : p),
  })),
  
  addTask: (task) => set((state) => ({ tasks: [...state.tasks, task] })),
  
  updateTask: (taskId, updates) => set((state) => ({
    tasks: state.tasks.map((t) => t.id === taskId ? { ...t, ...updates } : t),
  })),
  
  deleteTask: (taskId) => set((state) => ({
    tasks: state.tasks.filter((t) => t.id !== taskId),
  })),
  
  addTeam: (team) => set((state) => ({ teams: [...state.teams, team] })),
  
  addTimeEntry: (entry) => set((state) => ({ timeEntries: [...state.timeEntries, entry] })),
  
  addSprint: (sprint) => set((state) => ({ sprints: [...state.sprints, sprint] })),
  
  addAIInsight: (insight) => set((state) => ({
    aiInsights: [...state.aiInsights, insight],
  })),
}));