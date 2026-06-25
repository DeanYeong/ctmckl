import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("meetings")
    .select("*")
    .order("meeting_date", { ascending: false });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ meetings: data });
}

const DEFAULT_CHECKLIST = [
  { label: "Room booked / confirmed", done: false },
  { label: "AV / Zoom link ready", done: false },
  { label: "All roles confirmed with members", done: false },
  { label: "Agenda printed / shared", done: false },
  { label: "Ballots & timing cards ready", done: false },
];

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("meetings")
    .insert({
      meeting_date: body.meeting_date,
      theme: body.theme || null,
      status: "planned",
      checklist: DEFAULT_CHECKLIST,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ meeting: data }, { status: 201 });
}
