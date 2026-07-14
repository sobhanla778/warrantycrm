import React, { useEffect, useState } from "react";
import { Plus, Pencil, Trash2 } from "lucide-react";
import Layout from "../components/Layout";
import Modal from "../components/Modal";
import { productsApi } from "../api/resources";

const EMPTY = { name: "", sku: "", category: "", defaultCoverageMonths: 12 };

export default function Products() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");

  const load = () => {
    setLoading(true);
    productsApi.list().then(({ data }) => setProducts(data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setError("");
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ name: p.name, sku: p.sku || "", category: p.category || "", defaultCoverageMonths: p.defaultCoverageMonths });
    setError("");
    setModalOpen(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editing) await productsApi.update(editing.id, form);
      else await productsApi.create(form);
      setModalOpen(false);
      load();
    } catch (err) {
      setError(err.response?.data?.error || "Something went wrong.");
    }
  };

  const handleDelete = async (p) => {
    if (!confirm(`Delete ${p.name}?`)) return;
    await productsApi.remove(p.id);
    load();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold mb-1">Products</h1>
          <p className="text-sm text-ink-700">Your catalog — each entry sets the default coverage length for new warranties.</p>
        </div>
        <button onClick={openCreate} className="btn-primary">
          <Plus className="w-4 h-4" /> Add product
        </button>
      </div>

      <div className="card overflow-hidden">
        <table className="w-full text-sm">
          <thead className="bg-black/[0.02] text-ink-700 text-xs uppercase tracking-wide">
            <tr>
              <th className="text-left px-5 py-3 font-medium">Product</th>
              <th className="text-left px-5 py-3 font-medium">SKU</th>
              <th className="text-left px-5 py-3 font-medium">Category</th>
              <th className="text-left px-5 py-3 font-medium">Default coverage</th>
              <th className="text-left px-5 py-3 font-medium">Active warranties</th>
              <th className="px-5 py-3"></th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>Loading…</td></tr>
            ) : products.length === 0 ? (
              <tr><td className="px-5 py-6 text-ink-700" colSpan={6}>No products yet. Add your first one.</td></tr>
            ) : (
              products.map((p) => (
                <tr key={p.id} className="border-t border-black/5">
                  <td className="px-5 py-3 font-medium">{p.name}</td>
                  <td className="px-5 py-3 text-ink-700">{p.sku || "—"}</td>
                  <td className="px-5 py-3 text-ink-700">{p.category || "—"}</td>
                  <td className="px-5 py-3 text-ink-700">{p.defaultCoverageMonths} mo</td>
                  <td className="px-5 py-3 text-ink-700">{p._count?.warranties ?? 0}</td>
                  <td className="px-5 py-3">
                    <div className="flex items-center gap-2 justify-end">
                      <button onClick={() => openEdit(p)} className="text-ink-700 hover:text-ink-900">
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button onClick={() => handleDelete(p)} className="text-ink-700 hover:text-status-expired">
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
        <Modal title={editing ? "Edit product" : "Add product"} onClose={() => setModalOpen(false)}>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Name</label>
              <input className="input" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
            </div>
            <div>
              <label className="label">SKU</label>
              <input className="input" value={form.sku} onChange={(e) => setForm({ ...form, sku: e.target.value })} />
            </div>
            <div>
              <label className="label">Category</label>
              <input className="input" value={form.category} onChange={(e) => setForm({ ...form, category: e.target.value })} />
            </div>
            <div>
              <label className="label">Default coverage (months)</label>
              <input
                type="number"
                min={1}
                className="input"
                value={form.defaultCoverageMonths}
                onChange={(e) => setForm({ ...form, defaultCoverageMonths: e.target.value })}
              />
            </div>
            {error && <p className="text-sm text-status-expired">{error}</p>}
            <button type="submit" className="btn-primary w-full">
              {editing ? "Save changes" : "Add product"}
            </button>
          </form>
        </Modal>
      )}
    </Layout>
  );
}
