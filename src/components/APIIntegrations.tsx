"use client";

import { useState } from "react";
import {
  Webhook,
  Plus,
  Link,
  Copy,
  Check,
  Trash2,
  RefreshCw,
  AlertTriangle,
  CheckCircle2,
  Clock,
  Zap,
} from "lucide-react";

interface WebhookConfig {
  id: string;
  name: string;
  url: string;
  events: string[];
  status: "active" | "inactive" | "error";
  lastTriggered?: string;
  responseCode?: number;
}

const mockWebhooks: WebhookConfig[] = [
  { id: "1", name: "Slack Notifications", url: "https://hooks.slack.com/services/xxx", events: ["task.created", "task.completed"], status: "active", lastTriggered: "2 min ago", responseCode: 200 },
  { id: "2", name: "GitHub Webhook", url: "https://api.github.com/webhooks/xxx", events: ["push", "pull_request"], status: "active", lastTriggered: "1 hour ago", responseCode: 200 },
  { id: "3", name: "Jira Integration", url: "https://conisland.atlassian.net/rest/api/xxx", events: ["issue.created"], status: "error", responseCode: 401 },
  { id: "4", name: "Email Notifications", url: "https://api.sendgrid.com/v3/xxx", events: ["task.overdue", "milestone.reached"], status: "active", lastTriggered: "5 min ago", responseCode: 200 },
];

interface APIKey {
  id: string;
  name: string;
  key: string;
  created: string;
  lastUsed: string;
  permissions: string[];
}

const mockAPIKeys: APIKey[] = [
  { id: "1", name: "Production API", key: "ck_live_xxxx...xxxx", created: "2026-04-01", lastUsed: "1 hour ago", permissions: ["read", "write", "delete"] },
  { id: "2", name: "Development API", key: "ck_test_xxxx...xxxx", created: "2026-04-10", lastUsed: "Never", permissions: ["read"] },
  { id: "3", name: "CI/CD Pipeline", key: "ck_live_xxxx...xxxx", created: "2026-04-15", lastUsed: "Yesterday", permissions: ["read", "write"] },
];

const availableEvents = [
  { id: "task.created", label: "Task Created", description: "When a new task is created" },
  { id: "task.updated", label: "Task Updated", description: "When a task is updated" },
  { id: "task.completed", label: "Task Completed", description: "When a task is marked complete" },
  { id: "milestone.reached", label: "Milestone Reached", description: "When a milestone is achieved" },
  { id: "task.overdue", label: "Task Overdue", description: "When a task passes its due date" },
  { id: "comment.added", label: "Comment Added", description: "When a comment is added" },
];

