import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { WarrantyStatusBadge } from "../components/StatusBadge";
import { warrantiesApi, customersApi, productsApi } from "../api/resources";

const EMPTY = { customerId: "", productId: "", serialNumber: "", purchaseDate: "", startDate: "", endDate: "", terms: "" };
const STATUS_FILTERS = ["ALL", "ACTIVE", "EXPIRING_SOON", "EXPIRED", "VOID"];

function toInputDate(d) {
  return d ? new Date(d).toISOString().slice(0, 10) : "";
}

export default function Warranties() {
  const [warranties, setWarranties] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    const params = statusFilter !== "ALL" ? { status: statusFilter } : {};
    Promise.all([warrantiesApi.list(params), customersApi.list(), productsApi.list()])
      .then(([w, c, p]) => {
        setWarranties(w.data);
        setCustomers(c.data);
        setProducts(p.data);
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

  const openEdit = (w) => {
    setEditing(w);
    setForm({
      customerId: w.customerId,
      productId: w.productId,
      serialNumber: w.serialNumber || "",
      purchaseDate: toInputDate(w.purchaseDate),
      startDate: toInputDate(w.startDate),
      endDate: toInputDate(w.endDate),
      terms: w.terms || "",
    });
    setError("");
    setModalOpen(true);
  };

  // Auto-fill end date from a product's default coverage window when creating new.
  const handleProductChange = (productId) => {
    const product = products.find((p) => p.id === productId);
    setForm((f) => {
      const next = { ...f, productId };
      if (product && f.startDate && !editing) {
        const end = new Date(f.startDate);
        end.setMonth(end.getMonth() + product.defaultCoverageMonths);
        next.endDate = end.toISOString().slice(0, 10);
      }
      return next;
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await warrantiesApi.update(editing.id, form);
      else await warrantiesApi.create(form);
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    }
  };

  const handleDelete = async (w) => {
    if (!confirm("Delete this warranty? This also deletes its claims.")) return;
    await warrantiesApi.remove(w.id);
    load();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold mb-1">Warranties</h1>
          <p className="text-sm text-ink-700">Coverage records linking customers to the products they've bought.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> Add warranty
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
              <th className="text-left px-5 py-3 font-medium">Customer</th>
              <th className="text-left px-5 py-3 font-medium">Product</th>
              <th className="text-left px-5 py-3 font-medium">Serial</th>
              <th className="text-left px-5 py-3 font-medium">Coverage ends</th>
              <th className="text-left px-5 py-3 font-medium">Status</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>Loading…</td></tr>
            ) : warranties.length === 0 ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>No warranties match this filter.</td></tr>
            ) : (
              warranties.map((w) => (
                <tr key={w.id} className="border-t border-black/5">
                  <td className="px-5 py-3 font-medium">{w.customer?.name}</td>
                  <td className="px-5 py-3 text-ink-700">{w.product?.name}</td>
                  <td className="px-5 py-3 text-ink-700">{w.serialNumber || "—"}</td>
                  <td className="px-5 py-3 text-ink-700">{toInputDate(w.endDate)}</td>
                  <td className="px-5 py-3"><WarrantyStatusBadge status={w.status} /></td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(w)} className="text-ink-700 hover:text-ink-900">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(w)} className="text-ink-700 hover:text-status-expired">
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
        <Modal title={editing ? "Edit warranty" : "Add warranty"} onClose={() => setModalOpen(false)} wide>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="label">Customer</label>
                <select className="input" value={form.customerId} onChange={(e) => setForm({ ...form, customerId: e.target.value })} required>
                  <option value="">Select customer…</option>
                  {customers.map((c) => (
                    <option key={c.id} value={c.id}>{c.name}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label">Product</label>
                <select className="input" value={form.productId} onChange={(e) => handleProductChange(e.target.value)} required>
                  <option value="">Select product…</option>
                  {products.map((p) => (
                    <option key={p.id} value={p.id}>{p.name}</option>
                  ))}
                </select>
              </div>
            </div>

            <div>
              <label className="label">Serial number</label>
              <input className="input" value={form.serialNumber} onChange={(e) => setForm({ ...form, serialNumber: e.target.value })} />
            </div>

            <div className="grid grid-cols-3 gap-4">
              <div>
                <label className="label">Purchase date</label>
                <input type="date" className="input" value={form.purchaseDate} onChange={(e) => setForm({ ...form, purchaseDate: e.target.value })} required />
              </div>
              <div>
                <label className="label">Coverage start</label>
                <input type="date" className="input" value={form.startDate} onChange={(e) => setForm({ ...form, startDate: e.target.value })} required />
              </div>
              <div>
                <label className="label">Coverage end</label>
                <input type="date" className="input" value={form.endDate} onChange={(e) => setForm({ ...form, endDate: e.target.value })} required />
              </div>
            </div>

            <div>
              <label className="label">Terms</label>
              <textarea className="input" rows={2} value={form.terms} onChange={(e) => setForm({ ...form, terms: e.target.value })} />
            </div>

            {editing && (
              <div>
                <label className="label">Status override</label>
                <select
                  className="input"
                  value={form.status || editing.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option value="ACTIVE">Active</option>
                  <option value="EXPIRING_SOON">Expiring soon</option>
                  <option value="EXPIRED">Expired</option>
                  <option value="VOID">Void</option>
                </select>
                <p className="text-xs text-ink-700 mt-1">Status is normally computed from the end date — set to Void to override.</p>
              </div>
            )}

            {error && <p className="text-sm text-status-expired">{error}</p>}
            <button type="submit" className="btn-primary w-full">
              {editing ? "Save changes" : "Add warranty"}
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
