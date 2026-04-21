"use client";

import { useEffect, useState } from "react";
import {
  CheckSquare,
  Plus,
  Search,
  Filter,
  X,
  Loader2,
  Circle,
  CheckCircle2,
  AlertCircle,
  MinusCircle,
  Pencil,
  Trash2,
} from "lucide-react";

interface Task {
  id: string;
  project_id: string;
  title: string;
  description: string;
  status: "todo" | "in_progress" | "done" | "blocked";
  priority: "low" | "medium" | "high" | "critical";
  assignee_name: string;
  due_date: string;
  estimated_hours: number;
  actual_hours: number;
  tags: string[];
}

interface TasksViewProps {
  isAdmin: boolean;
}

const statusColumns = [
  { key: "todo", label: "To Do", icon: Circle, color: "#60A5FA" },
  { key: "in_progress", label: "In Progress", icon: MinusCircle, color: "#FBBF24" },
  { key: "done", label: "Done", icon: CheckCircle2, color: "#34D399" },
  { key: "blocked", label: "Blocked", icon: AlertCircle, color: "#EF4444" },
];

const priorityConfig = {
  critical: { color: "#EF4444", label: "Critical" },
  high: { color: "#F59E0B", label: "High" },
  medium: { color: "#60A5FA", label: "Medium" },
  low: { color: "#6B7280", label: "Low" },
};

const emptyForm = {
  title: "",
  description: "",
  status: "todo" as Task["status"],
  priority: "medium" as Task["priority"],
  assignee_name: "",
  due_date: "",
  estimated_hours: 8,
  tags: [] as string[],
};

