import React, { useEffect, useState } from "react";
import { UserPlus } from "lucide-react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { useAuth } from "../context/AuthContext";
import { usersApi } from "../api/resources";

const EMPTY = { name: "", email: "", password: "", role: "AGENT" };

export default function Team() {
  const { user } = useAuth();
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    usersApi.list().then(({ data }) => setUsers(data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const handleInvite = async (e) => {
    e.preventDefault();
    try {
      await usersApi.invite(form);
      setModalOpen(false);
      setForm(EMPTY);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Could not add teammate.");
    }
  };

  const toggleActive = async (u) => {
    await usersApi.setActive(u.id, !u.isActive);
    load();
  };

  const isAdmin = user?.role === "TENANT_ADMIN";

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold mb-1">Team</h1>
          <p className="text-sm text-ink-700">People with access to this workspace.</p>
        </div>
        {isAdmin && (
          <button onClick={() => { setError(""); setModalOpen(true); }} className="btn-primary">
            <UserPlus className="w-4 h-4" /> Invite teammate
          </button>
        )}
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/[0.02] text-ink-700 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Name</th>
              <th className="text-left px-5 py-3 font-medium">Email</th>
              <th className="text-left px-5 py-3 font-medium">Role</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              {isAdmin && <th className="px-5 py-3"></th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={5}>Loading…</td></tr>
            ) : (
              users.map((u) => (
                <tr key={u.id} className="border-t border-black/5">
                  <td className="px-5 py-3 font-medium">{u.name}</td>
                  <td className="px-5 py-3 text-ink-700">{u.email}</td>
                  <td className="px-5 py-3 text-ink-700">{u.role.replace("_", " ")}</td>
                  <td className="px-5 py-3">
                    <span className={`badge ${u.isActive ? "bg-status-active/10 text-status-active" : "bg-black/5 text-ink-700"}`}>
                      {u.isActive ? "Active" : "Deactivated"}
                    </span>
                  </td>
                  {isAdmin && (
                    <td className="px-5 py-3 text-right">
                      {u.id !== user.id && (
                        <button onClick={() => toggleActive(u)} className="text-xs font-medium text-ink-700 hover:text-ink-900">
                          {u.isActive ? "Deactivate" : "Reactivate"}
                        </button>
                      )}
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <Modal title="Invite teammate" onClose={() => setModalOpen(false)}>
          <form onSubmit={handleInvite} className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">Email</label>
              <input type="email" className="input" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} required />
            </div>
            <div>
              <label className="label">Temporary password</label>
              <input type="password" className="input" minLength={8} value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} required />
            </div>
            <div>
              <label className="label">Role</label>
              <select className="input" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>
                <option value="AGENT">Agent</option>
                <option value="MANAGER">Manager</option>
              </select>
            </div>
            {error && <p className="text-sm text-status-expired">{error}</p>}
            <button type="submit" className="btn-primary w-full">Send invite</button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
