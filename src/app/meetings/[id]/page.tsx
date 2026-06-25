"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import type {
  Meeting,
  Member,
  ExternalMember,
  Role,
  RoleAssignment,
  ChecklistItem,
} from "@/lib/types";

interface AssignmentRow {
  role_id: string;
  role_name: string;
  // "" = unassigned, "m:<id>" = club member, "x:<id>" = external member
  assignee: string;
  speech_title: string;
  project_name: string;
}

function assigneeValue(a?: RoleAssignment): string {
  if (a?.member_id) return `m:${a.member_id}`;
  if (a?.external_member_id) return `x:${a.external_member_id}`;
  return "";
}

export default function MeetingDetailPage() {
  const params = useParams<{ id: string }>();
  const router = useRouter();
  const meetingId = params.id;

  const [meeting, setMeeting] = useState<Meeting | null>(null);
  const [roles, setRoles] = useState<Role[]>([]);
  const [members, setMembers] = useState<Member[]>([]);
  const [externalMembers, setExternalMembers] = useState<ExternalMember[]>([]);
  const [rows, setRows] = useState<AssignmentRow[]>([]);
  const [unavailable, setUnavailable] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [notFound, setNotFound] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    const [meetingRes, rolesRes, membersRes, externalRes] = await Promise.all([
      fetch(`/api/meetings/${meetingId}`),
      fetch("/api/roles"),
      fetch("/api/members"),
      fetch("/api/external-members"),
    ]);

    if (!meetingRes.ok) {
      setNotFound(true);
      setLoading(false);
      return;
    }

    const meetingData = await meetingRes.json();
    const rolesData = await rolesRes.json();
    const membersData = await membersRes.json();
    const externalData = await externalRes.json();

    const roleList: Role[] = rolesData.roles || [];
    const assignments: RoleAssignment[] = meetingData.assignments || [];

    const builtRows: AssignmentRow[] = roleList.map((r) => {
      const existing = assignments.find((a) => a.role_id === r.id);
      return {
        role_id: r.id,
        role_name: r.name,
        assignee: assigneeValue(existing),
        speech_title: existing?.speech_title ?? "",
        project_name: existing?.project_name ?? "",
      };
    });

    setMeeting(meetingData.meeting);
    setRoles(roleList);
    setMembers(membersData.members || []);
    setExternalMembers(externalData.external_members || []);
    setRows(builtRows);
    setLoading(false);
  }, [meetingId]);

  useEffect(() => {
    load();
  }, [load]);

  function updateRow(roleId: string, patch: Partial<AssignmentRow>) {
    setRows((prev) =>
      prev.map((r) => (r.role_id === roleId ? { ...r, ...patch } : r))
    );
  }

  function toggleUnavailable(memberId: string) {
    setUnavailable((prev) => {
      const next = new Set(prev);
      if (next.has(memberId)) next.delete(memberId);
      else next.add(memberId);
      return next;
    });
  }

  async function autoSuggest() {
    const qs = unavailable.size
      ? `?unavailable=${Array.from(unavailable).join(",")}`
      : "";
    const res = await fetch(`/api/meetings/${meetingId}/suggest${qs}`);
    const data = await res.json();
    const suggestions = data.suggestions || [];
    setRows((prev) =>
      prev.map((r) => {
        if (r.assignee) return r; // don't overwrite a manual pick
        const s = suggestions.find((s: { role_id: string }) => s.role_id === r.role_id);
        return s && s.suggested_member_id
          ? { ...r, assignee: `m:${s.suggested_member_id}` }
          : r;
      })
    );
  }

  async function saveAgenda() {
    setSaving(true);
    setSaved(false);
    await fetch(`/api/meetings/${meetingId}/assignments`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        assignments: rows.map((r) => {
          const [kind, refId] = r.assignee ? r.assignee.split(":") : ["", ""];
          return {
            role_id: r.role_id,
            member_id: kind === "m" ? refId : null,
            external_member_id: kind === "x" ? refId : null,
            speech_title: r.speech_title || null,
            project_name: r.project_name || null,
          };
        }),
      }),
    });
    setSaving(false);
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  }

  async function updateStatus(status: string) {
    if (!meeting) return;
    setMeeting({ ...meeting, status: status as Meeting["status"] });
    await fetch(`/api/meetings/${meetingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });
  }

  async function toggleChecklistItem(index: number) {
    if (!meeting) return;
    const updated: ChecklistItem[] = meeting.checklist.map((item, i) =>
      i === index ? { ...item, done: !item.done } : item
    );
    setMeeting({ ...meeting, checklist: updated });
    await fetch(`/api/meetings/${meetingId}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ checklist: updated }),
    });
  }

  async function deleteMeeting() {
    if (!confirm("Delete this meeting and its agenda? This cannot be undone.")) return;
    await fetch(`/api/meetings/${meetingId}`, { method: "DELETE" });
    router.push("/meetings");
  }

  if (loading) return <p className="text-sm text-slate-500">Loading…</p>;
  if (notFound || !meeting)
    return <p className="text-sm text-slate-500">Meeting not found.</p>;

  const activeMembers = members.filter((m) => m.is_active);

  return (
    <div className="space-y-8">
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">
            {new Date(meeting.meeting_date + "T00:00:00").toLocaleDateString(
              undefined,
              { weekday: "long", month: "long", day: "numeric", year: "numeric" }
            )}
          </h1>
          {meeting.theme && (
            <p className="text-slate-500 text-sm mt-1">Theme: {meeting.theme}</p>
          )}
        </div>
        <div className="flex items-center gap-2">
          <select
            value={meeting.status}
            onChange={(e) => updateStatus(e.target.value)}
            className="input w-auto"
          >
            <option value="planned">Planned</option>
            <option value="completed">Completed</option>
            <option value="cancelled">Cancelled</option>
          </select>
          <Link
            href={`/meetings/${meetingId}/print`}
            target="_blank"
            className="rounded-lg border border-slate-200 text-sm px-4 py-2 hover:bg-slate-50"
          >
            Print agenda
          </Link>
        </div>
      </div>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-medium text-slate-900">Roles & agenda</h2>
          <div className="flex items-center gap-2">
            <button
              onClick={autoSuggest}
              className="rounded-lg border border-slate-200 text-sm px-4 py-2 hover:bg-slate-50"
            >
              Auto-suggest roles
            </button>
            <button
              onClick={saveAgenda}
              disabled={saving}
              className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700 disabled:opacity-50"
            >
              {saving ? "Saving…" : saved ? "Saved ✓" : "Save agenda"}
            </button>
          </div>
        </div>

        {activeMembers.length > 0 && (
          <details className="text-sm">
            <summary className="cursor-pointer text-slate-500">
              Mark members unavailable for this meeting (
              {unavailable.size > 0 ? `${unavailable.size} selected` : "none"})
            </summary>
            <div className="flex flex-wrap gap-3 mt-2">
              {activeMembers.map((m) => (
                <label key={m.id} className="flex items-center gap-1.5 text-slate-600">
                  <input
                    type="checkbox"
                    checked={unavailable.has(m.id)}
                    onChange={() => toggleUnavailable(m.id)}
                  />
                  {m.name}
                </label>
              ))}
            </div>
          </details>
        )}

        <div className="space-y-3">
          {rows.map((row) => (
            <div
              key={row.role_id}
              className="grid sm:grid-cols-[180px_1fr_1fr] gap-3 items-start border-t border-slate-100 pt-3 first:border-t-0 first:pt-0"
            >
              <div className="text-sm font-medium text-slate-900 pt-2">
                {row.role_name}
              </div>
              <select
                className="input"
                value={row.assignee}
                onChange={(e) =>
                  updateRow(row.role_id, { assignee: e.target.value })
                }
              >
                <option value="">— Unassigned —</option>
                <optgroup label="Club members">
                  {activeMembers.map((m) => (
                    <option
                      key={m.id}
                      value={`m:${m.id}`}
                      disabled={unavailable.has(m.id)}
                    >
                      {m.name}
                      {unavailable.has(m.id) ? " (unavailable)" : ""}
                    </option>
                  ))}
                </optgroup>
                {externalMembers.length > 0 && (
                  <optgroup label="External / guest role players">
                    {externalMembers.map((m) => (
                      <option key={m.id} value={`x:${m.id}`}>
                        {m.name}
                        {m.club_name ? ` (${m.club_name})` : ""}
                      </option>
                    ))}
                  </optgroup>
                )}
              </select>
              <input
                className="input"
                placeholder={
                  row.role_name.toLowerCase().includes("speaker") ||
                  row.role_name.toLowerCase().includes("evaluator")
                    ? "Speech / project title (optional)"
                    : "Notes (optional)"
                }
                value={row.speech_title}
                onChange={(e) =>
                  updateRow(row.role_id, { speech_title: e.target.value })
                }
              />
            </div>
          ))}
        </div>
      </section>

      <section className="bg-white rounded-xl border border-slate-200 p-6 space-y-3">
        <h2 className="font-medium text-slate-900">Meeting-day checklist</h2>
        <div className="space-y-2">
          {meeting.checklist.map((item, i) => (
            <label key={i} className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={item.done}
                onChange={() => toggleChecklistItem(i)}
              />
              <span className={item.done ? "line-through text-slate-400" : ""}>
                {item.label}
              </span>
            </label>
          ))}
        </div>
      </section>

      <button
        onClick={deleteMeeting}
        className="text-sm text-red-500 hover:text-red-700"
      >
        Delete this meeting
      </button>
    </div>
  );
}
