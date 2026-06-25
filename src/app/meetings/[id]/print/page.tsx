import { notFound } from "next/navigation";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { Meeting } from "@/lib/types";
import PrintButton from "./PrintButton";

export const dynamic = "force-dynamic";

interface ShapedAssignment {
  id: string;
  role_id: string;
  member_id: string | null;
  external_member_id: string | null;
  speech_title: string | null;
  project_name: string | null;
  role_name?: string;
  member_name?: string;
  external_member_name?: string;
  sort_order: number;
}

export default async function PrintAgendaPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const supabase = getSupabaseServerClient();

  const { data: meeting } = await supabase
    .from("meetings")
    .select("*")
    .eq("id", id)
    .single();

  if (!meeting) notFound();

  const { data: assignments } = await supabase
    .from("role_assignments")
    .select("*, roles(name, sort_order), members(name), external_members(name)")
    .eq("meeting_id", id);

  const rows: ShapedAssignment[] = (assignments || [])
    .map((a) => ({
      id: a.id,
      role_id: a.role_id,
      member_id: a.member_id,
      external_member_id: a.external_member_id,
      speech_title: a.speech_title,
      project_name: a.project_name,
      role_name: a.roles?.name,
      member_name: a.members?.name,
      external_member_name: a.external_members?.name,
      sort_order: a.roles?.sort_order ?? 99,
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  const m = meeting as Meeting;

  return (
    <div className="max-w-2xl mx-auto py-10 px-6 print:py-0 print:px-0">
      <div className="flex items-center justify-between mb-6 print:hidden">
        <p className="text-sm text-slate-500">Printable agenda</p>
        <PrintButton />
      </div>

      <div className="border border-slate-200 rounded-xl p-8 print:border-0 print:rounded-none print:p-0">
        <h1 className="text-2xl font-bold text-slate-900 text-center">
          Club Meeting Agenda
        </h1>
        <p className="text-center text-slate-600 mt-1">
          {new Date(m.meeting_date + "T00:00:00").toLocaleDateString(undefined, {
            weekday: "long",
            month: "long",
            day: "numeric",
            year: "numeric",
          })}
        </p>
        {m.theme && (
          <p className="text-center text-slate-500 italic mt-1">Theme: {m.theme}</p>
        )}

        <table className="w-full mt-8 text-sm">
          <thead>
            <tr className="border-b border-slate-300 text-left">
              <th className="py-2 pr-2 font-semibold text-slate-700">Role</th>
              <th className="py-2 pr-2 font-semibold text-slate-700">Member</th>
              <th className="py-2 font-semibold text-slate-700">Title / Notes</th>
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td colSpan={3} className="py-4 text-slate-400">
                  No roles assigned yet.
                </td>
              </tr>
            ) : (
              rows.map((r) => (
                <tr key={r.id} className="border-b border-slate-100">
                  <td className="py-2 pr-2 font-medium text-slate-900">
                    {r.role_name}
                  </td>
                  <td className="py-2 pr-2 text-slate-700">
                    {r.member_name ||
                      (r.external_member_name
                        ? `${r.external_member_name} (guest)`
                        : "—")}
                  </td>
                  <td className="py-2 text-slate-600">{r.speech_title || ""}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>

        {m.notes && (
          <div className="mt-6 text-sm text-slate-600">
            <p className="font-medium text-slate-800">Notes</p>
            <p className="mt-1">{m.notes}</p>
          </div>
        )}
      </div>
    </div>
  );
}
