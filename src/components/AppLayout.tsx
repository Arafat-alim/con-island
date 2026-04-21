"use client";

import { Bell, Search } from "lucide-react";
import { Sidebar } from "@/components/Sidebar";
import { useStore } from "@/lib/store";

const viewLabels: Record<string, string> = {
  dashboard:  "Dashboard",
  projects:   "Projects",
  tasks:      "Tasks",
  team:       "Team",
  time:       "Time Tracking",
  resources:  "Resources",
  analytics:  "Analytics",
  settings:   "Settings",
};

interface AppLayoutProps {
  children: React.ReactNode;
  user?: { name?: string | null; email?: string | null; role?: string } | null;
}

export function AppLayout({ children, user }: AppLayoutProps) {
  const { sidebarOpen, activeView } = useStore();
  const viewLabel = viewLabels[activeView] ?? "Dashboard";

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: "var(--bg)" }}>
      <Sidebar user={user} />

      <div className="flex flex-col flex-1 overflow-hidden">
        {/* Top header */}
        <header
          className="flex items-center justify-between px-6 flex-shrink-0"
          style={{
            height: "48px",
            background: "var(--bg)",
            borderBottom: "1px solid var(--border)",
          }}
        >
          {/* Breadcrumb */}
          <div className="flex items-center gap-2">
            <span className="text-xs font-medium" style={{ color: "var(--text-dim)" }}>
              ConIsland
            </span>
            <span className="text-xs" style={{ color: "var(--text-dim)" }}>/</span>
            <span
              className="text-xs font-semibold"
              style={{ color: "var(--text-muted)" }}
            >
              {viewLabel}
            </span>
          </div>

          {/* Right actions */}
          <div className="flex items-center gap-1">
            <button
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "var(--surface-2)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "transparent")
              }
              title="Search"
            >
              <Search className="w-3.5 h-3.5" />
            </button>
            <button
              className="w-8 h-8 rounded-lg flex items-center justify-center transition-colors relative"
              style={{ color: "var(--text-muted)" }}
              onMouseEnter={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "var(--surface-2)")
              }
              onMouseLeave={(e) =>
                ((e.currentTarget as HTMLButtonElement).style.background = "transparent")
              }
              title="Notifications"
            >
              <Bell className="w-3.5 h-3.5" />
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 overflow-y-auto" style={{ background: "var(--bg)" }}>
          <div className="max-w-7xl mx-auto px-6 py-6">
            {children}
          </div>
        </main>
      </div>
    </div>
  );
}
