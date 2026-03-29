'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

const POSITIONS = ['GK', 'CB', 'LB', 'RB', 'CDM', 'CM', 'CAM', 'LW', 'RW', 'ST', 'CF'];

export default function DiscoverPage() {
  const [players, setPlayers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [meta, setMeta] = useState<any>({});
  const [filters, setFilters] = useState({
    positions: '' as string,
    ageMin: '10', ageMax: '18',
    scoreMin: '0', scoreMax: '100',
    location: '', foot: '',
    sortBy: 'talentScore', page: '1',
  });
  const [selectedPositions, setSelectedPositions] = useState<string[]>([]);

  const search = async (overrides: Record<string, string> = {}) => {
    setLoading(true);
    const params: Record<string, string> = { ...filters, ...overrides };
    if (selectedPositions.length > 0) params.positions = selectedPositions.join(',');
    Object.keys(params).forEach(k => { if (!params[k]) delete params[k]; });

    try {
      const res = await api.discoverPlayers(params);
      setPlayers(res.data || []);
      setMeta(res.meta || {});
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { search(); }, []);

  const togglePosition = (pos: string) => {
    setSelectedPositions(prev =>
      prev.includes(pos) ? prev.filter(p => p !== pos) : [...prev, pos]
    );
  };

  const scoreLabel = (score: number) =>
    score >= 86 ? 'Exceptional' : score >= 71 ? 'Elite Potential' :
    score >= 51 ? 'Advanced' : score >= 31 ? 'Competitive' : 'Developing';

  const scoreBadgeClass = (score: number) =>
    score >= 86 ? 'badge-score-exceptional' : score >= 71 ? 'badge-score-elite' :
    score >= 51 ? 'badge-score-advanced' : score >= 31 ? 'badge-score-competitive' : 'badge-score-developing';

  return (
    <DashboardShell>
      <h1 style={{ marginBottom: 32 }}>Discover Players</h1>

      {/* Filters */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {/* Position chips */}
          <div>
            <label style={{ fontSize: '0.875rem', fontWeight: 500, color: 'var(--text-secondary)', display: 'block', marginBottom: 8 }}>Position</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
              {POSITIONS.map(pos => (
                <button key={pos} onClick={() => togglePosition(pos)} style={{
                  padding: '6px 14px', borderRadius: 'var(--radius-full)',
                  border: selectedPositions.includes(pos) ? '1px solid var(--accent-primary)' : '1px solid var(--border-subtle)',
                  background: selectedPositions.includes(pos) ? 'rgba(59,130,246,0.15)' : 'transparent',
                  color: selectedPositions.includes(pos) ? 'var(--accent-primary)' : 'var(--text-secondary)',
                  cursor: 'pointer', fontSize: '0.8125rem', fontWeight: 600, fontFamily: 'inherit',
                  transition: 'all var(--transition-fast)',
                }}>{pos}</button>
              ))}
            </div>
          </div>

          <div className="grid-4">
            <div className="input-group">
              <label>Age Min</label>
              <input className="input" type="number" value={filters.ageMin} onChange={e => setFilters(f => ({ ...f, ageMin: e.target.value }))} min="10" max="18" />
            </div>
            <div className="input-group">
              <label>Age Max</label>
              <input className="input" type="number" value={filters.ageMax} onChange={e => setFilters(f => ({ ...f, ageMax: e.target.value }))} min="10" max="18" />
            </div>
            <div className="input-group">
              <label>Score Min</label>
              <input className="input" type="number" value={filters.scoreMin} onChange={e => setFilters(f => ({ ...f, scoreMin: e.target.value }))} min="0" max="100" />
            </div>
            <div className="input-group">
              <label>Score Max</label>
              <input className="input" type="number" value={filters.scoreMax} onChange={e => setFilters(f => ({ ...f, scoreMax: e.target.value }))} min="0" max="100" />
            </div>
          </div>

          <div className="grid-3">
            <div className="input-group">
              <label>Location</label>
              <input className="input" value={filters.location} onChange={e => setFilters(f => ({ ...f, location: e.target.value }))} placeholder="Paris" />
            </div>
            <div className="input-group">
              <label>Preferred Foot</label>
              <select className="input" value={filters.foot} onChange={e => setFilters(f => ({ ...f, foot: e.target.value }))}>
                <option value="">Any</option>
                <option value="RIGHT">Right</option>
                <option value="LEFT">Left</option>
                <option value="BOTH">Both</option>
              </select>
            </div>
            <div className="input-group">
              <label>Sort By</label>
              <select className="input" value={filters.sortBy} onChange={e => setFilters(f => ({ ...f, sortBy: e.target.value }))}>
                <option value="talentScore">Talent Score</option>
                <option value="recent">Most Recent</option>
                <option value="views">Most Viewed</option>
              </select>
            </div>
          </div>

          <div style={{ display: 'flex', gap: 12 }}>
            <button onClick={() => search()} className="btn btn-primary">🔍 Search</button>
            <button onClick={() => { setSelectedPositions([]); setFilters({ positions: '', ageMin: '10', ageMax: '18', scoreMin: '0', scoreMax: '100', location: '', foot: '', sortBy: 'talentScore', page: '1' }); }} className="btn btn-secondary">↻ Reset</button>
          </div>
        </div>
      </div>

      {/* Results */}
      <div style={{ marginBottom: 16, color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
        {meta.total || 0} players found · Sorted by {filters.sortBy === 'talentScore' ? 'Talent Score' : filters.sortBy === 'recent' ? 'Most Recent' : 'Most Viewed'}
      </div>

      {loading ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {[1,2,3].map(i => <div key={i} className="skeleton" style={{ height: 100 }} />)}
        </div>
      ) : players.length > 0 ? (
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
          {players.map((p: any) => (
            <div key={p.id} className="card card-hover" style={{
              display: 'flex', alignItems: 'center', justifyContent: 'space-between',
              padding: '20px 24px',
            }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div className="avatar avatar-lg">{p.fullName?.charAt(0)}</div>
                <div>
                  <div style={{ fontWeight: 600, fontSize: '1.0625rem', marginBottom: 4 }}>{p.fullName}</div>
                  <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center' }}>
                    <span className="badge badge-position">{p.primaryPosition}</span>
                    <span style={{ color: 'var(--text-muted)', fontSize: '0.8125rem' }}>
                      {p.age} yrs · {p.city}, {p.nationality}
                    </span>
                  </div>
                  <div style={{ color: 'var(--text-muted)', fontSize: '0.8125rem', marginTop: 6 }}>
                    {p.currentClub || 'Independent'} · ⚽ {p.goalsTotal} goals · 🏃 {p.sprintCount} sprints
                  </div>
                </div>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                <div style={{ textAlign: 'right' }}>
                  <div className="mono" style={{ fontSize: '1.75rem', fontWeight: 800 }}>
                    <span style={{ color: p.latestTalentScore >= 71 ? 'var(--score-elite)' : p.latestTalentScore >= 51 ? 'var(--score-advanced)' : 'var(--score-competitive)' }}>
                      {Math.round(p.latestTalentScore || 0)}
                    </span>
                  </div>
                  <span className={`badge ${scoreBadgeClass(p.latestTalentScore || 0)}`} style={{ fontSize: '0.6875rem' }}>
                    {scoreLabel(p.latestTalentScore || 0)}
                  </span>
                </div>
                <a href={`/player/${p.id}`} className="btn btn-primary btn-sm">View →</a>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>🔍</div>
          <p style={{ color: 'var(--text-secondary)' }}>No players match your filters. Try broadening your search.</p>
        </div>
      )}

      {/* Pagination */}
      {meta.totalPages > 1 && (
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 24 }}>
          {Array.from({ length: meta.totalPages }, (_, i) => (
            <button key={i} onClick={() => search({ page: String(i + 1) })}
              className={`btn ${meta.page === i + 1 ? 'btn-primary' : 'btn-secondary'} btn-sm`}>
              {i + 1}
            </button>
          ))}
        </div>
      )}
    </DashboardShell>
  );
}
