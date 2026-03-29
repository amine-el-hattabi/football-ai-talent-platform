'use client';

import { useEffect, useState } from 'react';
import { api, getStoredUser } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function ScoutDashboard() {
  const [stats, setStats] = useState({ playersViewed: 0, shortlists: 0, savedSearches: 0 });
  const [recentPlayers, setRecentPlayers] = useState<any[]>([]);
  const user = getStoredUser();

  useEffect(() => {
    api.discoverPlayers({ perPage: '5', sortBy: 'recent' }).then(res => {
      setRecentPlayers(res.data || []);
    }).catch(() => {});
    api.getShortlists().then(res => {
      setStats(prev => ({ ...prev, shortlists: res.data?.length || 0 }));
    }).catch(() => {});
  }, []);

  return (
    <DashboardShell>
      <div className="flex-between" style={{ marginBottom: 32 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>Welcome back, Scout! 🔍</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Find your next star player</p>
        </div>
        <a href="/scout/discover" className="btn btn-primary">Discover Players →</a>
      </div>

      <div className="grid-3" style={{ marginBottom: 32 }}>
        <div className="card card-glow" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Available Players</div>
          <div className="score-display-md mono" style={{ color: 'var(--text-primary)' }}>{recentPlayers.length > 0 ? '10+' : '—'}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>My Shortlists</div>
          <div className="score-display-md mono" style={{ color: 'var(--text-primary)' }}>{stats.shortlists}</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>Countries</div>
          <div className="score-display-md mono" style={{ color: 'var(--text-primary)' }}>3</div>
        </div>
      </div>

      <div className="card">
        <div className="flex-between" style={{ marginBottom: 20 }}>
          <h3>Recently Analyzed Players</h3>
          <a href="/scout/discover" className="btn btn-secondary btn-sm">View All →</a>
        </div>
        {recentPlayers.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {recentPlayers.map((p: any) => (
              <a key={p.id} href={`/player/${p.id}`} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '14px 20px', borderRadius: 'var(--radius-md)',
                background: 'var(--bg-tertiary)', textDecoration: 'none', color: 'inherit',
                transition: 'all var(--transition-fast)',
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
                  <div className="avatar">{p.fullName?.charAt(0)}</div>
                  <div>
                    <div style={{ fontWeight: 500 }}>{p.fullName}</div>
                    <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {p.primaryPosition} · {p.age} yrs · {p.city}
                    </div>
                  </div>
                </div>
                <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                  {Math.round(p.latestTalentScore || 0)}
                </div>
              </a>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: 40, color: 'var(--text-muted)' }}>
            No players found. Check back soon!
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
