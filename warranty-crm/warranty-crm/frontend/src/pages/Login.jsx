import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ShieldCheck } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ companySlug: "", email: "", password: "" });
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setBusy(true);
    try {
      await login(form.companySlug, form.email, form.password);
      navigate("/");
    } catch (err) {
      setError(err.response?.data?.error || "Could not sign in. Check your details and try again.");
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
          <h1 className="text-lg font-display font-semibold mb-1">Sign in</h1>
          <p className="text-sm text-ink-700 mb-6">Enter your company workspace to continue.</p>

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="label">Company slug</label>
              <input
                className="input"
                placeholder="acme-electronics"
                value={form.companySlug}
                onChange={(e) => setForm({ ...form, companySlug: e.target.value })}
                required
              />
            </div>
            <div>
              <label className="label">Email</label>
              <input
                type="email"
                className="input"
                placeholder="you@company.com"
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
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                required
              />
            </div>

            {error && <p className="text-sm text-status-expired">{error}</p>}

            <button type="submit" disabled={busy} className="btn-primary w-full">
              {busy ? "Signing in…" : "Sign in"}
            </button>
          </form>
        </div>

        <p className="text-center text-sm text-white/60 mt-4">
          New company?{" "}
          <Link to="/register" className="text-amber-400 font-medium hover:underline">
            Create a workspace
          </Link>
        </p>
        <p className="text-center text-xs text-white/40 mt-6">
          Demo: slug <code>acme-electronics</code>, email <code>admin@acme.test</code>, password{" "}
          <code>Password123!</code> (after running the seed script)
        </p>
      </div>
    </div>
  );
}
