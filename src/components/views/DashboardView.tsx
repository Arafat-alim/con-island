"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Clock,
  TrendingUp,
  AlertTriangle,
  FolderKanban,
  Users,
  ArrowRight,
} from "lucide-react";
import { useStore } from "@/lib/store";

interface DashboardProject {
  id: string;
  name: string;
  status: string;
  priority: string;
  progress: number;
  end_date: string;
}

interface DashboardTask {
  id: string;
  title: string;
  status: string;
  priority: string;
  assignee_name: string;
  due_date: string;
  project_id: string;
}

const priorityColor: Record<string, string> = {
  critical: "#EF4444",
  high: "#F59E0B",
  medium: "#60A5FA",
  low: "#6B7280",
};

const statusConfig: Record<string, { color: string; bg: string; label: string }> = {
  done: { color: "var(--done)", bg: "var(--done-bg)", label: "Done" },
  in_progress: { color: "var(--progress)", bg: "var(--progress-bg)", label: "In Progress" },
  todo: { color: "#60A5FA", bg: "rgba(96,165,250,0.10)", label: "To Do" },
  blocked: { color: "var(--high)", bg: "var(--high-bg)", label: "Blocked" },
  active: { color: "var(--done)", bg: "var(--done-bg)", label: "Active" },
  planning: { color: "var(--indigo)", bg: "rgba(130,120,240,0.10)", label: "Planning" },
  completed: { color: "var(--pending)", bg: "var(--pending-bg)", label: "Completed" },
};

