'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function NotificationsPage() {
  const [notifications, setNotifications] = useState<any[]>([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [loading, setLoading] = useState(true);

  const load = () => {
    api.getNotifications().then(res => {
      setNotifications(res.data || []);
      setUnreadCount(res.meta?.unreadCount || 0);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const markRead = async (id: string) => {
    await api.markRead(id);
    load();
  };

  const markAllRead = async () => {
    await api.markAllRead();
    load();
  };

  const icon = (type: string) => {
    switch (type) {
      case 'ANALYSIS_COMPLETE': return '✅';
      case 'ANALYSIS_FAILED': return '❌';
      case 'PROFILE_VIEWED': return '👁️';
      case 'SHORTLISTED': return '⭐';
      default: return '🔔';
    }
  };

  return (
    <DashboardShell>
      <div className="flex-between" style={{ marginBottom: 32 }}>
        <div>
          <h1>Notifications</h1>
          {unreadCount > 0 && <span style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>{unreadCount} unread</span>}
        </div>
        {unreadCount > 0 && (
          <button onClick={markAllRead} className="btn btn-secondary btn-sm">Mark all as read</button>
        )}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 80 }} />)}
        </div>
      ) : notifications.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {notifications.map((n: any) => (
            <div key={n.id} onClick={() => !n.isRead && markRead(n.id)} className="card" style={{
              padding: '16px 20px', cursor: n.isRead ? 'default' : 'pointer',
              background: n.isRead ? 'var(--surface-glass)' : 'rgba(59,130,246,0.05)',
              borderColor: n.isRead ? 'var(--border-subtle)' : 'rgba(59,130,246,0.15)',
            }}>
              <div style={{ display: 'flex', gap: 14, alignItems: 'flex-start' }}>
                <div style={{ fontSize: '1.5rem', flexShrink: 0 }}>{icon(n.type)}</div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontWeight: n.isRead ? 400 : 600, marginBottom: 4 }}>{n.title}</div>
                  <div style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{n.message}</div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: 6 }}>
                    {new Date(n.createdAt).toLocaleString()}
                  </div>
                </div>
                {!n.isRead && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'var(--accent-primary)', flexShrink: 0, marginTop: 8 }} />}
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔔</div>
          <h2>No notifications</h2>
          <p style={{ color: 'var(--text-secondary)' }}>You&apos;re all caught up!</p>
        </div>
      )}
    </DashboardShell>
  );
}