export function APIIntegrations() {
  const [activeTab, setActiveTab] = useState<"webhooks" | "api-keys" | "plugins">("webhooks");
  const [showNewWebhook, setShowNewWebhook] = useState(false);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(text);
    setTimeout(() => setCopiedKey(null), 2000);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Webhook className="w-5 h-5" style={{ color: "var(--accent)" }} />
          <h2 className="font-display text-xl font-bold" style={{ color: "var(--text)" }}>Integrations</h2>
        </div>
        <button
          onClick={() => setShowNewWebhook(true)}
          className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
          style={{ background: "var(--accent)", color: "#111" }}
        >
          <Plus className="w-3.5 h-3.5" />
          Add Webhook
        </button>
      </div>

      {/* Tabs */}
      <div className="flex gap-2 border-b" style={{ borderColor: "var(--border)" }}>
        {(["webhooks", "api-keys", "plugins"] as const).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className="px-4 py-2 text-sm font-medium transition-colors border-b-2"
            style={{
              color: activeTab === tab ? "var(--accent)" : "var(--text-muted)",
              borderColor: activeTab === tab ? "var(--accent)" : "transparent",
            }}
          >
            {tab === "webhooks" ? "Webhooks" : tab === "api-keys" ? "API Keys" : "Plugins"}
          </button>
        ))}
      </div>

      {/* Webhooks Tab */}
      {activeTab === "webhooks" && (
        <div className="space-y-4">
          {mockWebhooks.map((webhook) => (
            <div
              key={webhook.id}
              className="rounded-xl p-5"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <div className="flex items-center gap-2 mb-1">
                    <h3 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
                      {webhook.name}
                    </h3>
                    <span
                      className="px-2 py-0.5 rounded-full text-xs font-medium"
                      style={{
                        background:
                          webhook.status === "active" ? "rgba(52,211,153,0.12)" :
                          webhook.status === "error" ? "rgba(239,68,68,0.12)" : "rgba(107,114,128,0.12)",
                        color:
                          webhook.status === "active" ? "#34D399" :
                          webhook.status === "error" ? "#EF4444" : "#6B7280",
                      }}
                    >
                      {webhook.status === "active" ? "Active" : webhook.status === "error" ? "Error" : "Inactive"}
                    </span>
                  </div>
                  <p className="text-xs font-mono truncate max-w-md" style={{ color: "var(--text-muted)" }}>
                    {webhook.url}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-3)]">
                    <RefreshCw className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                  </button>
                  <button className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-3)]">
                    <Trash2 className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                  </button>
                </div>
              </div>

              <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                <div className="flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5" />
                  <span>Events: {webhook.events.join(", ")}</span>
                </div>
                {webhook.lastTriggered && (
                  <div className="flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5" />
                    <span>Last triggered: {webhook.lastTriggered}</span>
                  </div>
                )}
                {webhook.responseCode && (
                  <div className="flex items-center gap-1.5">
                    {webhook.responseCode === 200 ? (
                      <CheckCircle2 className="w-3.5 h-3.5" style={{ color: "#34D399" }} />
                    ) : (
                      <AlertTriangle className="w-3.5 h-3.5" style={{ color: "#EF4444" }} />
                    )}
                    <span>Response: {webhook.responseCode}</span>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}

      {/* API Keys Tab */}
      {activeTab === "api-keys" && (
        <div className="space-y-4">
          <div className="flex justify-end">
            <button
              className="flex items-center gap-2 px-3 py-1.5 rounded-lg text-xs font-semibold transition-all"
              style={{ background: "var(--accent)", color: "#111" }}
            >
              <Plus className="w-3.5 h-3.5" />
              Generate API Key
            </button>
          </div>
          {mockAPIKeys.map((apiKey) => (
            <div
              key={apiKey.id}
              className="rounded-xl p-5"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <h3 className="font-display text-sm font-semibold mb-1" style={{ color: "var(--text)" }}>
                    {apiKey.name}
                  </h3>
                  <div className="flex items-center gap-2">
                    <code
                      className="text-xs font-mono px-2 py-1 rounded"
                      style={{ background: "var(--surface-3)", color: "var(--text-muted)" }}
                    >
                      {copiedKey === apiKey.key ? "Copied!" : apiKey.key}
                    </code>
                    <button
                      onClick={() => copyToClipboard(apiKey.key)}
                      className="w-6 h-6 rounded flex items-center justify-center hover:bg-[var(--surface-3)]"
                    >
                      {copiedKey === apiKey.key ? (
                        <Check className="w-3.5 h-3.5" style={{ color: "#34D399" }} />
                      ) : (
                        <Copy className="w-3.5 h-3.5" style={{ color: "var(--text-muted)" }} />
                      )}
                    </button>
                  </div>
                </div>
                <button className="w-8 h-8 rounded-lg flex items-center justify-center hover:bg-[var(--surface-3)]">
                  <Trash2 className="w-4 h-4" style={{ color: "var(--text-muted)" }} />
                </button>
              </div>

              <div className="flex items-center gap-4 text-xs" style={{ color: "var(--text-muted)" }}>
                <span>Created: {apiKey.created}</span>
                <span>Last used: {apiKey.lastUsed}</span>
                <div className="flex items-center gap-1">
                  {apiKey.permissions.map((perm) => (
                    <span
                      key={perm}
                      className="px-2 py-0.5 rounded text-xs uppercase"
                      style={{ background: "var(--surface-3)" }}
                    >
                      {perm}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Plugins Tab */}
      {activeTab === "plugins" && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {[
            { name: "Slack", desc: "Team communication", icon: "💬", installed: true },
            { name: "GitHub", desc: "Code repository", icon: "🐙", installed: true },
            { name: "Jira", desc: "Issue tracking", icon: "📋", installed: false },
            { name: "Figma", desc: "Design files", icon: "🎨", installed: false },
            { name: "VS Code", desc: "Development", icon: "💻", installed: false },
            { name: "Notion", desc: "Documentation", icon: "📝", installed: false },
          ].map((plugin, i) => (
            <div
              key={i}
              className="rounded-xl p-4"
              style={{ background: "var(--surface)", border: "1px solid var(--border)" }}
            >
              <div className="flex items-center gap-3 mb-2">
                <span className="text-2xl">{plugin.icon}</span>
                <div>
                  <h3 className="font-display text-sm font-semibold" style={{ color: "var(--text)" }}>
                    {plugin.name}
                  </h3>
                  <p className="text-xs" style={{ color: "var(--text-muted)" }}>{plugin.desc}</p>
                </div>
              </div>
              <button
                className="w-full py-2 rounded-lg text-xs font-medium transition-all"
                style={{
                  background: plugin.installed ? "var(--surface-3)" : "var(--accent)",
                  color: plugin.installed ? "var(--text-muted)" : "#111",
                  border: plugin.installed ? "1px solid var(--border)" : "none",
                }}
              >
                {plugin.installed ? "Installed" : "Install"}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}