export function DashboardView() {
  const { setActiveView } = useStore();
  const [projects, setProjects] = useState<DashboardProject[]>([]);
  const [tasks, setTasks] = useState<DashboardTask[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/projects").then((r) => r.json()),
      fetch("/api/tasks").then((r) => r.json()),
    ]).then(([proj, tsk]) => {
      setProjects(proj);
      setTasks(tsk);
      setLoading(false);
    });
  }, []);

  const stats = {
    totalProjects: projects.length,
    activeProjects: projects.filter((p) => p.status === "active").length,
    totalTasks: tasks.length,
    doneTasks: tasks.filter((t) => t.status === "done").length,
    inProgressTasks: tasks.filter((t) => t.status === "in_progress").length,
    blockedTasks: tasks.filter((t) => t.status === "blocked").length,
    overallProgress:
      projects.length > 0
        ? Math.round(projects.reduce((acc, p) => acc + p.progress, 0) / projects.length)
        : 0,
  };

  const recentTasks = tasks.slice(0, 6);
  const upcomingDeadlines = projects
    .filter((p) => p.status !== "completed")
    .sort((a, b) => new Date(a.end_date).getTime() - new Date(b.end_date).getTime())
    .slice(0, 4);

  const today = new Date().toLocaleDateString("en-US", {
    weekday: "long",
    month: "long",
    day: "numeric",
  });

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="flex items-center gap-3" style={{ color: "var(--text-muted)" }}>
          <div
            className="w-5 h-5 rounded-full border-2 animate-spin"
            style={{ borderColor: "var(--accent)", borderTopColor: "transparent" }}
          />
          <span className="text-sm font-medium">Loading dashboard...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between fade-in-up">
        <div>
          <h1
            className="font-display font-bold"
            style={{ color: "var(--text)", fontSize: "1.875rem", lineHeight: 1.15 }}
          >
            Dashboard
          </h1>
          <p className="text-sm mt-1.5" style={{ color: "var(--text-muted)" }}>
            {today} &middot; {stats.activeProjects} active{" "}
            {stats.activeProjects === 1 ? "project" : "projects"}
          </p>
        </div>
        <div
          className="px-3 py-1.5 rounded-lg text-xs flex items-center gap-2 flex-shrink-0"
          style={{ background: "var(--done-bg)", color: "var(--done)" }}
        >
          <span
            className="w-1.5 h-1.5 rounded-full pulse-dot inline-block"
            style={{ background: "var(--done)" }}
          />
          Live
        </div>
      </div>

      {/* Status Strip — replaces 4 identical stat cards */}
      <div
        className="rounded-xl overflow-hidden fade-in-up"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          animationDelay: "0.05s",
        }}
      >
        <div className="flex">
          {[
            {
              label: "Active Projects",
              value: stats.activeProjects,
              sub: `${stats.totalProjects} total`,
              valueColor: "var(--text)",
            },
            {
              label: "Tasks Done",
              value: stats.doneTasks,
              sub: `of ${stats.totalTasks} total`,
              valueColor: "var(--done)",
            },
            {
              label: "In Progress",
              value: stats.inProgressTasks,
              sub: "running now",
              valueColor: "var(--progress)",
            },
            {
              label: "Completion",
              value: `${stats.overallProgress}%`,
              sub: "overall progress",
              valueColor: "var(--accent)",
            },
          ].map((stat, i) => (
            <div
              key={i}
              className="flex-1 px-5 py-5"
              style={{ borderRight: i < 3 ? "1px solid var(--border)" : "none" }}
            >
              <p
                className="text-xs font-semibold mb-2.5"
                style={{
                  color: "var(--text-muted)",
                  textTransform: "uppercase",
                  letterSpacing: "0.07em",
                }}
              >
                {stat.label}
              </p>
              <p
                className="font-display font-bold mb-1 tabular-nums"
                style={{ color: stat.valueColor, fontSize: "1.75rem", lineHeight: 1 }}
              >
                {stat.value}
              </p>
              <p className="text-xs" style={{ color: "var(--text-dim)" }}>
                {stat.sub}
              </p>
            </div>
          ))}
        </div>
      </div>

      {/* Blocked Alert */}
      {stats.blockedTasks > 0 && (
        <div
          className="flex items-center gap-3 px-4 py-3 rounded-xl fade-in-up"
          style={{
            background: "var(--high-bg)",
            border: "1px solid rgba(239,68,68,0.22)",
            animationDelay: "0.08s",
          }}
        >
          <AlertTriangle className="w-4 h-4 flex-shrink-0" style={{ color: "var(--high)" }} />
          <p className="text-sm" style={{ color: "var(--high)" }}>
            <strong>
              {stats.blockedTasks} task{stats.blockedTasks > 1 ? "s" : ""} blocked
            </strong>{" "}
            — needs immediate attention.
          </p>
          <button
            onClick={() => setActiveView("tasks")}
            className="ml-auto text-xs font-semibold"
            style={{ color: "var(--high)" }}
          >
            Resolve &rarr;
          </button>
        </div>
      )}

      {/* Projects + Tasks */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        {/* Project Progress */}
        <div
          className="lg:col-span-3 rounded-xl p-5 fade-in-up"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            animationDelay: "0.1s",
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <FolderKanban className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
              <h2 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
                Project Progress
              </h2>
            </div>
            <button
              onClick={() => setActiveView("projects")}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "var(--accent)" }}
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-5">
            {upcomingDeadlines.map((project) => {
              const cfg = statusConfig[project.status] ?? statusConfig.planning;
              const daysLeft = Math.ceil(
                (new Date(project.end_date).getTime() - Date.now()) / 86400000
              );
              const barColor =
                project.progress === 100
                  ? "var(--done)"
                  : project.progress > 60
                  ? "var(--accent)"
                  : "var(--indigo)";
              return (
                <div key={project.id}>
                  <div className="flex items-center justify-between mb-2.5">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className="px-2 py-0.5 rounded-md text-xs font-semibold flex-shrink-0"
                        style={{ background: cfg.bg, color: cfg.color }}
                      >
                        {cfg.label}
                      </span>
                      <span
                        className="text-sm font-medium truncate"
                        style={{ color: "var(--text)" }}
                      >
                        {project.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3 flex-shrink-0 ml-2">
                      <span
                        className="text-xs font-medium"
                        style={{
                          color: daysLeft < 7 ? "var(--high)" : "var(--text-muted)",
                        }}
                      >
                        {daysLeft < 0 ? "Overdue" : `${daysLeft}d left`}
                      </span>
                      <span
                        className="text-xs font-bold tabular-nums w-8 text-right"
                        style={{ color: "var(--text)" }}
                      >
                        {project.progress}%
                      </span>
                    </div>
                  </div>
                  <div
                    className="w-full h-1 rounded-full"
                    style={{ background: "var(--surface-3)" }}
                  >
                    <div
                      className="h-full rounded-full progress-fill"
                      style={{ width: `${project.progress}%`, background: barColor }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Recent Tasks */}
        <div
          className="lg:col-span-2 rounded-xl p-5 fade-in-up"
          style={{
            background: "var(--surface)",
            border: "1px solid var(--border)",
            animationDelay: "0.13s",
          }}
        >
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
              <h2 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
                Recent Tasks
              </h2>
            </div>
            <button
              onClick={() => setActiveView("tasks")}
              className="flex items-center gap-1 text-xs font-medium transition-opacity hover:opacity-70"
              style={{ color: "var(--accent)" }}
            >
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>
          <div className="space-y-2">
            {recentTasks.map((task) => {
              const cfg = statusConfig[task.status] ?? statusConfig.todo;
              const isDone = task.status === "done";
              return (
                <div
                  key={task.id}
                  className="flex items-start gap-3 px-3 py-2.5 rounded-lg"
                  style={{ background: "var(--surface-2)" }}
                >
                  <div
                    className="w-1.5 h-1.5 rounded-full flex-shrink-0 mt-2"
                    style={{ background: cfg.color }}
                  />
                  <div className="flex-1 min-w-0">
                    <p
                      className="text-sm font-medium truncate"
                      style={{
                        color: isDone ? "var(--text-muted)" : "var(--text)",
                        textDecoration: isDone ? "line-through" : "none",
                      }}
                    >
                      {task.title}
                    </p>
                    <p className="text-xs mt-0.5" style={{ color: "var(--text-dim)" }}>
                      {task.assignee_name}
                    </p>
                  </div>
                  <span
                    className="px-1.5 py-0.5 rounded text-xs font-semibold flex-shrink-0 tabular-nums"
                    style={{
                      background: `${priorityColor[task.priority] ?? "#6B7280"}18`,
                      color: priorityColor[task.priority] ?? "#6B7280",
                    }}
                  >
                    {task.priority}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Insights */}
      <div
        className="rounded-xl p-5 fade-in-up"
        style={{
          background: "var(--surface)",
          border: "1px solid var(--border)",
          animationDelay: "0.18s",
        }}
      >
        <div className="flex items-center gap-2 mb-4">
          <Clock className="w-3.5 h-3.5" style={{ color: "var(--accent)" }} />
          <h2 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
            Insights
          </h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          {[
            {
              Icon: TrendingUp,
              title: "Sprint Velocity",
              message: "Your team is 15% faster than last sprint. Keep the momentum!",
              type: "positive" as const,
            },
            {
              Icon: AlertTriangle,
              title: "Deadline Risk",
              message: "Payment Gateway integration may miss its April 25 deadline.",
              type: "warning" as const,
            },
            {
              Icon: Users,
              title: "Resource Insight",
              message: "Sarah M. is overallocated by 5h this week. Consider reassigning.",
              type: "neutral" as const,
            },
          ].map((insight, i) => {
            const iconColor =
              insight.type === "warning"
                ? "var(--progress)"
                : insight.type === "positive"
                ? "var(--done)"
                : "var(--text-muted)";
            const cardBg =
              insight.type === "warning" ? "var(--progress-bg)" : "var(--surface-2)";
            const cardBorder =
              insight.type === "warning"
                ? "1px solid rgba(251,191,36,0.18)"
                : "1px solid var(--border)";
            return (
              <div
                key={i}
                className="flex items-start gap-3 p-3.5 rounded-lg"
                style={{ background: cardBg, border: cardBorder }}
              >
                <div
                  className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
                  style={{ background: "var(--surface-3)" }}
                >
                  <insight.Icon className="w-3.5 h-3.5" style={{ color: iconColor }} />
                </div>
                <div>
                  <p className="text-xs font-semibold mb-0.5" style={{ color: "var(--text)" }}>
                    {insight.title}
                  </p>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--text-muted)", maxWidth: "28ch" }}
                  >
                    {insight.message}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
