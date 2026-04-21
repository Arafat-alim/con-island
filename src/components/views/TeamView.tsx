"use client";

import { useEffect, useState } from "react";
import {
  Users,
  Plus,
  Search,
  X,
  Loader2,
  Shield,
  Eye,
  User,
  Pencil,
  Mail,
  Briefcase,
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: "admin" | "manager" | "member" | "viewer";
  job_title: string;
  avatar_color: string;
  capacity: number;
  allocated: number;
  skills: string[];
  department: string;
  joined_at: string;
}

interface TeamViewProps {
  isAdmin: boolean;
}

const roleConfig = {
  admin: { icon: Shield, color: "#E8A838", bg: "rgba(232,168,56,0.12)", label: "Admin" },
  manager: { icon: Briefcase, color: "#818CF8", bg: "rgba(129,140,248,0.12)", label: "Manager" },
  member: { icon: User, color: "#34D399", bg: "rgba(52,211,153,0.12)", label: "Member" },
  viewer: { icon: Eye, color: "#6B7280", bg: "rgba(107,114,128,0.12)", label: "Viewer" },
};

const emptyForm = {
  name: "",
  email: "",
  role: "member" as TeamMember["role"],
  job_title: "",
  department: "",
  capacity: 40,
  skills: [] as string[],
  avatar_color: "#60A5FA",
};

