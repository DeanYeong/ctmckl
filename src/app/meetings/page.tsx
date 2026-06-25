"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import type { Meeting } from "@/lib/types";

export default function MeetingsPage() {
  const router = useRouter();
  const [meetings, setMeetings] = useState<Meeting[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [date, setDate] = useState("");
  const [theme, setTheme] = useState("");
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/meetings");
    const data = await res.json();
    setMeetings(data.meetings || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  async function createMeeting(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!date) {
      setError("Pick a date.");
      return;
    }
    const res = await fetch("/api/meetings", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ meeting_date: date, theme: theme || null }),
    });
    if (!res.ok) {
      setError("Could not create meeting.");
      return;
    }
    const data = await res.json();
    router.push(`/meetings/${data.meeting.id}`);
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Meetings</h1>
          <p className="text-slate-500 text-sm mt-1">
            Schedule meetings and build agendas.
          </p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
        >
          New meeting
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={createMeeting}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <label className="block">
              <span className="block text-xs text-slate-500 mb-1">Date *</span>
              <input
                type="date"
                className="input"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </label>
            <label className="block">
              <span className="block text-xs text-slate-500 mb-1">Theme (optional)</span>
              <input
                className="input"
                value={theme}
                onChange={(e) => setTheme(e.target.value)}
                placeholder="e.g. Leadership in Action"
              />
            </label>
          </div>
          <button
            type="submit"
            className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
          >
            Create & build agenda
          </button>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading…</p>
        ) : meetings.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No meetings yet. Schedule your first one above.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Date</th>
                <th className="px-4 py-2 font-medium">Theme</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {meetings.map((m) => (
                <tr key={m.id} className="border-t border-slate-100">
                  <td className="px-4 py-3 font-medium text-slate-900">
                    {new Date(m.meeting_date + "T00:00:00").toLocaleDateString(
                      undefined,
                      { weekday: "short", month: "short", day: "numeric", year: "numeric" }
                    )}
                  </td>
                  <td className="px-4 py-3 text-slate-600">{m.theme || "—"}</td>
                  <td className="px-4 py-3">
                    <StatusBadge status={m.status} />
                  </td>
                  <td className="px-4 py-3 text-right">
                    <Link
                      href={`/meetings/${m.id}`}
                      className="text-slate-500 hover:text-slate-900"
                    >
                      Open →
                    </Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

function StatusBadge({ status }: { status: string }) {
  const styles: Record<string, string> = {
    planned: "text-blue-700 bg-blue-50",
    completed: "text-green-700 bg-green-50",
    cancelled: "text-slate-500 bg-slate-100",
  };
  return (
    <span className={`px-2 py-0.5 rounded text-xs ${styles[status] || ""}`}>
      {status}
    </span>
  );
}
