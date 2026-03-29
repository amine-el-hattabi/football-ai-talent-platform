'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function ShortlistsPage() {
  const [shortlists, setShortlists] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [newListName, setNewListName] = useState('');
  const [creating, setCreating] = useState(false);

  const load = () => {
    api.getShortlists().then(res => {
      setShortlists(res.data || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const createList = async () => {
    if (!newListName.trim()) return;
    setCreating(true);
    try {
      await api.createShortlist(newListName);
      setNewListName('');
      load();
    } catch (err) { console.error(err); }
    finally { setCreating(false); }
  };

  const deleteList = async (id: string) => {
    try {
      await api.deleteShortlist(id);
      load();
    } catch (err) { console.error(err); }
  };

  return (
    <DashboardShell>
      <h1 style={{ marginBottom: 32 }}>My Shortlists</h1>

      {/* Create New */}
      <div className="card" style={{ marginBottom: 24, padding: '16px 24px' }}>
        <div style={{ display: 'flex', gap: 12 }}>
          <input className="input" value={newListName} onChange={e => setNewListName(e.target.value)}
            placeholder="New shortlist name (e.g. U16 Strikers - Paris)" style={{ flex: 1 }} />
          <button onClick={createList} className="btn btn-primary" disabled={creating}>
            {creating ? '...' : '+ Create'}
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2].map(i => <div key={i} className="skeleton" style={{ height: 150 }} />)}
        </div>
      ) : shortlists.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {shortlists.map((s: any) => (
            <div key={s.id} className="card">
              <div className="flex-between" style={{ marginBottom: 16 }}>
                <div>
                  <h3>{s.name}</h3>
                  <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                    {s.playerCount} player{s.playerCount !== 1 ? 's' : ''} · Created {new Date(s.createdAt).toLocaleDateString()}
                  </span>
                </div>
                <button onClick={() => deleteList(s.id)} className="btn btn-danger btn-sm">Delete</button>
              </div>
              {s.players && s.players.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {s.players.map((sp: any) => (
                    <a key={sp.id} href={`/player/${sp.playerId}`} style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)',
                      textDecoration: 'none', color: 'inherit',
                    }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        <div className="avatar" style={{ width: 36, height: 36, fontSize: '0.875rem' }}>
                          {sp.player?.fullName?.charAt(0)}
                        </div>
                        <div>
                          <div style={{ fontWeight: 500 }}>{sp.player?.fullName}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                            {sp.player?.primaryPosition} · {sp.player?.city}
                          </div>
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                        {sp.notes && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)', maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>📝 {sp.notes}</span>}
                        <span className="mono" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                          {Math.round(sp.player?.latestTalentScore || 0)}
                        </span>
                      </div>
                    </a>
                  ))}
                </div>
              ) : (
                <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', textAlign: 'center', padding: 20 }}>
                  No players in this list yet. <a href="/scout/discover">Discover players →</a>
                </div>
              )}
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>⭐</div>
          <h2>No shortlists yet</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0' }}>Create a shortlist to start organizing your talent pipeline</p>
        </div>
      )}
    </DashboardShell>
  );
}
