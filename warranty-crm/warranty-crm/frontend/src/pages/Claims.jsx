import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { ClaimStatusBadge, PriorityBadge } from "../components/StatusBadge";
import { claimsApi, warrantiesApi, usersApi } from "../api/resources";

const EMPTY = { warrantyId: "", subject: "", description: "", priority: "MEDIUM", assignedToId: "" };
const STATUS_FILTERS = ["ALL", "OPEN", "IN_PROGRESS", "RESOLVED", "REJECTED"];

export default function Claims() {
  const [claims, setClaims] = useState([]);
  const [warranties, setWarranties] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    const params = statusFilter !== "ALL" ? { status: statusFilter } : {};
    Promise.all([claimsApi.list(params), warrantiesApi.list(), usersApi.list()])
      .then(([c, w, u]) => {
        setClaims(c.data);
        setWarranties(w.data);
        setUsers(u.data);
      })
      .finally(() => setLoading(false));
  };

  useEffect(load, [statusFilter]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (c) => {
    setEditing(c);
    setForm({
      warrantyId: c.warrantyId,
      subject: c.subject,
      description: c.description,
      priority: c.priority,
      assignedToId: c.assignedToId || "",
      status: c.status,
      resolution: c.resolution || "",
    });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await claimsApi.update(editing.id, form);
      else await claimsApi.create(form);
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    }
  };

  const handleDelete = async (c) => {
    if (!confirm("Delete this claim?")) return;
    await claimsApi.remove(c.id);
    load();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold mb-1">Claims</h1>
          <p className="text-sm text-ink-700">Service requests filed against active warranties.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> New claim
        </button>
      </div>

      <div className="flex gap-2 mb-4">
        {STATUS_FILTERS.map((s) => (
          <button
            key={s}
            onClick={() => setStatusFilter(s)}
            className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors ${
              statusFilter === s ? "bg-ink-900 text-white border-ink-900" : "bg-white text-ink-700 border-black/10 hover:bg-black/5"
            }`}
          >
            {s.replace("_", " ")}
          </button>
        ))}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/[0.02] text-ink-700 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Subject</th>
              <th className="text-left px-5 py-3 font-medium">Customer / Product</th>
              <th className="text-left px-5 py-3 font-medium">Assigned to</th>
              <th className="text-left px-5 py-3 font-medium">Priority</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>Loading…</td></tr>
            ) : claims.length === 0 ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>No claims match this filter.</td></tr>
            ) : (
              claims.map((c) => (
                <tr key={c.id} className="border-t border-black/5">
                  <td className="px-5 py-3 font-medium">{c.subject}</td>
                  <td className="px-5 py-3 text-ink-700">
                    {c.warranty?.customer?.name} — {c.warranty?.product?.name}
                  </td>
                  <td className="px-5 py-3 text-ink-700">{c.assignedTo?.name || "Unassigned"}</td>
                  <td className="px-5 py-3"><PriorityBadge priority={c.priority} /></td>
                  <td className="px-5 py-3"><ClaimStatusBadge status={c.status} /></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(c)} className="text-ink-700 hover:text-ink-900">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(c)} className="text-ink-700 hover:text-status-expired">
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title={editing ? "Edit claim" : "New claim"} onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Warranty</label>
              <select
                className="input"
                value={form.warrantyId}
                onChange={(e) => setForm({ ...form, warrantyId: e.target.value })}
                required
                disabled={!!editing}
              >
                <option value="">Select warranty…</option>
                {warranties.map((w) => (
                  <option key={w.id} value={w.id}>
                    {w.customer?.name} — {w.product?.name} ({w.serialNumber || "no serial"})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label">Subject</label>
              <input className="input" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })} required />
            </div>

            <div>
              <label className="label">Description</label>
              <textarea className="input" rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} required />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Priority</label>
                <select className="input" value={form.priority} onChange={(e) => setForm({ ...form, priority: e.target.value })}>
                  <option value="LOW">Low</option>
                  <option value="MEDIUM">Medium</option>
                  <option value="HIGH">High</option>
                  <option value="URGENT">Urgent</option>
                </select>
              </div>
              <div>
                <label className="label">Assign to</label>
                <select className="input" value={form.assignedToId} onChange={(e) => setForm({ ...form, assignedToId: e.target.value })}>
                  <option value="">Unassigned</option>
                  {users.map((u) => (
                    <option key={u.id} value={u.id}>{u.name}</option>
                  ))}
                </select>
              </div>
            </div>

            {editing && (
              <>
                <div>
                  <label className="label">Status</label>
                  <select className="input" value={form.status} onChange={(e) => setForm({ ...form, status: e.target.value })}>
                    <option value="OPEN">Open</option>
                    <option value="IN_PROGRESS">In progress</option>
                    <option value="RESOLVED">Resolved</option>
                    <option value="REJECTED">Rejected</option>
                  </select>
                </div>
                <div>
                  <label className="label">Resolution notes</label>
                  <textarea className="input" rows={2} value={form.resolution} onChange={(e) => setForm({ ...form, resolution: e.target.value })} />
                </div>
              </>
            )}

            {error && <p className="text-sm text-status-expired">{error}</p>}
            <button type="submit" className="btn-primary w-full">
              {editing ? "Save changes" : "File claim"}
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
