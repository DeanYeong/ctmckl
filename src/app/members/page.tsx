"use client";

import { useEffect, useState } from "react";
import type { Member } from "@/lib/types";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  pathways_path: "",
  pathways_level: "",
  current_project: "",
  pathways_path_2: "",
  pathways_level_2: "",
  join_date: "",
  is_inducted: false,
  mentor: "",
  is_active: true,
  notes: "",
};

export default function MembersPage() {
  const [members, setMembers] = useState<Member[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [showInactive, setShowInactive] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/members");
    const data = await res.json();
    setMembers(data.members || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function startAdd() {
    setForm(emptyForm);
    setEditingId(null);
    setShowForm(true);
    setError(null);
  }

  function startEdit(m: Member) {
    setForm({
      name: m.name,
      email: m.email || "",
      phone: m.phone || "",
      pathways_path: m.pathways_path || "",
      pathways_level: m.pathways_level?.toString() || "",
      current_project: m.current_project || "",
      pathways_path_2: m.pathways_path_2 || "",
      pathways_level_2: m.pathways_level_2?.toString() || "",
      join_date: m.join_date || "",
      is_inducted: m.is_inducted,
      mentor: m.mentor || "",
      is_active: m.is_active,
      notes: m.notes || "",
    });
    setEditingId(m.id);
    setShowForm(true);
    setError(null);
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!form.name.trim()) {
      setError("Name is required.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      email: form.email.trim() || null,
      phone: form.phone.trim() || null,
      pathways_path: form.pathways_path.trim() || null,
      pathways_level: form.pathways_level ? parseInt(form.pathways_level, 10) : null,
      current_project: form.current_project.trim() || null,
      pathways_path_2: form.pathways_path_2.trim() || null,
      pathways_level_2: form.pathways_level_2 ? parseInt(form.pathways_level_2, 10) : null,
      join_date: form.join_date || null,
      is_inducted: form.is_inducted,
      mentor: form.mentor.trim() || null,
      is_active: form.is_active,
      notes: form.notes.trim() || null,
    };

    const res = await fetch(
      editingId ? `/api/members/${editingId}` : "/api/members",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong saving this member.");
      return;
    }

    setShowForm(false);
    setEditingId(null);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Remove this member? This cannot be undone.")) return;
    await fetch(`/api/members/${id}`, { method: "DELETE" });
    await load();
  }

  const visible = members.filter((m) => showInactive || m.is_active);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">Members</h1>
          <p className="text-slate-500 text-sm mt-1">
            Roster and Pathways progress for your club.
          </p>
        </div>
        <button
          onClick={startAdd}
          className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
        >
          Add member
        </button>
      </div>

      <label className="flex items-center gap-2 text-sm text-slate-600">
        <input
          type="checkbox"
          checked={showInactive}
          onChange={(e) => setShowInactive(e.target.checked)}
        />
        Show inactive members
      </label>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-medium text-slate-900">
            {editingId ? "Edit member" : "New member"}
          </h2>
          {error && <p className="text-sm text-red-600">{error}</p>}
          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Name *">
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
              />
            </Field>
            <Field label="Email">
              <input
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
              />
            </Field>
            <Field label="Phone">
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Pathways path">
              <input
                className="input"
                placeholder="e.g. Dynamic Leadership"
                value={form.pathways_path}
                onChange={(e) =>
                  setForm({ ...form, pathways_path: e.target.value })
                }
              />
            </Field>
            <Field label="Pathways level (1-5)">
              <input
                className="input"
                type="number"
                min={1}
                max={5}
                value={form.pathways_level}
                onChange={(e) =>
                  setForm({ ...form, pathways_level: e.target.value })
                }
              />
            </Field>
            <Field label="Current project">
              <input
                className="input"
                value={form.current_project}
                onChange={(e) =>
                  setForm({ ...form, current_project: e.target.value })
                }
              />
            </Field>
            <Field label="Second Pathways path (optional)">
              <input
                className="input"
                placeholder="e.g. Visionary Communication"
                value={form.pathways_path_2}
                onChange={(e) =>
                  setForm({ ...form, pathways_path_2: e.target.value })
                }
              />
            </Field>
            <Field label="Second Pathways level (1-5)">
              <input
                className="input"
                type="number"
                min={1}
                max={5}
                value={form.pathways_level_2}
                onChange={(e) =>
                  setForm({ ...form, pathways_level_2: e.target.value })
                }
              />
            </Field>
            <Field label="Join date">
              <input
                className="input"
                type="date"
                value={form.join_date}
                onChange={(e) =>
                  setForm({ ...form, join_date: e.target.value })
                }
              />
            </Field>
            <Field label="Mentor">
              <input
                className="input"
                placeholder="Mentor's name"
                value={form.mentor}
                onChange={(e) =>
                  setForm({ ...form, mentor: e.target.value })
                }
              />
            </Field>
          </div>
          <Field label="Notes">
            <textarea
              className="input"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </Field>
          <div className="flex flex-wrap gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.is_active}
                onChange={(e) =>
                  setForm({ ...form, is_active: e.target.checked })
                }
              />
              Active member
            </label>
            <label className="flex items-center gap-2 text-sm text-slate-600">
              <input
                type="checkbox"
                checked={form.is_inducted}
                onChange={(e) =>
                  setForm({ ...form, is_inducted: e.target.checked })
                }
              />
              Induction done
            </label>
          </div>
          <div className="flex gap-2">
            <button
              type="submit"
              className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
            >
              Save
            </button>
            <button
              type="button"
              onClick={() => setShowForm(false)}
              className="rounded-lg border border-slate-200 text-sm px-4 py-2 hover:bg-slate-50"
            >
              Cancel
            </button>
          </div>
        </form>
      )}

      <div className="bg-white rounded-xl border border-slate-200 overflow-hidden">
        {loading ? (
          <p className="p-6 text-sm text-slate-500">Loading…</p>
        ) : visible.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">No members yet. Add your first one.</p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Pathways</th>
                <th className="px-4 py-2 font-medium">Current project</th>
                <th className="px-4 py-2 font-medium">Join date</th>
                <th className="px-4 py-2 font-medium">Induction</th>
                <th className="px-4 py-2 font-medium">Mentor</th>
                <th className="px-4 py-2 font-medium">Status</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {visible.map((m) => (
                <tr key={m.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{m.name}</div>
                    <div className="text-slate-400">{m.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.pathways_path
                      ? `${m.pathways_path}${
                          m.pathways_level ? ` · Level ${m.pathways_level}` : ""
                        }`
                      : "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.current_project || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.join_date || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        m.is_inducted
                          ? "text-green-700 bg-green-50 px-2 py-0.5 rounded text-xs"
                          : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-xs"
                      }
                    >
                      {m.is_inducted ? "Done" : "Pending"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.mentor || "—"}
                  </td>
                  <td className="px-4 py-3">
                    <span
                      className={
                        m.is_active
                          ? "text-green-700 bg-green-50 px-2 py-0.5 rounded text-xs"
                          : "text-slate-500 bg-slate-100 px-2 py-0.5 rounded text-xs"
                      }
                    >
                      {m.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right space-x-3">
                    <button
                      onClick={() => startEdit(m)}
                      className="text-slate-500 hover:text-slate-900"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => remove(m.id)}
                      className="text-red-500 hover:text-red-700"
                    >
                      Remove
                    </button>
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

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block text-xs text-slate-500 mb-1">{label}</span>
      {children}
    </label>
  );
}
