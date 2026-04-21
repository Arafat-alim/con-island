import { NextRequest, NextResponse } from "next/server";
import { createServerClient, isSupabaseConfigured } from "@/lib/supabase";
import { seedProjects } from "@/lib/seed-data";

// In-memory store for demo when Supabase not configured
let localProjects = [...seedProjects];

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("projects")
      .select("*")
      .order("created_at", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }
  return NextResponse.json(localProjects);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newProject = {
    id: `proj-${Date.now()}`,
    ...body,
    progress: body.progress ?? 0,
    created_at: new Date().toISOString(),
  };

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("projects").insert(newProject).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  }

  localProjects = [newProject, ...localProjects];
  return NextResponse.json(newProject, { status: 201 });
}
