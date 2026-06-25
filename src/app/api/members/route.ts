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
      is_active: body.is_active ?? true,
      notes: body.notes || null,
    })
    .select()
    .single();

  if (error) return NextResponse.json({ error: error.message }, { status: 500 });
  return NextResponse.json({ member: data }, { status: 201 });
}
