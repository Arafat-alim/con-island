"use client";

import { useState } from "react";
import {
  Clock,
  Play,
  Pause,
  Square,
  Calendar,
  ChevronLeft,
  ChevronRight,
  TrendingUp,
  Timer,
  Coffee,
} from "lucide-react";
import { useStore } from "@/lib/store";

interface TimeEntry {
  id: string;
  task: string;
  user: string;
  hours: number;
  date: string;
  description?: string;
}

const mockTimeEntries: TimeEntry[] = [
  { id: "1", task: "User Authentication", user: "John D.", hours: 4, date: "2026-04-21", description: "OAuth integration" },
  { id: "2", task: "Dashboard UI", user: "Sarah M.", hours: 6, date: "2026-04-21", description: "Component styling" },
  { id: "3", task: "API Setup", user: "Mike R.", hours: 3, date: "2026-04-21", description: "REST endpoints" },
  { id: "4", task: "Payment Gateway", user: "John D.", hours: 2, date: "2026-04-20", description: "Stripe integration" },
  { id: "5", task: "User Authentication", user: "Sarah M.", hours: 5, date: "2026-04-20", description: "JWT tokens" },
  { id: "6", task: "Dashboard UI", user: "Mike R.", hours: 4, date: "2026-04-19", description: "Layout design" },
];

export function TimeTracking() {
  const [activeTimer, setActiveTimer] = useState<string | null>(null);
  const [elapsedTime, setElapsedTime] = useState(0);
  const [weekOffset, setWeekOffset] = useState(0);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, "0")}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  };

  const getWeekDays = () => {
    const today = new Date();
    const startOfWeek = new Date(today);
    startOfWeek.setDate(today.getDate() - today.getDay() + weekOffset * 7);
    
    const days = [];
    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  };

  const days = getWeekDays();
  const totalHours = mockTimeEntries.reduce((acc, e) => acc + e.hours, 0);
  const billableHours = Math.round(totalHours * 0.8);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Clock className="w-5 h-5" style={{ color: "var(--accent)" }} />
          <h2 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>Time Tracking</h2>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setWeekOffset(weekOffset - 1)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-3)]"
          >
            <ChevronLeft className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
          </button>
          <span className="text-sm px-3" style={{ color: "var(--text-muted)" }}>
            {days[0].toLocaleDateString("en-US", { month: "short", day: "numeric" })} - {days[6].toLocaleDateString("en-US", { month: "short", day: "numeric" })}
          </span>
          <button
            onClick={() => setWeekOffset(weekOffset + 1)}
            className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-3)]"
          >
            <ChevronRight className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Timer className="w-4 h-4" style={{ color: "var(--accent)" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Total Hours</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>{totalHours}h</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <TrendingUp className="w-4 h-4" style={{ color: "#34D399" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Billable</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#34D399" }}>{billableHours}h</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Coffee className="w-4 h-4" style={{ color: "#FBBF24" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Non-billable</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#FBBF24" }}>{totalHours - billableHours}h</div>
        </div>
        <div className="stat-card rounded-xl p-4" style={{ background: "var(--surface)" }}>
          <div className="flex items-center gap-2 mb-2">
            <Calendar className="w-4 h-4" style={{ color: "#60A5FA" }} />
            <span className="text-xs" style={{ color: "var(--text-muted)" }}>Avg/Day</span>
          </div>
          <div className="font-display text-2xl font-bold" style={{ color: "#60A5FA" }}>{Math.round(totalHours / 7 * 10) / 10}h</div>
        </div>
      </div>

      {/* Timer Section */}
      <div className="rounded-xl p-5" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="flex items-center justify-between mb-4">
          <h3 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>Active Timer</h3>
          <select
            className="px-3 py-1.5 rounded-lg text-sm outline-none"
            style={{ background: "var(--surface-3)", color: "var(--text)", border: "1px solid var(--border)" }}
          >
            <option>Select task...</option>
            <option>User Authentication</option>
            <option>Dashboard UI</option>
            <option>API Setup</option>
            <option>Payment Gateway</option>
          </select>
        </div>
        <div className="flex items-center justify-center gap-4 py-6">
          <div className="font-mono text-5xl font-bold" style={{ color: "var(--accent)" }}>
            {formatTime(elapsedTime)}
          </div>
        </div>
        <div className="flex items-center justify-center gap-3">
          <button
            onClick={() => {
              if (activeTimer) {
                setActiveTimer(null);
              } else {
                setActiveTimer("task-1");
              }
            }}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all"
            style={{ background: activeTimer ? "#EF4444" : "var(--accent)", color: "#111" }}
          >
            {activeTimer ? <Square className="w-5 h-5" /> : <Play className="w-5 h-5 ml-0.5" />}
          </button>
          <button
            disabled={!activeTimer}
            className="w-12 h-12 rounded-full flex items-center justify-center transition-all disabled:opacity-50"
            style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
          >
            <Pause className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Time Entries */}
      <div className="rounded-xl overflow-hidden" style={{ background: "var(--surface)", border: "1px solid var(--border)" }}>
        <div className="px-5 py-4 border-b" style={{ borderColor: "var(--border)" }}>
          <h3 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>Recent Time Entries</h3>
        </div>
        <div className="divide-y" style={{ borderColor: "var(--border)" }}>
          {mockTimeEntries.map((entry) => (
            <div key={entry.id} className="flex items-center justify-between px-5 py-3 hover:bg-[var(--surface-2)]">
              <div className="flex items-center gap-4">
                <div
                  className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold"
                  style={{ background: "var(--accent-glow)", color: "var(--accent)" }}
                >
                  {entry.user.charAt(0)}
                </div>
                <div>
                  <p className="text-sm font-medium" style={{ color: "var(--text)" }}>{entry.task}</p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{entry.description}</p>
                </div>
              </div>
              <div className="flex items-center gap-4">
                <span className="text-xs" style={{ color: "var(--text-muted)" }}>{entry.date}</span>
                <span className="text-sm font-semibold" style={{ color: "var(--accent)" }}>{entry.hours}h</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}