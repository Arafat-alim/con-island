"use client";

import { useEffect, useState } from "react";
import {
  FolderKanban,
  Plus,
  Search,
  MoreVertical,
  Calendar,
  TrendingUp,
  X,
  Loader2,
  Pencil,
  Trash2,
} from "lucide-react";

interface Project {
  id: string;
  name: string;
  description: string;
  status: "planning" | "active" | "completed" | "archived";
  priority: "low" | "medium" | "high";
  progress: number;
  start_date: string;
  end_date: string;
  created_at: string;
}

interface ProjectsViewProps {
  isAdmin: boolean;
}

const statusConfig = {
  planning: { color: "#A78BFA", bg: "rgba(167,139,250,0.12)", label: "Planning" },
  active: { color: "#34D399", bg: "rgba(52,211,153,0.12)", label: "Active" },
  completed: { color: "#6B7280", bg: "rgba(107,114,128,0.12)", label: "Completed" },
  archived: { color: "#374151", bg: "rgba(55,65,81,0.12)", label: "Archived" },
};

const priorityConfig = {
  high: { color: "#EF4444", label: "High" },
  medium: { color: "#F59E0B", label: "Medium" },
  low: { color: "#6B7280", label: "Low" },
};

const emptyForm = {
  name: "",
  description: "",
  status: "planning" as Project["status"],
  priority: "medium" as Project["priority"],
  start_date: new Date().toISOString().split("T")[0],
  end_date: "",
};

