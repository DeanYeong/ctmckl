import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("external_members")
    .select("*")
    .order("name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ external_members: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("external_members")
    .insert({
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      club_name: body.club_name || null,
      pathways_path: body.pathways_path || null,
      pathways_level: body.pathways_level || null,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ external_member: data }, { status: 201 });
}
