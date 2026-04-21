import { NextRequest, NextResponse } from "next/server";
import { createServerClient, isSupabaseConfigured } from "@/lib/supabase";
import { seedTeamMembers } from "@/lib/seed-data";

let localTeam = [...seedTeamMembers];

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("team_members").select("*").order("joined_at");
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }
  return NextResponse.json(localTeam);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newMember = {
    id: `user-${Date.now()}`,
    ...body,
    capacity: body.capacity ?? 40,
    allocated: 0,
    joined_at: new Date().toISOString().split("T")[0],
  };

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("team_members").insert(newMember).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  }

  localTeam = [...localTeam, newMember];
  return NextResponse.json(newMember, { status: 201 });
}

export async function PUT(req: NextRequest) {
  const body = await req.json();
  const { id, ...updates } = body;

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("team_members").update(updates).eq("id", id).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }

  localTeam = localTeam.map((m) => (m.id === id ? { ...m, ...updates } : m));
  return NextResponse.json(localTeam.find((m) => m.id === id));
}