export function ProjectsView({ isAdmin }: ProjectsViewProps) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [showModal, setShowModal] = useState(false);
  const [editProject, setEditProject] = useState<Project | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [openMenu, setOpenMenu] = useState<string | null>(null);

  const fetchProjects = () => {
    fetch("/api/projects")
      .then((r) => r.json())
      .then((data) => {
        setProjects(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchProjects();
  }, []);

  const openCreate = () => {
    setEditProject(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (project: Project) => {
    setEditProject(project);
    setForm({
      name: project.name,
      description: project.description,
      status: project.status,
      priority: project.priority,
      start_date: project.start_date,
      end_date: project.end_date,
    });
    setShowModal(true);
    setOpenMenu(null);
  };

  const handleSave = async () => {
    if (!form.name.trim()) return;
    setSaving(true);

    if (editProject) {
      await fetch(`/api/projects/${editProject.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }

    setSaving(false);
    setShowModal(false);
    fetchProjects();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this project?")) return;
    await fetch(`/api/projects/${id}`, { method: "DELETE" });
    setOpenMenu(null);
    fetchProjects();
  };

  const filtered = projects.filter((p) => {
    const matchSearch =
      p.name.toLowerCase().includes(search.toLowerCase()) ||
      p.description.toLowerCase().includes(search.toLowerCase());
    const matchStatus = filterStatus === "all" || p.status === filterStatus;
    return matchSearch && matchStatus;
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
            Projects
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {projects.length} project{projects.length !== 1 ? "s" : ""} total
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
            style={{ background: "var(--accent)", color: "#111" }}
          >
            <Plus className="w-4 h-4" />
            New Project
          </button>
        )}
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search
            className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="text"
            placeholder="Search projects..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="w-full pl-10 pr-4 py-2 rounded-lg text-sm outline-none"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              color: "var(--text)",
            }}
          />
        </div>
        <div className="flex gap-2">
          {["all", "planning", "active", "completed"].map((s) => (
            <button
              key={s}
              onClick={() => setFilterStatus(s)}
              className="px-3 py-2 rounded-lg text-xs font-medium capitalize transition-all"
              style={{
                background: filterStatus === s ? "var(--accent)" : "var(--surface)",
                color: filterStatus === s ? "#111" : "var(--text-muted)",
                border: `1px solid ${filterStatus === s ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              {s === "all" ? "All" : statusConfig[s as keyof typeof statusConfig]?.label ?? s}
            </button>
          ))}
        </div>
      </div>

      {/* Projects Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2
            className="w-6 h-6 animate-spin"
            style={{ color: "var(--text-muted)" }}
          />
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex flex-col items-center justify-center h-40 gap-2">
          <FolderKanban className="w-10 h-10" style={{ color: "var(--surface-5)" }} />
          <p className="text-sm" style={{ color: "var(--text-muted)" }}>
            {search ? "No projects match your search" : "No projects yet"}
          </p>
          {isAdmin && !search && (
            <button
              onClick={openCreate}
              className="mt-2 text-xs font-medium"
              style={{ color: "var(--accent)" }}
            >
              Create your first project
            </button>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map((project) => {
            const sCfg = statusConfig[project.status] ?? statusConfig.planning;
            const pCfg = priorityConfig[project.priority] ?? priorityConfig.medium;
            const daysLeft = Math.ceil(
              (new Date(project.end_date).getTime() - Date.now()) / 86400000
            );

            return (
              <div
                key={project.id}
                className="roadmap-card rounded-xl p-5 relative group"
                style={{ background: "var(--surface)" }}
              >
                {/* Menu */}
                {isAdmin && (
                  <div className="absolute top-4 right-4">
                    <button
                      onClick={() => setOpenMenu(openMenu === project.id ? null : project.id)}
                      className="w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                      style={{ background: "var(--surface-3)" }}
                    >
                      <MoreVertical className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                    </button>
                    {openMenu === project.id && (
                      <div
                        className="absolute right-0 top-9 rounded-xl overflow-hidden z-20 min-w-[140px]"
                        style={{
                          background: "var(--surface-3)",
                          border: "1px solid var(--border)",
                          boxShadow: "0 8px 32px rgba(0,0,0,0.3)",
                        }}
                      >
                        <button
                          onClick={() => openEdit(project)}
                          className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left transition-colors"
                          style={{ color: "var(--text)" }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "var(--surface-4)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>
                        <button
                          onClick={() => handleDelete(project.id)}
                          className="w-full flex items-center gap-2 px-3 py-2.5 text-sm text-left"
                          style={{ color: "#EF4444" }}
                          onMouseEnter={(e) =>
                            (e.currentTarget.style.background = "rgba(239,68,68,0.08)")
                          }
                          onMouseLeave={(e) =>
                            (e.currentTarget.style.background = "transparent")
                          }
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {/* Status + Priority */}
                <div className="flex items-center gap-2 mb-3">
                  <span
                    className="px-2 py-0.5 rounded-full text-xs font-medium"
                    style={{ background: sCfg.bg, color: sCfg.color }}
                  >
                    {sCfg.label}
                  </span>
                  <span
                    className="w-2 h-2 rounded-full"
                    style={{ background: pCfg.color }}
                    title={pCfg.label + " priority"}
                  />
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {pCfg.label}
                  </span>
                </div>

                {/* Name + Description */}
                <h3
                  className="font-display text-base font-semibold mb-1 pr-8"
                  style={{ color: "var(--text)" }}
                >
                  {project.name}
                </h3>
                <p className="text-xs leading-relaxed mb-4" style={{ color: "var(--text-muted)" }}>
                  {project.description}
                </p>

                {/* Progress */}
                <div className="mb-4">
                  <div className="flex items-center justify-between mb-1.5">
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Progress
                    </span>
                    <span
                      className="text-xs font-semibold"
                      style={{ color: project.progress === 100 ? "#34D399" : "var(--accent)" }}
                    >
                      {project.progress}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full" style={{ background: "var(--surface-3)" }}>
                    <div
                      className="h-full rounded-full progress-fill"
                      style={{
                        width: `${project.progress}%`,
                        background:
                          project.progress === 100
                            ? "#34D399"
                            : project.progress > 60
                            ? "var(--accent)"
                            : "#818CF8",
                      }}
                    />
                  </div>
                </div>

                {/* Footer */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5 text-xs" style={{ color: "var(--text-muted)" }}>
                    <Calendar className="w-3.5 h-3.5" />
                    {project.end_date
                      ? new Date(project.end_date).toLocaleDateString("en-US", {
                          month: "short",
                          day: "numeric",
                        })
                      : "No deadline"}
                  </div>
                  {project.end_date && project.status !== "completed" && (
                    <span
                      className="text-xs"
                      style={{ color: daysLeft < 7 ? "#EF4444" : "var(--text-muted)" }}
                    >
                      {daysLeft < 0
                        ? "Overdue"
                        : daysLeft === 0
                        ? "Due today"
                        : `${daysLeft}d left`}
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showModal && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center p-4"
          style={{ background: "rgba(0,0,0,0.6)", backdropFilter: "blur(4px)" }}
          onClick={(e) => e.target === e.currentTarget && setShowModal(false)}
        >
          <div
            className="w-full max-w-lg rounded-2xl p-6"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-lg font-semibold" style={{ color: "var(--text)" }}>
                {editProject ? "Edit Project" : "New Project"}
              </h2>
              <button
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-lg flex items-center justify-center"
                style={{ background: "var(--surface-3)" }}
              >
                <X className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
              </button>
            </div>

            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                  Project Name *
                </label>
                <input
                  type="text"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Enter project name"
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                  style={{
                    background: "var(--surface-3)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                  Description
                </label>
                <textarea
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  placeholder="Project description..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
                  style={{
                    background: "var(--surface-3)",
                    border: "1px solid var(--border)",
                    color: "var(--text)",
                  }}
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Status
                  </label>
                  <select
                    value={form.status}
                    onChange={(e) => setForm({ ...form, status: e.target.value as Project["status"] })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    <option value="planning">Planning</option>
                    <option value="active">Active</option>
                    <option value="completed">Completed</option>
                    <option value="archived">Archived</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Project["priority"] })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    <option value="high">High</option>
                    <option value="medium">Medium</option>
                    <option value="low">Low</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Start Date
                  </label>
                  <input
                    type="date"
                    value={form.start_date}
                    onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    End Date
                  </label>
                  <input
                    type="date"
                    value={form.end_date}
                    onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>
            </div>

            <div className="flex gap-3 mt-6">
              <button
                onClick={() => setShowModal(false)}
                className="flex-1 py-2.5 rounded-lg text-sm font-medium"
                style={{
                  background: "var(--surface-3)",
                  color: "var(--text-muted)",
                  border: "1px solid var(--border)",
                }}
              >
                Cancel
              </button>
              <button
                onClick={handleSave}
                disabled={saving || !form.name.trim()}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: "var(--accent)", color: "#111" }}
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? "Saving..." : editProject ? "Save Changes" : "Create Project"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
