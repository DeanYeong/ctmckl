import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

interface IncomingAssignment {
  role_id: string;
  member_id: string | null;
  external_member_id?: string | null;
  speech_title?: string | null;
  project_name?: string | null;
}

/**
 * Replaces all role assignments for a meeting with the provided list.
 * Used when the VPE confirms/saves the agenda after reviewing suggestions.
 */
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const body = await req.json();
  const assignments: IncomingAssignment[] = body.assignments || [];
  const supabase = getSupabaseServerClient();

  const { error: deleteError } = await supabase
    .from("role_assignments")
    .delete()
    .eq("meeting_id", id);
  if (deleteError)
    return NextResponse.json({ error: deleteError.message }, { status: 500 });

  const rows = assignments
    .filter((a) => a.member_id || a.external_member_id) // skip unfilled roles
    .map((a) => ({
      meeting_id: id,
      role_id: a.role_id,
      member_id: a.member_id || null,
      external_member_id: a.external_member_id || null,
      speech_title: a.speech_title || null,
      project_name: a.project_name || null,
      is_confirmed: true,
    }));

  if (rows.length === 0) {
    return NextResponse.json({ assignments: [] }, { status: 201 });
  }

  const { data, error } = await supabase.from("role_assignments").insert(rows).select();
  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ assignments: data }, { status: 201 });
}
