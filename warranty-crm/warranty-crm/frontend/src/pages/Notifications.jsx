import React, { useEffect, useState } from "react";
import { Bell, ShieldAlert, ShieldX, Wrench, Check } from "lucide-react";
import Layout from "../components/Layout";
import { notificationsApi } from "../api/resources";

const ICONS = {
  WARRANTY_EXPIRING: ShieldAlert,
  WARRANTY_EXPIRED: ShieldX,
  CLAIM_CREATED: Wrench,
  CLAIM_UPDATED: Wrench,
};

export default function Notifications() {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  const load = () => {
    setLoading(true);
    notificationsApi.list().then(({ data }) => setNotifications(data)).finally(() => setLoading(false));
  };

  useEffect(load, []);

  const markRead = async (n) => {
    await notificationsApi.markRead(n.id);
    load();
  };

  const markAllRead = async () => {
    await notificationsApi.markAllRead();
    load();
  };

  return (
    <Layout>
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-2xl font-display font-semibold mb-1">Notifications</h1>
          <p className="text-sm text-ink-700">Expiry alerts and claim activity across your team.</p>
        </div>
        <button onClick={markAllRead} className="btn-secondary">
          <Check className="w-4 h-4" /> Mark all read
        </button>
      </div>

      <div className="card divide-y divide-black/5">
        {loading ? (
          <p className="px-5 py-6 text-ink-700 text-sm">Loading…</p>
        ) : notifications.length === 0 ? (
          <div className="px-5 py-10 text-center text-ink-700">
            <Bell className="w-6 h-6 mx-auto mb-2 opacity-40" />
            <p className="text-sm">You're all caught up.</p>
          </div>
        ) : (
          notifications.map((n) => {
            const Icon = ICONS[n.type] || Bell;
            return (
              <div key={n.id} className={`flex items-start gap-3 px-5 py-4 ${n.isRead ? "opacity-60" : ""}`}>
                <Icon className="w-4 h-4 mt-0.5 text-ink-700 shrink-0" />
                <div className="flex-1">
                  <p className="text-sm">{n.message}</p>
                  <p className="text-xs text-ink-700 mt-1">{new Date(n.createdAt).toLocaleString()}</p>
                </div>
                {!n.isRead && (
                  <button onClick={() => markRead(n)} className="text-xs font-medium text-ink-700 hover:text-ink-900 shrink-0">
                    Mark read
                  </button>
                )}
              </div>
            );
          })
        )}
      </div>
    </Layout>
  );
}
