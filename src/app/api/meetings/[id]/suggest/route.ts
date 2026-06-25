import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";
import { suggestAssignments } from "@/lib/rotation";

export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();

  const unavailable = req.nextUrl.searchParams.get("unavailable");
  const unavailableMemberIds = unavailable ? unavailable.split(",") : [];

  const [{ data: members, error: membersError }, { data: roles, error: rolesError }] =
    await Promise.all([
      supabase.from("members").select("id, name, is_active"),
      supabase.from("roles").select("id, name").order("sort_order"),
    ]);

  if (membersError)
    return NextResponse.json({ error: membersError.message }, { status: 500 });
  if (rolesError)
    return NextResponse.json({ error: rolesError.message }, { status: 500 });

  // History: all past assignments joined to their meeting date, excluding
  // this meeting itself (in case it already has assignments).
  const { data: history, error: historyError } = await supabase
    .from("role_assignments")
    .select("member_id, role_id, meetings(meeting_date)")
    .neq("meeting_id", id);

  if (historyError)
    return NextResponse.json({ error: historyError.message }, { status: 500 });

  const historyRows = (history || [])
    .filter((h) => h.meetings)
    .map((h) => ({
      member_id: h.member_id,
      role_id: h.role_id,
      meeting_date: (h.meetings as unknown as { meeting_date: string }).meeting_date,
    }));

  const suggestions = suggestAssignments({
    members: members || [],
    roles: roles || [],
    history: historyRows,
    unavailableMemberIds,
  });

  return NextResponse.json({ suggestions });
}
