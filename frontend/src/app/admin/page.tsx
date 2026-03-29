'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function AdminDashboard() {
  const [stats, setStats] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getAdminStats().then(res => {
      setStats(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) return <DashboardShell><div className="skeleton" style={{ height: 400 }} /></DashboardShell>;

  return (
    <DashboardShell>
      <h1 style={{ marginBottom: 32 }}>Admin Dashboard</h1>

      {stats && (
        <>
          {/* Stats Grid */}
          <div className="grid-4" style={{ marginBottom: 32 }}>
            {[
              { label: 'Total Users', value: stats.users.total, icon: '👥' },
              { label: 'Players', value: stats.users.players, icon: '🏃' },
              { label: 'Scouts', value: stats.users.scouts, icon: '🔍' },
              { label: 'Videos', value: stats.videos.total, icon: '📹' },
            ].map((s, i) => (
              <div key={i} className="card" style={{ textAlign: 'center', padding: '24px 16px' }}>
                <div style={{ fontSize: '1.5rem', marginBottom: 8 }}>{s.icon}</div>
                <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 700 }}>{s.value}</div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{s.label}</div>
              </div>
            ))}
          </div>

          {/* Video Pipeline Stats */}
          <div className="grid-3" style={{ marginBottom: 32 }}>
            <div className="card card-glow" style={{ textAlign: 'center', padding: 24 }}>
              <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--score-exceptional)' }}>{stats.videos.analyzed}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Analyzed</div>
            </div>
            <div className="card" style={{ textAlign: 'center', padding: 24 }}>
              <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--score-advanced)' }}>{stats.videos.processing}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Processing</div>
            </div>
            <div className="card" style={{ textAlign: 'center', padding: 24 }}>
              <div className="mono" style={{ fontSize: '2rem', fontWeight: 800, color: 'var(--status-error)' }}>{stats.videos.failed}</div>
              <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>Failed</div>
            </div>
          </div>

          {/* Recent Users */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Recent Users</h3>
            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse' }}>
                <thead>
                  <tr>
                    {['Email', 'Role', 'Status', 'Joined'].map(h => (
                      <th key={h} style={{ textAlign: 'left', padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.75rem', textTransform: 'uppercase', letterSpacing: '0.5px' }}>{h}</th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {stats.recentUsers?.map((u: any) => (
                    <tr key={u.id}>
                      <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', fontSize: '0.9375rem' }}>{u.email}</td>
                      <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
                        <span className="badge badge-position">{u.role}</span>
                      </td>
                      <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)' }}>
                        <span className={`badge ${u.isActive ? 'badge-status-analyzed' : 'badge-status-failed'}`}>
                          {u.isActive ? 'Active' : 'Suspended'}
                        </span>
                      </td>
                      <td style={{ padding: '10px 12px', borderBottom: '1px solid var(--border-subtle)', color: 'var(--text-muted)', fontSize: '0.875rem' }}>
                        {new Date(u.createdAt).toLocaleDateString()}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </DashboardShell>
  );
}
