import { NextRequest, NextResponse } from "next/server";
import { getSupabaseServerClient } from "@/lib/supabase";

export async function GET() {
  const supabase = getSupabaseServerClient();
  const { data, error } = await supabase
    .from("members")
    .select("*")
    .order("name", { ascending: true });

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ members: data });
}

export async function POST(req: NextRequest) {
  const body = await req.json();
  const supabase = getSupabaseServerClient();

  const { data, error } = await supabase
    .from("members")
    .insert({
      name: body.name,
      email: body.email || null,
      phone: body.phone || null,
      pathways_path: body.pathways_path || null,
      pathways_level: body.pathways_level || null,
      current_project: body.current_project || null,
      pathways_path_2: body.pathways_path_2 || null,
      pathways_level_2: body.pathways_level_2 || null,
      join_date: body.join_date || null,
      is_inducted: body.is_inducted ?? false,
      mentor: body.mentor || null,
      is_active: body.is_active ?? true,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ member: data }, { status: 201 });
}
