"use client";

import {
  LayoutDashboard,
  FolderKanban,
  CheckSquare,
  Users,
  Clock,
  Briefcase,
  BarChart3,
  Settings,
  ChevronLeft,
  ChevronRight,
  Plus,
  Search,
  Bell,
  Sparkles,
  LogOut,
  Shield,
} from "lucide-react";
import { signOut } from "next-auth/react";
import { useStore } from "@/lib/store";

interface NavItem {
  id: "dashboard" | "projects" | "tasks" | "team" | "time" | "resources" | "analytics" | "settings";
  label: string;
  icon: typeof LayoutDashboard;
}

const navItems: NavItem[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "projects", label: "Projects", icon: FolderKanban },
  { id: "tasks", label: "Tasks", icon: CheckSquare },
  { id: "team", label: "Team", icon: Users },
  { id: "time", label: "Time Tracking", icon: Clock },
  { id: "resources", label: "Resources", icon: Briefcase },
  { id: "analytics", label: "Analytics", icon: BarChart3 },
  { id: "settings", label: "Settings", icon: Settings },
];

interface SidebarProps {
  user?: { name?: string | null; email?: string | null; role?: string } | null;
}

export function Sidebar({ user }: SidebarProps) {
  const { sidebarOpen, toggleSidebar, activeView, setActiveView } = useStore();
  const isAdmin = user?.role === "admin";

  return (
    <aside
      className="flex flex-col border-r transition-all duration-300 flex-shrink-0"
      style={{
        width: sidebarOpen ? "256px" : "64px",
        background: "var(--surface)",
        borderColor: "var(--border)",
      }}
    >
      {/* Logo */}
      <div
        className="flex items-center justify-between px-3 py-4 border-b"
        style={{ borderColor: "var(--border)" }}
      >
        {sidebarOpen && (
          <div className="flex items-center gap-2.5 ml-1">
            <div
              className="w-7 h-7 rounded-md flex items-center justify-center flex-shrink-0"
              style={{
                background: "var(--accent)",
              }}
            >
              <Sparkles className="w-3.5 h-3.5" style={{ color: "#111" }} />
            </div>
            <div>
              <span className="font-display font-bold text-sm tracking-tight" style={{ color: "var(--text)" }}>
                ConIsland
              </span>
              {isAdmin && (
                <div className="flex items-center gap-1">
                  <Shield className="w-2.5 h-2.5" style={{ color: "var(--accent)" }} />
                  <span className="text-xs font-medium" style={{ color: "var(--accent)" }}>
                    Admin
                  </span>
                </div>
              )}
            </div>
          </div>
        )}
        {!sidebarOpen && (
          <div
            className="w-7 h-7 rounded-md flex items-center justify-center mx-auto"
            style={{ background: "var(--accent)" }}
          >
            <Sparkles className="w-3.5 h-3.5" style={{ color: "#111" }} />
          </div>
        )}
        {sidebarOpen && (
          <button
            onClick={toggleSidebar}
            className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
            style={{ background: "var(--surface-3)" }}
          >
            <ChevronLeft className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
          </button>
        )}
      </div>

      {/* Expand button when collapsed */}
      {!sidebarOpen && (
        <button
          onClick={toggleSidebar}
          className="flex items-center justify-center py-2 mt-1 mx-2 rounded-lg"
          style={{ background: "var(--surface-2)" }}
        >
          <ChevronRight className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
        </button>
      )}

      {/* Search */}
      {sidebarOpen && (
        <div className="px-3 py-3">
          <div className="relative">
            <Search
              className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5"
              style={{ color: "var(--text-muted)" }}
            />
            <input
              type="text"
              placeholder="Search..."
              className="w-full pl-9 pr-3 py-2 rounded-lg text-xs outline-none"
              style={{
                background: "var(--surface-3)",
                color: "var(--text)",
                border: "1px solid var(--border)",
              }}
            />
          </div>
        </div>
      )}

      {/* Quick Action */}
      {sidebarOpen && isAdmin && (
        <div className="px-3 pb-3">
          <button
            onClick={() => setActiveView("tasks")}
            className="w-full flex items-center justify-center gap-2 px-4 py-2 rounded-lg text-xs font-semibold transition-all"
            style={{ background: "var(--accent)", color: "#111" }}
          >
            <Plus className="w-3.5 h-3.5" />
            New Task
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 px-2 py-2 space-y-0.5 overflow-y-auto">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeView === item.id;

          return (
            <button
              key={item.id}
              onClick={() => setActiveView(item.id)}
              className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all"
              style={{
                background: isActive ? "var(--surface-3)" : "transparent",
                color: isActive ? "var(--accent)" : "var(--text-muted)",
              }}
              title={!sidebarOpen ? item.label : undefined}
            >
              <Icon className="w-4.5 h-4.5 flex-shrink-0" />
              {sidebarOpen && (
                <span className="text-sm font-medium truncate flex-1 text-left">{item.label}</span>
              )}
              {isActive && sidebarOpen && (
                <span
                  className="w-1.5 h-1.5 rounded-full flex-shrink-0"
                  style={{ background: "var(--accent)" }}
                />
              )}
            </button>
          );
        })}
      </nav>

      {/* Bottom User */}
      <div
        className="px-3 py-3 border-t"
        style={{ borderColor: "var(--border)" }}
      >
        {sidebarOpen ? (
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold flex-shrink-0"
              style={{
                background: "linear-gradient(135deg, #E8A838, #C48A20)",
                color: "#111",
              }}
            >
              {user?.name?.charAt(0) ?? "U"}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-semibold truncate" style={{ color: "var(--text)" }}>
                {user?.name ?? "User"}
              </p>
              <p className="text-xs truncate" style={{ color: "var(--text-muted)" }}>
                {user?.email ?? ""}
              </p>
            </div>
            <button
              onClick={() => signOut({ callbackUrl: "/auth/signin" })}
              className="w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0"
              style={{ background: "var(--surface-3)" }}
              title="Sign out"
            >
              <LogOut className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
            </button>
          </div>
        ) : (
          <button
            onClick={() => signOut({ callbackUrl: "/auth/signin" })}
            className="w-full flex items-center justify-center py-1"
            title="Sign out"
          >
            <LogOut className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
          </button>
        )}
      </div>
    </aside>
  );
}
