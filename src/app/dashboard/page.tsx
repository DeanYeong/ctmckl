import Link from "next/link";
import { getSupabaseServerClient } from "@/lib/supabase";
import type { Meeting, Member } from "@/lib/types";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const supabase = getSupabaseServerClient();

  const today = new Date().toISOString().slice(0, 10);

  const [{ data: upcoming }, { data: members }, { data: recentMeetings }] =
    await Promise.all([
      supabase
        .from("meetings")
        .select("*")
        .gte("meeting_date", today)
        .neq("status", "cancelled")
        .order("meeting_date", { ascending: true })
        .limit(1),
      supabase.from("members").select("*").eq("is_active", true),
      supabase
        .from("meetings")
        .select("*")
        .order("meeting_date", { ascending: false })
        .limit(5),
    ]);

  const nextMeeting = (upcoming as Meeting[] | null)?.[0];
  const activeMembers = (members as Member[] | null) || [];
  const meetings = (recentMeetings as Meeting[] | null) || [];

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold text-slate-900">Dashboard</h1>
        <p className="text-slate-500 text-sm mt-1">
          A quick look at what's next and how the club is doing.
        </p>
      </div>

      <div className="grid sm:grid-cols-3 gap-4">
        <StatCard label="Active members" value={activeMembers.length.toString()} />
        <StatCard
          label="Next meeting"
          value={
            nextMeeting
              ? new Date(nextMeeting.meeting_date + "T00:00:00").toLocaleDateString(
                  undefined,
                  { month: "short", day: "numeric" }
                )
              : "None scheduled"
          }
        />
        <StatCard label="Meetings logged" value={meetings.length.toString()} />
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="font-medium text-slate-900">Next meeting</h2>
          <Link
            href="/meetings"
            className="text-sm text-slate-500 hover:text-slate-700"
          >
            View all meetings →
          </Link>
        </div>
        {nextMeeting ? (
          <div className="flex items-center justify-between">
            <div>
              <p className="font-medium text-slate-900">
                {new Date(nextMeeting.meeting_date + "T00:00:00").toLocaleDateString(
                  undefined,
                  { weekday: "long", month: "long", day: "numeric" }
                )}
              </p>
              {nextMeeting.theme && (
                <p className="text-sm text-slate-500">Theme: {nextMeeting.theme}</p>
              )}
            </div>
            <Link
              href={`/meetings/${nextMeeting.id}`}
              className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
            >
              Build agenda
            </Link>
          </div>
        ) : (
          <div className="flex items-center justify-between">
            <p className="text-sm text-slate-500">No upcoming meeting scheduled yet.</p>
            <Link
              href="/meetings"
              className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
            >
              Schedule one
            </Link>
          </div>
        )}
      </section>

      <section className="grid sm:grid-cols-2 gap-4">
        <Link
          href="/members"
          className="bg-white rounded-xl border border-slate-200 p-6 hover:border-slate-300"
        >
          <h3 className="font-medium text-slate-900">Manage roster</h3>
          <p className="text-sm text-slate-500 mt-1">
            Add members, update Pathways progress, mark who's active.
          </p>
        </Link>
        <Link
          href="/meetings"
          className="bg-white rounded-xl border border-slate-200 p-6 hover:border-slate-300"
        >
          <h3 className="font-medium text-slate-900">Meeting history</h3>
          <p className="text-sm text-slate-500 mt-1">
            See past meetings and who filled each role.
          </p>
        </Link>
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5">
      <p className="text-sm text-slate-500">{label}</p>
      <p className="text-2xl font-semibold text-slate-900 mt-1">{value}</p>
    </div>
  );
}
