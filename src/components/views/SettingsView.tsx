"use client";

import { useState } from "react";
import { Settings, User, Bell, Palette, Database, Shield, Check, Loader2 } from "lucide-react";
import { APIIntegrations } from "@/components/APIIntegrations";

interface SettingsViewProps {
  isAdmin: boolean;
  user: { name?: string | null; email?: string | null; role?: string } | null;
}

const tabs = [
  { id: "profile", label: "Profile", icon: User },
  { id: "notifications", label: "Notifications", icon: Bell },
  { id: "appearance", label: "Appearance", icon: Palette },
  { id: "integrations", label: "Integrations", icon: Database },
  ...([] as Array<{ id: string; label: string; icon: typeof User }>),
];

const adminTabs = [
  { id: "security", label: "Security", icon: Shield },
];

export function SettingsView({ isAdmin, user }: SettingsViewProps) {
  const [activeTab, setActiveTab] = useState("profile");
  const [saved, setSaved] = useState(false);
  const [notifs, setNotifs] = useState({
    taskCreated: true,
    taskCompleted: true,
    mentions: true,
    deadlines: true,
    weeklyReport: false,
  });

  const allTabs = isAdmin ? [...tabs, ...adminTabs] : tabs;

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="font-display text-2xl font-bold" style={{ color: "var(--text)" }}>
          Settings
        </h1>
        <p className="text-sm mt-1" style={{ color: "var(--text-muted)" }}>
          Manage your account and workspace preferences
        </p>
      </div>

      <div className="flex gap-6">
        {/* Sidebar Tabs */}
        <div className="w-48 flex-shrink-0">
          <nav className="space-y-1">
            {allTabs.map((tab) => {
              const Icon = tab.icon;
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className="w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm transition-all text-left"
                  style={{
                    background: activeTab === tab.id ? "var(--accent-glow)" : "transparent",
                    color: activeTab === tab.id ? "var(--accent)" : "var(--text-muted)",
                    borderLeft: activeTab === tab.id ? "2px solid var(--accent)" : "2px solid transparent",
                  }}
                >
                  <Icon className="w-4 h-4 flex-shrink-0" />
                  {tab.label}
                </button>
              );
            })}
          </nav>
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          {activeTab === "profile" && (
            <div
              className="rounded-xl p-6"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <h2 className="font-display text-base font-semibold mb-6" style={{ color: "var(--text)" }}>
                Profile Information
              </h2>

              {/* Avatar */}
              <div className="flex items-center gap-4 mb-6">
                <div
                  className="w-16 h-16 rounded-full flex items-center justify-center text-2xl font-bold"
                  style={{
                    background: "linear-gradient(135deg, #E8A838, #C48A20)",
                    color: "#111",
                  }}
                >
                  {user?.name?.charAt(0) ?? "U"}
                </div>
                <div>
                  <p className="font-medium" style={{ color: "var(--text)" }}>
                    {user?.name ?? "User"}
                  </p>
                  <p className="text-sm" style={{ color: "var(--text-muted)" }}>
                    {user?.email ?? ""}
                  </p>
                  <span
                    className="inline-block mt-1 px-2 py-0.5 rounded-full text-xs font-medium capitalize"
                    style={{
                      background: "rgba(232,168,56,0.12)",
                      color: "var(--accent)",
                    }}
                  >
                    {user?.role ?? "viewer"}
                  </span>
                </div>
              </div>

              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                      Display Name
                    </label>
                    <input
                      type="text"
                      defaultValue={user?.name ?? ""}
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
                      Email
                    </label>
                    <input
                      type="email"
                      defaultValue={user?.email ?? ""}
                      disabled
                      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none opacity-60"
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
                    Bio
                  </label>
                  <textarea
                    rows={3}
                    placeholder="Tell your team about yourself..."
                    className="w-full px-3 py-2.5 rounded-lg text-sm outline-none resize-none"
                    style={{
                      background: "var(--surface-3)",
                      border: "1px solid var(--border)",
                      color: "var(--text)",
                    }}
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                      Timezone
                    </label>
                    <select
                      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                      style={{
                        background: "var(--surface-3)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                      }}
                    >
                      <option>UTC+0 (London)</option>
                      <option>UTC-5 (New York)</option>
                      <option>UTC-8 (Los Angeles)</option>
                      <option>UTC+8 (Singapore)</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-medium mb-1.5" style={{ color: "var(--text-muted)" }}>
                      Language
                    </label>
                    <select
                      className="w-full px-3 py-2.5 rounded-lg text-sm outline-none"
                      style={{
                        background: "var(--surface-3)",
                        border: "1px solid var(--border)",
                        color: "var(--text)",
                      }}
                    >
                      <option>English</option>
                      <option>Spanish</option>
                      <option>French</option>
                    </select>
                  </div>
                </div>

                <button
                  onClick={handleSave}
                  className="flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold transition-all"
                  style={{ background: saved ? "#34D399" : "var(--accent)", color: "#111" }}
                >
                  {saved ? <Check className="w-4 h-4" /> : null}
                  {saved ? "Saved!" : "Save Changes"}
                </button>
              </div>
            </div>
          )}

          {activeTab === "notifications" && (
            <div
              className="rounded-xl p-6"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <h2 className="font-display text-base font-semibold mb-6" style={{ color: "var(--text)" }}>
                Notification Preferences
              </h2>
              <div className="space-y-4">
                {[
                  { key: "taskCreated" as const, label: "Task Created", desc: "When a new task is assigned to you" },
                  { key: "taskCompleted" as const, label: "Task Completed", desc: "When your tasks are completed" },
                  { key: "mentions" as const, label: "Mentions", desc: "When someone mentions you in a comment" },
                  { key: "deadlines" as const, label: "Deadline Reminders", desc: "24h before task due dates" },
                  { key: "weeklyReport" as const, label: "Weekly Report", desc: "Weekly summary of team activity" },
                ].map((item) => (
                  <div key={item.key} className="flex items-center justify-between py-3" style={{ borderBottom: "1px solid var(--border)" }}>
                    <div>
                      <p className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        {item.label}
                      </p>
                      <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                        {item.desc}
                      </p>
                    </div>
                    <button
                      onClick={() => setNotifs({ ...notifs, [item.key]: !notifs[item.key] })}
                      className="w-11 h-6 rounded-full transition-colors relative flex-shrink-0"
                      style={{ background: notifs[item.key] ? "var(--accent)" : "var(--surface-4)" }}
                    >
                      <span
                        className="absolute top-1 w-4 h-4 rounded-full transition-all"
                        style={{
                          background: "#fff",
                          left: notifs[item.key] ? "calc(100% - 20px)" : "4px",
                        }}
                      />
                    </button>
                  </div>
                ))}
              </div>
              <button
                onClick={handleSave}
                className="mt-4 flex items-center gap-2 px-4 py-2 rounded-lg text-sm font-semibold"
                style={{ background: saved ? "#34D399" : "var(--accent)", color: "#111" }}
              >
                {saved ? <Check className="w-4 h-4" /> : null}
                {saved ? "Saved!" : "Save Preferences"}
              </button>
            </div>
          )}

          {activeTab === "appearance" && (
            <div
              className="rounded-xl p-6"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <h2 className="font-display text-base font-semibold mb-6" style={{ color: "var(--text)" }}>
                Appearance
              </h2>
              <div className="space-y-6">
                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: "var(--text)" }}>
                    Theme
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: "dark", label: "Dark", preview: "#111114" },
                      { id: "darker", label: "OLED", preview: "#000000" },
                      { id: "dim", label: "Dim", preview: "#1e2030" },
                    ].map((theme) => (
                      <button
                        key={theme.id}
                        className="p-4 rounded-xl text-left transition-all"
                        style={{
                          background: theme.preview,
                          border: theme.id === "dark" ? "2px solid var(--accent)" : "2px solid var(--border)",
                        }}
                      >
                        <span className="text-xs font-medium" style={{ color: "#f0f0f0" }}>
                          {theme.label}
                        </span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: "var(--text)" }}>
                    Accent Color
                  </label>
                  <div className="flex gap-3">
                    {["#E8A838", "#818CF8", "#34D399", "#F472B6", "#60A5FA", "#FB923C"].map((color) => (
                      <button
                        key={color}
                        className="w-10 h-10 rounded-full transition-all"
                        style={{
                          background: color,
                          outline: color === "#E8A838" ? `3px solid ${color}` : "none",
                          outlineOffset: "2px",
                        }}
                      />
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-3" style={{ color: "var(--text)" }}>
                    Sidebar
                  </label>
                  <div className="flex items-center gap-3">
                    <span className="text-sm" style={{ color: "var(--text-muted)" }}>
                      Default collapsed
                    </span>
                    <button
                      className="w-11 h-6 rounded-full relative"
                      style={{ background: "var(--surface-4)" }}
                    >
                      <span
                        className="absolute top-1 left-1 w-4 h-4 rounded-full"
                        style={{ background: "#fff" }}
                      />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activeTab === "integrations" && (
            <div
              className="rounded-xl p-6"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <APIIntegrations />
            </div>
          )}

          {activeTab === "security" && isAdmin && (
            <div
              className="rounded-xl p-6"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <h2 className="font-display text-base font-semibold mb-6" style={{ color: "var(--text)" }}>
                Security & Access
              </h2>
              <div className="space-y-4">
                <div
                  className="p-4 rounded-xl"
                  style={{
                    background: "rgba(232,168,56,0.06)",
                    border: "1px solid rgba(232,168,56,0.2)",
                  }}
                >
                  <p className="text-sm font-semibold mb-1" style={{ color: "var(--accent)" }}>
                    Admin Access
                  </p>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>
                    You have full admin access. You can manage users, edit all data, and configure integrations.
                  </p>
                </div>
                <div>
                  <h3 className="text-sm font-medium mb-3" style={{ color: "var(--text)" }}>
                    Role Permissions
                  </h3>
                  {[
                    { role: "Admin", perms: ["View", "Create", "Edit", "Delete", "Manage Users"] },
                    { role: "Manager", perms: ["View", "Create", "Edit"] },
                    { role: "Member", perms: ["View", "Create"] },
                    { role: "Viewer", perms: ["View"] },
                  ].map((r) => (
                    <div
                      key={r.role}
                      className="flex items-center justify-between py-3"
                      style={{ borderBottom: "1px solid var(--border)" }}
                    >
                      <span className="text-sm font-medium" style={{ color: "var(--text)" }}>
                        {r.role}
                      </span>
                      <div className="flex gap-1">
                        {r.perms.map((perm) => (
                          <span
                            key={perm}
                            className="px-2 py-0.5 rounded text-xs"
                            style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                          >
                            {perm}
                          </span>
                        ))}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