export function TasksView({ isAdmin }: TasksViewProps) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filterPriority, setFilterPriority] = useState("all");
  const [viewMode, setViewMode] = useState<"kanban" | "list">("kanban");
  const [showModal, setShowModal] = useState(false);
  const [editTask, setEditTask] = useState<Task | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [tagInput, setTagInput] = useState("");

  const fetchTasks = () => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => {
        setTasks(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const openCreate = () => {
    setEditTask(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (task: Task) => {
    setEditTask(task);
    setForm({
      title: task.title,
      description: task.description,
      status: task.status,
      priority: task.priority,
      assignee_name: task.assignee_name,
      due_date: task.due_date,
      estimated_hours: task.estimated_hours,
      tags: task.tags ?? [],
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.title.trim()) return;
    setSaving(true);

    if (editTask) {
      await fetch(`/api/tasks/${editTask.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    } else {
      await fetch("/api/tasks", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, project_id: "proj-1" }),
      });
    }

    setSaving(false);
    setShowModal(false);
    fetchTasks();
  };

  const handleDelete = async (id: string) => {
    if (!confirm("Delete this task?")) return;
    await fetch(`/api/tasks/${id}`, { method: "DELETE" });
    fetchTasks();
  };

  const handleStatusChange = async (task: Task, newStatus: Task["status"]) => {
    await fetch(`/api/tasks/${task.id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ...task, status: newStatus }),
    });
    fetchTasks();
  };

  const filtered = tasks.filter((t) => {
    const matchSearch =
      t.title.toLowerCase().includes(search.toLowerCase()) ||
      (t.assignee_name ?? "").toLowerCase().includes(search.toLowerCase());
    const matchPriority = filterPriority === "all" || t.priority === filterPriority;
    return matchSearch && matchPriority;
  });

  const addTag = () => {
    const tag = tagInput.trim();
    if (tag && !form.tags.includes(tag)) {
      setForm({ ...form, tags: [...form.tags, tag] });
    }
    setTagInput("");
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
            Tasks
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {tasks.length} task{tasks.length !== 1 ? "s" : ""} across all projects
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* View Toggle */}
          <div
            className="flex rounded-lg overflow-hidden"
            style={{ border: "1px solid var(--border)" }}
          >
            {(["kanban", "list"] as const).map((mode) => (
              <button
                key={mode}
                onClick={() => setViewMode(mode)}
                className="px-3 py-1.5 text-xs font-medium capitalize transition-colors"
                style={{
                  background: viewMode === mode ? "var(--accent)" : "var(--surface)",
                  color: viewMode === mode ? "#111" : "var(--text-muted)",
                }}
              >
                {mode}
              </button>
            ))}
          </div>
          {isAdmin && (
            <button
              onClick={openCreate}
              className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
              style={{ background: "var(--accent)", color: "#111" }}
            >
              <Plus className="w-4 h-4" />
              New Task
            </button>
          )}
        </div>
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
            placeholder="Search tasks or assignee..."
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
        <div className="flex items-center gap-2">
          <Filter className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
          {["all", "critical", "high", "medium", "low"].map((p) => (
            <button
              key={p}
              onClick={() => setFilterPriority(p)}
              className="px-3 py-2 rounded-lg text-xs font-medium capitalize"
              style={{
                background: filterPriority === p ? "var(--accent)" : "var(--surface)",
                color: filterPriority === p ? "#111" : "var(--text-muted)",
                border: `1px solid ${filterPriority === p ? "var(--accent)" : "var(--border)"}`,
              }}
            >
              {p === "all" ? "All" : priorityConfig[p as keyof typeof priorityConfig]?.label ?? p}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-muted)" }} />
        </div>
      ) : viewMode === "kanban" ? (
        /* Kanban Board */
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
          {statusColumns.map((col) => {
            const colTasks = filtered.filter((t) => t.status === col.key);
            const Icon = col.icon;
            return (
              <div
                key={col.key}
                className="rounded-xl p-4"
                style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
              >
                <div className="flex items-center gap-2 mb-4">
                  <Icon className="w-4 h-4" style={{ color: col.color }} />
                  <span className="text-sm font-semibold" style={{ color: "var(--text)" }}>
                    {col.label}
                  </span>
                  <span
                    className="ml-auto text-xs px-2 py-0.5 rounded-full font-medium"
                    style={{ background: `${col.color}18`, color: col.color }}
                  >
                    {colTasks.length}
                  </span>
                </div>
                <div className="space-y-3">
                  {colTasks.map((task) => {
                    const pCfg = priorityConfig[task.priority] ?? priorityConfig.medium;
                    return (
                      <div
                        key={task.id}
                        className="rounded-lg p-3 group relative"
                        style={{
                          background: "var(--surface-2)",
                          border: "1px solid var(--border)",
                        }}
                      >
                        {/* Priority indicator */}
                        <div
                          className="absolute top-0 left-0 w-1 h-full rounded-l-lg"
                          style={{ background: pCfg.color }}
                        />
                        <div className="pl-2">
                          <p
                            className="text-sm font-medium mb-1 pr-6"
                            style={{ color: "var(--text)" }}
                          >
                            {task.title}
                          </p>
                          {task.description && (
                            <p
                              className="text-xs mb-2 line-clamp-2"
                              style={{ color: "var(--text-muted)" }}
                            >
                              {task.description}
                            </p>
                          )}
                          <div className="flex items-center justify-between">
                            <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                              {task.assignee_name}
                            </span>
                            {task.due_date && (
                              <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                                {new Date(task.due_date).toLocaleDateString("en-US", {
                                  month: "short",
                                  day: "numeric",
                                })}
                              </span>
                            )}
                          </div>
                          {task.tags && task.tags.length > 0 && (
                            <div className="flex flex-wrap gap-1 mt-2">
                              {task.tags.slice(0, 3).map((tag) => (
                                <span
                                  key={tag}
                                  className="px-1.5 py-0.5 rounded text-xs"
                                  style={{
                                    background: "var(--surface-3)",
                                    color: "var(--text-muted)",
                                  }}
                                >
                                  {tag}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>

                        {/* Admin actions */}
                        {isAdmin && (
                          <div className="absolute top-2 right-2 flex gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => openEdit(task)}
                              className="w-6 h-6 rounded flex items-center justify-center"
                              style={{ background: "var(--surface-3)" }}
                            >
                              <Pencil className="w-3 h-3" style={{ color: "var(--text-muted)" }} />
                            </button>
                            <button
                              onClick={() => handleDelete(task.id)}
                              className="w-6 h-6 rounded flex items-center justify-center"
                              style={{ background: "var(--surface-3)" }}
                            >
                              <Trash2 className="w-3 h-3" style={{ color: "#EF4444" }} />
                            </button>
                          </div>
                        )}

                        {/* Move between columns */}
                        {isAdmin && (
                          <select
                            value={task.status}
                            onChange={(e) => handleStatusChange(task, e.target.value as Task["status"])}
                            className="w-full mt-2 px-2 py-1 rounded text-xs outline-none"
                            style={{
                              background: "var(--surface-3)",
                              border: "1px solid var(--border)",
                              color: "var(--text-muted)",
                            }}
                          >
                            {statusColumns.map((s) => (
                              <option key={s.key} value={s.key}>
                                {s.label}
                              </option>
                            ))}
                          </select>
                        )}
                      </div>
                    );
                  })}
                  {colTasks.length === 0 && (
                    <div
                      className="text-center py-6 rounded-lg text-xs"
                      style={{ color: "var(--text-muted)", border: "1px dashed var(--border)" }}
                    >
                      No tasks
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        /* List View */
        <div
          className="rounded-xl overflow-hidden"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}>
                {["Task", "Status", "Priority", "Assignee", "Due Date", "Hours", ...(isAdmin ? ["Actions"] : [])].map(
                  (h) => (
                    <th
                      key={h}
                      className="px-4 py-3 text-left text-xs font-semibold"
                      style={{ color: "var(--text-muted)" }}
                    >
                      {h}
                    </th>
                  )
                )}
              </tr>
            </thead>
            <tbody>
              {filtered.map((task) => {
                const col = statusColumns.find((c) => c.key === task.status) ?? statusColumns[0];
                const pCfg = priorityConfig[task.priority] ?? priorityConfig.medium;
                return (
                  <tr
                    key={task.id}
                    style={{ borderBottom: "1px solid var(--border)" }}
                    onMouseEnter={(e) =>
                      (e.currentTarget.style.background = "var(--surface-2)")
                    }
                    onMouseLeave={(e) =>
                      (e.currentTarget.style.background = "transparent")
                    }
                  >
                    <td className="px-4 py-3">
                      <div>
                        <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
                          {task.title}
                        </p>
                        {task.tags && task.tags.length > 0 && (
                          <div className="flex gap-1 mt-1">
                            {task.tags.slice(0, 2).map((tag) => (
                              <span
                                key={tag}
                                className="px-1.5 py-0.5 rounded text-xs"
                                style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                              >
                                {tag}
                              </span>
                            ))}
                          </div>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium"
                        style={{ background: `${col.color}18`, color: col.color }}
                      >
                        {col.label}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-1.5">
                        <span
                          className="w-2 h-2 rounded-full"
                          style={{ background: pCfg.color }}
                        />
                        <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                          {pCfg.label}
                        </span>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-sm" style={{ color: "var(--text-muted)" }}>
                      {task.assignee_name}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {task.due_date
                        ? new Date(task.due_date).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                          })
                        : "—"}
                    </td>
                    <td className="px-4 py-3 text-xs" style={{ color: "var(--text-muted)" }}>
                      {task.actual_hours}h / {task.estimated_hours}h
                    </td>
                    {isAdmin && (
                      <td className="px-4 py-3">
                        <div className="flex gap-2">
                          <button onClick={() => openEdit(task)}>
                            <Pencil className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                          </button>
                          <button onClick={() => handleDelete(task.id)}>
                            <Trash2 className="w-3.5 h-3.5" style={{ color: "#EF4444" }} />
                          </button>
                        </div>
                      </td>
                    )}
                  </tr>
                );
              })}
            </tbody>
          </table>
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
            className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-lg font-semibold" style={{ color: "var(--text)" }}>
                {editTask ? "Edit Task" : "New Task"}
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
                  Title *
                </label>
                <input
                  type="text"
                  value={form.title}
                  onChange={(e) => setForm({ ...form, title: e.target.value })}
                  placeholder="Task title"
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
                  placeholder="Task description..."
                  rows={2}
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
                    onChange={(e) => setForm({ ...form, status: e.target.value as Task["status"] })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    {statusColumns.map((s) => (
                      <option key={s.key} value={s.key}>
                        {s.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Priority
                  </label>
                  <select
                    value={form.priority}
                    onChange={(e) => setForm({ ...form, priority: e.target.value as Task["priority"] })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    {Object.entries(priorityConfig).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Assignee
                  </label>
                  <input
                    type="text"
                    value={form.assignee_name}
                    onChange={(e) => setForm({ ...form, assignee_name: e.target.value })}
                    placeholder="Assignee name"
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
                    Due Date
                  </label>
                  <input
                    type="date"
                    value={form.due_date}
                    onChange={(e) => setForm({ ...form, due_date: e.target.value })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                  Estimated Hours
                </label>
                <input
                  type="number"
                  value={form.estimated_hours}
                  onChange={(e) => setForm({ ...form, estimated_hours: parseInt(e.target.value) || 0 })}
                  min="1"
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
                  Tags
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addTag())}
                    placeholder="Add tag..."
                    className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={addTag}
                    className="px-3 py-2 rounded-lg text-xs font-medium"
                    style={{ background: "var(--accent)", color: "#111" }}
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {form.tags.map((tag) => (
                    <span
                      key={tag}
                      className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                      style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                    >
                      {tag}
                      <button
                        onClick={() =>
                          setForm({ ...form, tags: form.tags.filter((t) => t !== tag) })
                        }
                        className="ml-1"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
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
                disabled={saving || !form.title.trim()}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: "var(--accent)", color: "#111" }}
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? "Saving..." : editTask ? "Save Changes" : "Create Task"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
