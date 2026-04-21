"use client";

import { useEffect } from "react";
import { useStore } from "@/lib/store";
import { AppLayout } from "@/components/AppLayout";
import { DashboardView } from "@/components/views/DashboardView";
import { ProjectsView } from "@/components/views/ProjectsView";
import { TasksView } from "@/components/views/TasksView";
import { TeamView } from "@/components/views/TeamView";
import { TimeTracking } from "@/components/TimeTracking";
import { ResourceManagement } from "@/components/ResourceManagement";
import { AnalyticsView } from "@/components/views/AnalyticsView";
import { SettingsView } from "@/components/views/SettingsView";

interface AppShellProps {
  user: { name?: string | null; email?: string | null; role: string };
}

export function AppShell({ user }: AppShellProps) {
  const { activeView, setUser } = useStore();
  const isAdmin = user.role === "admin";

  useEffect(() => {
    setUser({
      id: "current",
      name: user.name ?? "User",
      email: user.email ?? "",
      role: user.role as "admin" | "manager" | "member" | "viewer",
    });
  }, [user, setUser]);

  const renderView = () => {
    switch (activeView) {
      case "dashboard":
        return <DashboardView />;
      case "projects":
        return <ProjectsView isAdmin={isAdmin} />;
      case "tasks":
        return <TasksView isAdmin={isAdmin} />;
      case "team":
        return <TeamView isAdmin={isAdmin} />;
      case "time":
        return <TimeTracking />;
      case "resources":
        return <ResourceManagement />;
      case "analytics":
        return <AnalyticsView />;
      case "settings":
        return <SettingsView isAdmin={isAdmin} user={user} />;
      default:
        return <DashboardView />;
    }
  };

  return (
    <AppLayout user={user}>
      {renderView()}
    </AppLayout>
  );
}
