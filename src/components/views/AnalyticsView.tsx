"use client";

import { useEffect, useState } from "react";
import {
  BarChart3,
  TrendingUp,
  Clock,
  CheckCircle2,
  Loader2,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";

const COLORS = ["#818CF8", "#34D399", "#FBBF24", "#F472B6", "#60A5FA", "#FB923C"];

const weeklyVelocity = [
  { week: "Apr 1", planned: 24, actual: 20 },
  { week: "Apr 7", planned: 28, actual: 26 },
  { week: "Apr 14", planned: 30, actual: 33 },
  { week: "Apr 21", planned: 32, actual: 29 },
  { week: "Apr 28", planned: 35, actual: 0 },
];

const burndownData = [
  { day: "Apr 1", remaining: 120 },
  { day: "Apr 5", remaining: 104 },
  { day: "Apr 10", remaining: 88 },
  { day: "Apr 15", remaining: 70 },
  { day: "Apr 21", remaining: 52 },
  { day: "Apr 30", remaining: 0 },
];

const timeByProject = [
  { name: "Auth System", value: 38 },
  { name: "Dashboard UI", value: 28 },
  { name: "API Dev", value: 20 },
  { name: "Payment", value: 14 },
];

const teamPerformance = [
  { name: "John D.", tasks: 12, hours: 38, efficiency: 92 },
  { name: "Sarah M.", tasks: 15, hours: 42, efficiency: 88 },
  { name: "Mike R.", tasks: 10, hours: 35, efficiency: 95 },
  { name: "Emily C.", tasks: 8, hours: 30, efficiency: 97 },
  { name: "David K.", tasks: 6, hours: 40, efficiency: 85 },
];

const CustomTooltip = ({ active, payload, label }: { active?: boolean; payload?: Array<{ name: string; value: number; color: string }>; label?: string }) => {
  if (active && payload && payload.length) {
    return (
      <div
        className="px-3 py-2 rounded-lg text-xs"
        style={{
          background: "var(--surface-3)",
          border: "1px solid var(--border)",
          color: "var(--text)",
        }}
      >
        <p className="font-semibold mb-1">{label}</p>
        {payload.map((p) => (
          <p key={p.name} style={{ color: p.color }}>
            {p.name}: {p.value}
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export function AnalyticsView() {
  const [loading, setLoading] = useState(true);
  const [tasks, setTasks] = useState<Array<{ status: string; priority: string }>>([]);

  useEffect(() => {
    fetch("/api/tasks")
      .then((r) => r.json())
      .then((data) => {
        setTasks(data);
        setLoading(false);
      });
  }, []);

  const tasksByStatus = [
    { name: "To Do", value: tasks.filter((t) => t.status === "todo").length, color: "#60A5FA" },
    { name: "In Progress", value: tasks.filter((t) => t.status === "in_progress").length, color: "#FBBF24" },
    { name: "Done", value: tasks.filter((t) => t.status === "done").length, color: "#34D399" },
    { name: "Blocked", value: tasks.filter((t) => t.status === "blocked").length, color: "#EF4444" },
  ];

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 animate-spin" style={{ color: "var(--text-muted)" }} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
          Analytics
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Team performance and project metrics
        </p>
      </div>

      {/* Summary KPIs */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: "Avg Velocity", value: "29.5", unit: "pts/week", icon: TrendingUp, color: "#818CF8" },
          { label: "Time Logged", value: "185", unit: "hours total", icon: Clock, color: "var(--accent)" },
          { label: "Completion Rate", value: "87%", unit: "on-time", icon: CheckCircle2, color: "#34D399" },
          { label: "Efficiency Score", value: "91%", unit: "average", icon: BarChart3, color: "#F472B6" },
        ].map((kpi, i) => {
          const Icon = kpi.icon;
          return (
            <div
              key={i}
              className="stat-card rounded-xl p-5"
              style={{ background: "var(--surface)" }}
            >
              <div
                className="w-9 h-9 rounded-lg flex items-center justify-center mb-3"
                style={{ background: `${kpi.color}18` }}
              >
                <Icon className="w-4.5 h-4.5" style={{ color: kpi.color }} />
              </div>
              <div className="font-display text-2xl font-bold" style={{ color: kpi.color }}>
                {kpi.value}
              </div>
              <div className="text-xs mt-1" style={{ color: "var(--text-muted)" }}>
                <span style={{ color: "var(--text)" }}>{kpi.label}</span> · {kpi.unit}
              </div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Velocity Chart */}
        <div
          className="lg:col-span-2 rounded-xl p-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <h2 className="font-display text-sm font-semibold mb-5" style={{ color: "var(--text)" }}>
            Sprint Velocity (Planned vs Actual)
          </h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={weeklyVelocity} barGap={4}>
              <XAxis
                dataKey="week"
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 11, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Bar dataKey="planned" name="Planned" fill="#818CF8" radius={[4, 4, 0, 0]} />
              <Bar dataKey="actual" name="Actual" fill="#34D399" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
          <div className="flex gap-4 mt-2 justify-center">
            {[
              { color: "#818CF8", label: "Planned" },
              { color: "#34D399", label: "Actual" },
            ].map((l) => (
              <div key={l.label} className="flex items-center gap-1.5">
                <span className="w-3 h-3 rounded-sm" style={{ background: l.color }} />
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                  {l.label}
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Task Status Pie */}
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <h2 className="font-display text-sm font-semibold mb-5" style={{ color: "var(--text)" }}>
            Tasks by Status
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <PieChart>
              <Pie
                data={tasksByStatus}
                cx="50%"
                cy="50%"
                innerRadius={45}
                outerRadius={75}
                paddingAngle={3}
                dataKey="value"
              >
                {tasksByStatus.map((entry, index) => (
                  <Cell key={index} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip
                contentStyle={{
                  background: "var(--surface-3)",
                  border: "1px solid var(--border)",
                  borderRadius: "8px",
                  color: "var(--text)",
                  fontSize: "12px",
                }}
              />
            </PieChart>
          </ResponsiveContainer>
          <div className="space-y-1.5 mt-2">
            {tasksByStatus.map((item) => (
              <div key={item.name} className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full" style={{ background: item.color }} />
                  <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                    {item.name}
                  </span>
                </div>
                <span className="text-xs font-semibold" style={{ color: "var(--text)" }}>
                  {item.value}
                </span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Burndown Chart */}
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <h2 className="font-display text-sm font-semibold mb-5" style={{ color: "var(--text)" }}>
            Sprint Burndown
          </h2>
          <ResponsiveContainer width="100%" height={180}>
            <LineChart data={burndownData}>
              <XAxis
                dataKey="day"
                tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: "var(--text-muted)" }}
                axisLine={false}
                tickLine={false}
              />
              <Tooltip content={<CustomTooltip />} />
              <Line
                type="monotone"
                dataKey="remaining"
                name="Remaining"
                stroke="var(--accent)"
                strokeWidth={2}
                dot={{ fill: "var(--accent)", r: 3 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Time by Project */}
        <div
          className="rounded-xl p-5"
          style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
        >
          <h2 className="font-display text-sm font-semibold mb-5" style={{ color: "var(--text)" }}>
            Time Distribution by Project
          </h2>
          <div className="space-y-3">
            {timeByProject.map((proj, i) => (
              <div key={i}>
                <div className="flex items-center justify-between mb-1">
                  <div className="flex items-center gap-2">
                    <span
                      className="w-2.5 h-2.5 rounded-sm"
                      style={{ background: COLORS[i % COLORS.length] }}
                    />
                    <span className="text-xs" style={{ color: "var(--text-muted)" }}>
                      {proj.name}
                    </span>
                  </div>
                  <span className="text-xs font-medium" style={{ color: "var(--text)" }}>
                    {proj.value}h
                  </span>
                </div>
                <div className="w-full h-1.5 rounded-full" style={{ background: "var(--surface-3)" }}>
                  <div
                    className="h-full rounded-full progress-fill"
                    style={{
                      width: `${(proj.value / 100) * 100}%`,
                      background: COLORS[i % COLORS.length],
                      animationDelay: `${i * 0.1}s`,
                    }}
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Team Performance Table */}
      <div
        className="rounded-xl overflow-hidden"
        style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
      >
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h2 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
            Team Performance
          </h2>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead>
              <tr style={{ borderBottom: "1px solid var(--border)", background: "var(--surface-2)" }}>
                {["Member", "Tasks Completed", "Hours Logged", "Efficiency"].map((h) => (
                  <th
                    key={h}
                    className="px-5 py-3 text-left text-xs font-semibold"
                    style={{ color: "var(--text-muted)" }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {teamPerformance.map((member) => (
                <tr
                  key={member.name}
                  style={{ borderBottom: "1px solid var(--border)" }}
                  onMouseEnter={(e) =>
                    (e.currentTarget.style.background = "var(--surface-2)")
                  }
                  onMouseLeave={(e) =>
                    (e.currentTarget.style.background = "transparent")
                  }
                >
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                        style={{
                          background: "var(--accent-glow)",
                          color: "var(--accent)",
                        }}
                      >
                        {member.name.charAt(0)}
                      </div>
                      <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        {member.name}
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-3 text-sm" style={{ color: "var(--text)" }}>
                    {member.tasks}
                  </td>
                  <td className="px-5 py-3 text-sm" style={{ color: "var(--text)" }}>
                    {member.hours}h
                  </td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-3">
                      <div
                        className="w-24 h-1.5 rounded-full"
                        style={{ background: "var(--surface-3)" }}
                      >
                        <div
                          className="h-full rounded-full"
                          style={{
                            width: `${member.efficiency}%`,
                            background:
                              member.efficiency >= 90
                                ? "#34D399"
                                : member.efficiency >= 80
                                ? "#FBBF24"
                                : "#EF4444",
                          }}
                        />
                      </div>
                      <span
                        className="text-xs font-medium"
                        style={{
                          color:
                            member.efficiency >= 90
                              ? "#34D399"
                              : member.efficiency >= 80
                              ? "#FBBF24"
                              : "#EF4444",
                        }}
                      >
                        {member.efficiency}%
                      </span>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