export function TeamView({ isAdmin }: TeamViewProps) {
  const [team, setTeam] = useState<TeamMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editMember, setEditMember] = useState<TeamMember | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [skillInput, setSkillInput] = useState("");

  const fetchTeam = () => {
    fetch("/api/team")
      .then((r) => r.json())
      .then((data) => {
        setTeam(data);
        setLoading(false);
      });
  };

  useEffect(() => {
    fetchTeam();
  }, []);

  const openCreate = () => {
    setEditMember(null);
    setForm(emptyForm);
    setShowModal(true);
  };

  const openEdit = (member: TeamMember) => {
    setEditMember(member);
    setForm({
      name: member.name,
      email: member.email,
      role: member.role,
      job_title: member.job_title,
      department: member.department,
      capacity: member.capacity,
      skills: member.skills ?? [],
      avatar_color: member.avatar_color,
    });
    setShowModal(true);
  };

  const handleSave = async () => {
    if (!form.name.trim() || !form.email.trim()) return;
    setSaving(true);

    if (editMember) {
      await fetch("/api/team", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: editMember.id, ...form }),
      });
    } else {
      await fetch("/api/team", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
    }

    setSaving(false);
    setShowModal(false);
    fetchTeam();
  };

  const addSkill = () => {
    const s = skillInput.trim();
    if (s && !form.skills.includes(s)) {
      setForm({ ...form, skills: [...form.skills, s] });
    }
    setSkillInput("");
  };

  const filtered = team.filter(
    (m) =>
      m.name.toLowerCase().includes(search.toLowerCase()) ||
      m.email.toLowerCase().includes(search.toLowerCase()) ||
      m.department?.toLowerCase().includes(search.toLowerCase())
  );

  const colors = ["#E8A838", "#60A5FA", "#34D399", "#A78BFA", "#F472B6", "#FB923C", "#818CF8"];

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
            Team
          </h1>
          <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
            {team.length} member{team.length !== 1 ? "s" : ""} · Manage your team
          </p>
        </div>
        {isAdmin && (
          <button
            onClick={openCreate}
            className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
            style={{ background: "var(--accent)", color: "#111" }}
          >
            <Plus className="w-4 h-4" />
            Add Member
          </button>
        )}
      </div>

      {/* Search */}
      <div className="relative max-w-sm">
        <Search
          className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4"
          style={{ color: "var(--text-muted)" }}
        />
        <input
          type="text"
          placeholder="Search by name or department..."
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

      {/* Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {Object.entries(roleConfig).map(([role, cfg]) => {
          const Icon = cfg.icon;
          const count = team.filter((m) => m.role === role).length;
          return (
            <div
              key={role}
              className="stat-card rounded-xl p-4"
              style={{ background: "var(--surface)" }}
            >
              <div className="flex items-center gap-2 mb-2">
                <Icon className="w-4 h-4" style={{ color: cfg.color }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {cfg.label}s
                </span>
              </div>
              <div className="font-display text-2xl font-bold" style={{ color: cfg.color }}>
                {count}
              </div>
            </div>
          );
        })}
      </div>

      {/* Team Grid */}
      {loading ? (
        <div className="flex items-center justify-center h-40">
          <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-muted)" }} />
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filtered.map((member) => {
            const rCfg = roleConfig[member.role] ?? roleConfig.member;
            const RIcon = rCfg.icon;
            const utilization = Math.round((member.allocated / member.capacity) * 100);
            const isOverloaded = member.allocated > member.capacity;

            return (
              <div
                key={member.id}
                className="roadmap-card rounded-xl p-5 relative group"
                style={{ background: "var(--surface)" }}
              >
                {isAdmin && (
                  <button
                    onClick={() => openEdit(member)}
                    className="absolute top-4 right-4 w-7 h-7 rounded-lg flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity"
                    style={{ background: "var(--surface-3)" }}
                  >
                    <Pencil className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                  </button>
                )}

                {/* Avatar + Info */}
                <div className="flex items-start gap-4 mb-4">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center text-lg font-bold flex-shrink-0"
                    style={{
                      background: `${member.avatar_color}20`,
                      color: member.avatar_color,
                      border: `2px solid ${member.avatar_color}40`,
                    }}
                  >
                    {member.name.charAt(0)}
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3
                      className="font-display text-sm font-semibold truncate"
                      style={{ color: "var(--text)" }}
                    >
                      {member.name}
                    </h3>
                    <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                      {member.job_title}
                    </p>
                    <div className="flex items-center gap-1.5 mt-1">
                      <span
                        className="px-2 py-0.5 rounded-full text-xs font-medium inline-flex items-center gap-1"
                        style={{ background: rCfg.bg, color: rCfg.color }}
                      >
                        <RIcon className="w-3 h-3" />
                        {rCfg.label}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Contact */}
                <div className="flex items-center gap-2 mb-3">
                  <Mail className="w-3.5 h-3.5 flex-shrink-0" style={{ color: "var(--text-muted)" }} />
                  <span className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                    {member.email}
                  </span>
                </div>

                {/* Skills */}
                {member.skills && member.skills.length > 0 && (
                  <div className="flex flex-wrap gap-1 mb-4">
                    {member.skills.slice(0, 3).map((skill) => (
                      <span
                        key={skill}
                        className="px-2 py-0.5 rounded text-xs"
                        style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                      >
                        {skill}
                      </span>
                    ))}
                    {member.skills.length > 3 && (
                      <span
                        className="px-2 py-0.5 rounded text-xs"
                        style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                      >
                        +{member.skills.length - 3}
                      </span>
                    )}
                  </div>
                )}

                {/* Capacity bar */}
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      Workload
                    </span>
                    <span
                      className="text-xs font-medium"
                      style={{ color: isOverloaded ? "#EF4444" : "#34D399" }}
                    >
                      {utilization}%
                    </span>
                  </div>
                  <div className="w-full h-1.5 rounded-full" style={{ background: "var(--surface-3)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${Math.min(utilization, 100)}%`,
                        background: isOverloaded
                          ? "#EF4444"
                          : utilization > 80
                          ? "#FBBF24"
                          : "#34D399",
                      }}
                    />
                  </div>
                  <p className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                    {member.allocated}h / {member.capacity}h ·{" "}
                    {member.department}
                  </p>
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
            className="w-full max-w-lg rounded-2xl p-6 max-h-[90vh] overflow-y-auto"
            style={{
              background: "var(--surface)",
              border: "1px solid var(--border)",
              boxShadow: "0 24px 64px rgba(0,0,0,0.5)",
            }}
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="font-display text-lg font-semibold" style={{ color: "var(--text)" }}>
                {editMember ? "Edit Member" : "Add Team Member"}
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
              {/* Avatar Color Picker */}
              <div>
                <label className="block text-xs font-medium mb-2" style={{ color: "var(--text-muted)" }}>
                  Avatar Color
                </label>
                <div className="flex gap-2">
                  {colors.map((c) => (
                    <button
                      key={c}
                      onClick={() => setForm({ ...form, avatar_color: c })}
                      className="w-8 h-8 rounded-full transition-all"
                      style={{
                        background: c,
                        outline: form.avatar_color === c ? `3px solid ${c}` : "none",
                        outlineOffset: "2px",
                      }}
                    />
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Full Name *
                  </label>
                  <input
                    type="text"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    placeholder="John Doe"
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
                    Email *
                  </label>
                  <input
                    type="email"
                    value={form.email}
                    onChange={(e) => setForm({ ...form, email: e.target.value })}
                    placeholder="john@company.com"
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Job Title
                  </label>
                  <input
                    type="text"
                    value={form.job_title}
                    onChange={(e) => setForm({ ...form, job_title: e.target.value })}
                    placeholder="Backend Developer"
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
                    Department
                  </label>
                  <input
                    type="text"
                    value={form.department}
                    onChange={(e) => setForm({ ...form, department: e.target.value })}
                    placeholder="Engineering"
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Role
                  </label>
                  <select
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value as TeamMember["role"] })}
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  >
                    {Object.entries(roleConfig).map(([k, v]) => (
                      <option key={k} value={k}>
                        {v.label}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                    Weekly Capacity (hrs)
                  </label>
                  <input
                    type="number"
                    value={form.capacity}
                    onChange={(e) => setForm({ ...form, capacity: parseInt(e.target.value) || 40 })}
                    min="1"
                    max="60"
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
                  Skills
                </label>
                <div className="flex gap-2 mb-2">
                  <input
                    type="text"
                    value={skillInput}
                    onChange={(e) => setSkillInput(e.target.value)}
                    onKeyDown={(e) => e.key === "Enter" && (e.preventDefault(), addSkill())}
                    placeholder="Add skill..."
                    className="flex-1 px-3 py-2 rounded-lg text-sm outline-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                  <button
                    type="button"
                    onClick={addSkill}
                    className="px-3 py-2 rounded-lg text-xs font-medium"
                    style={{ background: "var(--accent)", color: "#111" }}
                  >
                    Add
                  </button>
                </div>
                <div className="flex flex-wrap gap-1">
                  {form.skills.map((skill) => (
                    <span
                      key={skill}
                      className="flex items-center gap-1 px-2 py-0.5 rounded text-xs"
                      style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                    >
                      {skill}
                      <button
                        onClick={() =>
                          setForm({ ...form, skills: form.skills.filter((s) => s !== skill) })
                        }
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
                disabled={saving || !form.name.trim() || !form.email.trim()}
                className="flex-1 py-2.5 rounded-lg text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                style={{ background: "var(--accent)", color: "#111" }}
              >
                {saving && <Loader2 className="w-4 h-4 animate-spin" />}
                {saving ? "Saving..." : editMember ? "Save Changes" : "Add Member"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
