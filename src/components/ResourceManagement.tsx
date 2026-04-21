"use client";

import {
  Briefcase,
  Users,
  TrendingUp,
  AlertTriangle,
  Calendar,
  Clock,
  BarChart3,
  Plus,
  Filter,
} from "lucide-react";

interface TeamMember {
  id: string;
  name: string;
  role: string;
  avatar?: string;
  capacity: number;
  allocated: number;
  skills: string[];
  availability: number;
}

const mockTeam: TeamMember[] = [
  { id: "1", name: "John Doe", role: "Backend Developer", capacity: 40, allocated: 38, skills: ["Node.js", "PostgreSQL", "AWS"], availability: 5 },
  { id: "2", name: "Sarah Miller", role: "Frontend Developer", capacity: 40, allocated: 42, skills: ["React", "TypeScript", "Tailwind"], availability: -2 },
  { id: "3", name: "Mike Rodriguez", role: "Full Stack Developer", capacity: 40, allocated: 35, skills: ["React", "Node.js", "MongoDB"], availability: 5 },
  { id: "4", name: "Emily Chen", role: "UX Designer", capacity: 40, allocated: 30, skills: ["Figma", "User Research", "Prototyping"], availability: 10 },
  { id: "5", name: "David Kim", role: "DevOps Engineer", capacity: 40, allocated: 40, skills: ["Docker", "Kubernetes", "CI/CD"], availability: 0 },
  { id: "6", name: "Lisa Park", role: "Project Manager", capacity: 40, allocated: 45, skills: ["Agile", "Scrum", "Jira"], availability: -5 },
];

interface ResourceAllocation {
  project: string;
  allocation: number;
  color: string;
}

const projectAllocations: ResourceAllocation[] = [
  { project: "User Authentication", allocation: 35, color: "#818CF8" },
  { project: "Dashboard UI", allocation: 28, color: "#34D399" },
  { project: "API Development", allocation: 22, color: "#FBBF24" },
  { project: "Payment Integration", allocation: 15, color: "#F472B6" },
];

export function ResourceManagement() {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Briefcase className="w-5 h-5" style={{ color: "var(--accent)" }} />
          <h2 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>Resource Management</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-medium transition-all"
            style={{ background: "var(--surface-2)", border: "1px solid var(--border)", color: "var(--text-muted)" }}
          >
            <Filter className="w-3.5 h-3.5" />
            Filter
          </button>
          <button
            className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
            style={{ background: "var(--accent)", color: "#111" }}
          >
            <Plus className="w-3.5 h-3.5" />
            Add Resource
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Users className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Team Size</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>{mockTeam.length}</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4" style={{ color: "#34D399" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Avg Utilization</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#34D399" }}>95%</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <AlertTriangle className="w-4 h-4" style={{ color: "#EF4444" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Overloaded</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#EF4444" }}>2</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <BarChart3 className="w-4 h-4" style={{ color: "#60A5FA" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Available Hours</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#60A5FA" }}>38h</div>
        </div>
      </div>

      {/* Resource Allocation Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="rounded-xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          <h3 className="font-display text-sm font-semibold mb-4" style={{ color: "var(--text)" }}>Project Allocation</h3>
          <div className="space-y-3">
            {projectAllocations.map((proj, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>{proj.project}</span>
                  <span className="text-xs font-medium" style={{ color: proj.color }}>{proj.allocation}%</span>
                </div>
                <div className="w-full h-2 rounded-full" style={{ background: "var(--surface-3)" }}>
                  <div
                    className="h-full rounded-full progress-fill"
                    style={{ width: `${proj.allocation}%`, background: proj.color, animationDelay: `${i * 0.1}s` }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Capacity by Role */}
        <div className="rounded-xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
          <h3 className="font-display text-sm font-semibold mb-4" style={{ color: "var(--text)" }}>Capacity Overview</h3>
          <div className="space-y-4">
            {[
              { role: "Developers", count: 3, capacity: 120, allocated: 115, color: "#818CF8" },
              { role: "Designers", count: 1, capacity: 40, allocated: 30, color: "#F472B6" },
              { role: "PMs", count: 1, capacity: 40, allocated: 45, color: "#FBBF24" },
              { role: "DevOps", count: 1, capacity: 40, allocated: 40, color: "#34D399" },
            ].map((group, i) => {
              const pct = Math.round((group.allocated / group.capacity) * 100);
              return (
                <div key={i}>
                  <div className="flex items-center justify-between mb-1">
                    <span className="text-sm" style={{ color: "var(--text)" }}>{group.role}</span>
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>{group.allocated}h / {group.capacity}h</span>
                  </div>
                  <div className="w-full h-2 rounded-full" style={{ background: "var(--surface-3)" }}>
                    <div
                      className="h-full rounded-full"
                      style={{
                        width: `${pct}%`,
                        background: pct > 100 ? "#EF4444" : pct > 80 ? "#FBBF24" : group.color,
                      }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {/* Team Members Table */}
      <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>Team Capacity</h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)" }}>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Team Member</th>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Role</th>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Skills</th>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Capacity</th>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Allocation</th>
                <th className="px-5 py-3 text-left text-xs font-semibold" style={{ color: "var(--text-muted)" }}>Status</th>
              </tr>
            </thead>
            <tbody>
              {mockTeam.map((member) => {
                const utilization = Math.round((member.allocated / member.capacity) * 100);
                const isOverloaded = member.availability < 0;
                const isUnderutilized = member.availability > 8;

                return (
                  <tr key={member.id} style={{ borderBottom: "1px solid var(--border)" }} className="hover:bg-[var(--surface-2)]">
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <div
                          className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                          style={{ background: "var(--accent-glow)", color: "var(--accent)" }}
                        >
                          {member.name.charAt(0)}
                        </div>
                        <span className="text-sm font-medium" style={{ color: "var(--text)" }}>{member.name}</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span className="text-xs" style={{ color: "var(--text-muted)" }}>{member.role}</span>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex flex-wrap gap-1">
                        {member.skills.slice(0, 2).map((skill) => (
                          <span
                            key={skill}
                            className="px-2 py-0.5 rounded text-xs"
                            style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                          >
                            {skill}
                          </span>
                        ))}
                        {member.skills.length > 2 && (
                          <span className="px-2 py-0.5 rounded text-xs" style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}>
                            +{member.skills.length - 2}
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Clock className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                        <span className="text-sm" style={{ color: "var(--text)" }}>{member.capacity}h</span>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <div className="w-24">
                        <div className="flex items-center justify-between mb-1">
                          <span className="text-xs" style={{ color: "var(--text-muted)" }}>{member.allocated}h</span>
                          <span className="text-xs" style={{ color: isOverloaded ? "#EF4444" : "var(--text-muted)" }}>{utilization}%</span>
                        </div>
                        <div className="w-full h-1.5 rounded-full" style={{ background: "var(--surface-3)" }}>
                          <div
                            className="h-full rounded-full"
                            style={{
                              width: `${Math.min(utilization, 100)}%`,
                              background: isOverloaded ? "#EF4444" : isUnderutilized ? "#FBBF24" : "#34D399",
                            }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3">
                      <span
                        className="px-2 py-1 rounded-full text-xs font-medium"
                        style={{
                          background: isOverloaded ? "rgba(239,68,68,0.12)" : isUnderutilized ? "rgba(251,191,36,0.12)" : "rgba(52,211,153,0.12)",
                          color: isOverloaded ? "#EF4444" : isUnderutilized ? "#FBBF24" : "#34D399",
                        }}
                      >
                        {isOverloaded ? "Overloaded" : isUnderutilized ? "Available" : "Optimal"}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}