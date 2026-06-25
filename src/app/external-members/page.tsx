"use client";

import { useEffect, useState } from "react";
import type { ExternalMember } from "@/lib/types";

const emptyForm = {
  name: "",
  email: "",
  phone: "",
  club_name: "",
  pathways_path: "",
  pathways_level: "",
  notes: "",
};

export default function ExternalMembersPage() {
  const [externalMembers, setExternalMembers] = useState<ExternalMember[]>([]);
  const [loading, setLoading] = useState(true);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    const res = await fetch("/api/external-members");
    const data = await res.json();
    setExternalMembers(data.external_members || []);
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

  function startEdit(m: ExternalMember) {
    setForm({
      name: m.name,
      email: m.email || "",
      phone: m.phone || "",
      club_name: m.club_name || "",
      pathways_path: m.pathways_path || "",
      pathways_level: m.pathways_level?.toString() || "",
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
      club_name: form.club_name.trim() || null,
      pathways_path: form.pathways_path.trim() || null,
      pathways_level: form.pathways_level ? parseInt(form.pathways_level, 10) : null,
      notes: form.notes.trim() || null,
    };

    const res = await fetch(
      editingId ? `/api/external-members/${editingId}` : "/api/external-members",
      {
        method: editingId ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );

    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setError(data.error || "Something went wrong saving this person.");
      return;
    }

    setShowForm(false);
    setEditingId(null);
    await load();
  }

  async function remove(id: string) {
    if (!confirm("Remove this person? This cannot be undone.")) return;
    await fetch(`/api/external-members/${id}`, { method: "DELETE" });
    await load();
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-slate-900">External members</h1>
          <p className="text-slate-500 text-sm mt-1">
            Toastmasters from other clubs who fill a role at one of your meetings.
          </p>
        </div>
        <button
          onClick={startAdd}
          className="rounded-lg bg-slate-900 text-white text-sm px-4 py-2 hover:bg-slate-700"
        >
          Add person
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={submit}
          className="bg-white rounded-xl border border-slate-200 p-6 space-y-4"
        >
          <h2 className="font-medium text-slate-900">
            {editingId ? "Edit person" : "New external member"}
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
            <Field label="Phone / contact">
              <input
                className="input"
                value={form.phone}
                onChange={(e) => setForm({ ...form, phone: e.target.value })}
              />
            </Field>
            <Field label="Club name">
              <input
                className="input"
                value={form.club_name}
                onChange={(e) => setForm({ ...form, club_name: e.target.value })}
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
          </div>
          <Field label="Notes">
            <textarea
              className="input"
              rows={2}
              value={form.notes}
              onChange={(e) => setForm({ ...form, notes: e.target.value })}
            />
          </Field>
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
        ) : externalMembers.length === 0 ? (
          <p className="p-6 text-sm text-slate-500">
            No external members yet. Add a visiting Toastmaster here.
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead className="bg-slate-50 text-slate-500 text-left">
              <tr>
                <th className="px-4 py-2 font-medium">Name</th>
                <th className="px-4 py-2 font-medium">Club</th>
                <th className="px-4 py-2 font-medium">Pathways</th>
                <th className="px-4 py-2"></th>
              </tr>
            </thead>
            <tbody>
              {externalMembers.map((m) => (
                <tr key={m.id} className="border-t border-slate-100">
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-900">{m.name}</div>
                    <div className="text-slate-400">{m.email}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.club_name || "—"}
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {m.pathways_path
                      ? `${m.pathways_path}${
                          m.pathways_level ? ` · Level ${m.pathways_level}` : ""
                        }`
                      : "—"}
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
