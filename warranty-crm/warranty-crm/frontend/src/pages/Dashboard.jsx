import React, { useEffect, useState } from "react";
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
  BarChart, Bar, XAxis, YAxis, CartesianGrid,
} from "recharts";
import { ShieldCheck, Wrench, Clock, TriangleAlert } from "lucide-react";
import Layout from "../components/Layout";
import { reportsApi } from "../api/resources";

const WARRANTY_COLORS = { ACTIVE: "#2F9E68", EXPIRING_SOON: "#D9A441", EXPIRED: "#C24C4C", VOID: "#9CA3AF" };
const CLAIM_COLORS = { OPEN: "#4C7ED9", IN_PROGRESS: "#D9A441", RESOLVED: "#2F9E68", REJECTED: "#C24C4C" };

function KpiCard({ icon: Icon, label, value, accent }) {
  return (
    <div className="card p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-xs font-medium text-ink-700 uppercase tracking-wide">{label}</span>
        <Icon className={`w-4 h-4 ${accent}`} />
      </div>
      <p className="text-2xl font-display font-semibold">{value}</p>
    </div>
  );
}

export default function Dashboard() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    reportsApi
      .dashboard()
      .then(({ data }) => setData(data))
      .finally(() => setLoading(false));
  }, []);

  if (loading) return <Layout><p className="text-ink-700">Loading dashboard…</p></Layout>;
  if (!data) return <Layout><p className="text-ink-700">Couldn't load dashboard data.</p></Layout>;

  const warrantyPie = Object.entries(data.warrantyStatusCounts)
    .filter(([, v]) => v > 0)
    .map(([status, value]) => ({ name: status.replace("_", " "), value, color: WARRANTY_COLORS[status] }));

  const claimPie = Object.entries(data.claimStatusCounts)
    .filter(([, v]) => v > 0)
    .map(([status, value]) => ({ name: status.replace("_", " "), value, color: CLAIM_COLORS[status] }));

  return (
    <Layout>
      <h1 className="text-2xl font-display font-semibold mb-1">Dashboard</h1>
      <p className="text-sm text-ink-700 mb-6">A snapshot of coverage and claim activity across your book of business.</p>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
        <KpiCard icon={ShieldCheck} label="Total Warranties" value={data.kpis.totalWarranties} accent="text-status-active" />
        <KpiCard icon={TriangleAlert} label="Expiring Soon" value={data.kpis.expiringSoon} accent="text-status-warning" />
        <KpiCard icon={Wrench} label="Open Claims" value={data.kpis.openClaims} accent="text-status-info" />
        <KpiCard
          icon={Clock}
          label="Avg. Resolution"
          value={data.kpis.avgResolutionHours != null ? `${data.kpis.avgResolutionHours}h` : "—"}
          accent="text-ink-700"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4 mb-6">
        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Warranty coverage status</h2>
          {warrantyPie.length === 0 ? (
            <p className="text-sm text-ink-700">No warranties yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={warrantyPie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {warrantyPie.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex flex-wrap gap-3 mt-2">
            {warrantyPie.map((e) => (
              <span key={e.name} className="flex items-center gap-1.5 text-xs text-ink-700">
                <span className="w-2 h-2 rounded-full" style={{ background: e.color }} />
                {e.name} ({e.value})
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Claims by status</h2>
          {claimPie.length === 0 ? (
            <p className="text-sm text-ink-700">No claims yet.</p>
          ) : (
            <ResponsiveContainer width="100%" height={200}>
              <PieChart>
                <Pie data={claimPie} dataKey="value" nameKey="name" innerRadius={45} outerRadius={75} paddingAngle={2}>
                  {claimPie.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          )}
          <div className="flex flex-wrap gap-3 mt-2">
            {claimPie.map((e) => (
              <span key={e.name} className="flex items-center gap-1.5 text-xs text-ink-700">
                <span className="w-2 h-2 rounded-full" style={{ background: e.color }} />
                {e.name} ({e.value})
              </span>
            ))}
          </div>
        </div>

        <div className="card p-5">
          <h2 className="text-sm font-semibold mb-4">Claims filed — last 6 months</h2>
          <ResponsiveContainer width="100%" height={200}>
            <BarChart data={data.claimsTrend}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#0000000d" />
              <XAxis dataKey="month" tick={{ fontSize: 12 }} axisLine={false} tickLine={false} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} axisLine={false} tickLine={false} width={24} />
              <Tooltip />
              <Bar dataKey="count" fill="#1E2A4A" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </Layout>
  );
}
