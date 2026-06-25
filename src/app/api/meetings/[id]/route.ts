import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();

  const { data: meeting, error: meetingError } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", id)
    .single();
  if (meetingError)
    return NextResponse.json({ error: meetingError.message }, { status: 500 });

  const { data: assignments, error: assignmentsError } = await supabase
    .from("role_assignments")
    .select("*, roles(name, sort_order), members(name), external_members(name)")
    .eq("meeting_id", id);
  if (assignmentsError)
    return NextResponse.json({ error: assignmentsError.message }, { status: 500 });

  const shaped = (assignments || [])
    .map((a) => ({
      id: a.id,
      meeting_id: a.meeting_id,
      role_id: a.role_id,
      member_id: a.member_id,
      external_member_id: a.external_member_id,
      speech_title: a.speech_title,
      project_name: a.project_name,
      is_confirmed: a.is_confirmed,
      is_completed: a.is_completed,
      created_at: a.created_at,
      role_name: a.roles?.name,
      member_name: a.members?.name,
      external_member_name: a.external_members?.name,
      sort_order: a.roles?.sort_order ?? 99,
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  return NextResponse.json({ meeting, assignments: shaped });
}

export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  const updates: Record<string, unknown> = {};
  for (const key of ["meeting_date", "theme", "status", "checklist", "notes"]) {
    if (key in body) updates[key] = body[key];
  }

  const { data, error } = await supabase
    .from("meetings")
    .update(updates)
    .eq("id", id)
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ meeting: data });
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();
  const { error } = await supabase.from("meetings").delete().eq("id", id);
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ ok: true });
}
