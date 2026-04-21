import { NextRequest, NextResponse } from "next/server";
import { createServerClient, isSupabaseConfigured } from "@/lib/supabase";
import { seedTimeEntries } from "@/lib/seed-data";

let localEntries = [...seedTimeEntries];

export async function GET() {
  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase
      .from("time_entries")
      .select("*")
      .order("date", { ascending: false });
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data);
  }
  return NextResponse.json(localEntries);
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const newEntry = {
    id: `time-${Date.now()}`,
    ...body,
    billable: body.billable ?? true,
    date: body.date ?? new Date().toISOString().split("T")[0],
  };

  if (isSupabaseConfigured()) {
    const supabase = createServerClient();
    const { data, error } = await supabase.from("time_entries").insert(newEntry).select().single();
    if (error) return NextResponse.json({ error: error.message }, { status: 500 });
    return NextResponse.json(data, { status: 201 });
  }

  localEntries = [newEntry, ...localEntries];
  return NextResponse.json(newEntry, { status: 201 });
}
