'use client';

import { useEffect, useState } from 'react';
import { getStoredUser, api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';
import { useRouter } from 'next/navigation';

export default function SettingsPage() {
  const router = useRouter();
  const user = getStoredUser();

  const handleLogout = () => {
    api.logout();
    router.push('/login');
  };

  return (
    <DashboardShell>
      <h1 style={{ marginBottom: 32 }}>Settings</h1>

      <div style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 24 }}>
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Account</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            <div className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Email</span>
              <span>{user?.email || '—'}</span>
            </div>
            <div className="flex-between" style={{ padding: '12px 0', borderBottom: '1px solid var(--border-subtle)' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Role</span>
              <span className="badge badge-position">{user?.role || '—'}</span>
            </div>
            <div className="flex-between" style={{ padding: '12px 0' }}>
              <span style={{ color: 'var(--text-secondary)' }}>Plan</span>
              <span>Free</span>
            </div>
          </div>
        </div>

        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Notifications</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
            {[
              { label: 'Analysis complete', desc: 'Get notified when your video analysis is ready' },
              { label: 'Profile viewed', desc: 'Get notified when a scout views your profile' },
              { label: 'Shortlisted', desc: 'Get notified when a scout adds you to their shortlist' },
            ].map((item, i) => (
              <div key={i} className="flex-between" style={{ padding: '12px 0', borderBottom: i < 2 ? '1px solid var(--border-subtle)' : 'none' }}>
                <div>
                  <div style={{ fontWeight: 500 }}>{item.label}</div>
                  <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>{item.desc}</div>
                </div>
                <div style={{
                  width: 44, height: 24, borderRadius: 12, background: 'var(--accent-primary)',
                  position: 'relative', cursor: 'pointer',
                }}>
                  <div style={{
                    width: 20, height: 20, borderRadius: '50%', background: 'white',
                    position: 'absolute', top: 2, right: 2, transition: 'all var(--transition-fast)',
                  }} />
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="card" style={{ border: '1px solid rgba(239,68,68,0.2)' }}>
          <h3 style={{ marginBottom: 16, color: 'var(--status-error)' }}>Danger Zone</h3>
          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={handleLogout} className="btn btn-danger">Log Out</button>
          </div>
        </div>
      </div>
    </DashboardShell>
  );
}
