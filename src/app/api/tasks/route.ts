import { NextRequest, NextResponse } from "next/server";
import { createServerClient, isSupabaseConfigured } from "@/lib/supabase";
import { seedTasks } from "@/lib/seed-data";

let localTasks = [...seedTasks];

export async function GET(req: NextRequest) {
  const projectId = req.nextUrl.searchParams.get("project_id");

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    let query = supabase.from("tasks").select("*").order("created_at", { ascending: false });
    if (projectId) query = query.eq("project_id", projectId);
    const { data, error } = await query;
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  const tasks = projectId ? localTasks.filter((t) => t.project_id === projectId) : localTasks;
  return NextResponse.json(tasks);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newTask = {
    id: `task-${Date.now()}`,
    ...body,
    actual_hours: 0,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("tasks").insert(newTask).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  }

  localTasks = [newTask, ...localTasks];
  return NextResponse.json(newTask, { status: 201 });
}
