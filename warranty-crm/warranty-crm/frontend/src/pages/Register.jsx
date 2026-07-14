import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Register() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ companyName: "", name: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await register(form.companyName, form.name, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Could not create your workspace. Please try again.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-ink-950 flex items-center justify-center px-4">
      <div className="w-full max-w-sm">
        <div className="flex items-center gap-2 justify-center mb-8">
          <ShieldCheck className="w-7 h-7 text-amber-400" strokeWidth={2.5} />
          <span className="font-display font-semibold text-xl text-white">Coverage</span>
        </div>

        <div className="card p-6">
          <h1 className="text-lg font-display font-semibold mb-1">Create your workspace</h1>
          <p className="text-sm text-ink-700 mb-6">You'll be the first admin for your company.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Company name</label>
              <input
                className="input"
                placeholder="Acme Electronics"
                value={form.companyName}
                onChange={(e) => setForm({ ...form, companyName: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Your name</label>
              <input
                className="input"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Password</label>
              <input
                type="password"
                className="input"
                minLength={8}
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {error && <p className="text-sm text-status-expired">{error}</p>}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Creating workspace…" : "Create workspace"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-white/60 mt-4">
          Already have a workspace?{" "}
          <Link to="/login" className="text-amber-400 font-medium hover:underline">
            Sign in
          </Link>
        </p>
      </div>
    </div>
  );
}
