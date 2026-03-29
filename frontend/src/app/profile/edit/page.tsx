'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function ProfileEditPage() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    api.getPlayerProfile().then(res => {
      setProfile(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await api.updatePlayerProfile(profile);
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch (err) {
      console.error(err);
    } finally {
      setSaving(false);
    }
  };

  const update = (field: string, value: any) =>
    setProfile((prev: any) => ({ ...prev, [field]: value }));

  if (loading) return <DashboardShell><div className="skeleton" style={{ height: 400 }} /></DashboardShell>;

  return (
    <DashboardShell>
      <div className="flex-between" style={{ marginBottom: 32 }}>
        <h1>Edit Profile</h1>
        {saved && <span style={{ color: 'var(--score-exceptional)', fontWeight: 500 }}>✓ Saved!</span>}
      </div>

      <form onSubmit={handleSave} style={{ maxWidth: 640, display: 'flex', flexDirection: 'column', gap: 24 }}>
        {/* Avatar */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 20 }}>
          <div className="avatar avatar-xl">{profile?.fullName?.charAt(0) || '?'}</div>
          <div>
            <div style={{ fontWeight: 600, fontSize: '1.25rem' }}>{profile?.fullName}</div>
            <div style={{ color: 'var(--text-secondary)' }}>{profile?.primaryPosition} · {profile?.currentClub || 'No club'}</div>
            <div style={{ marginTop: 8 }}>
              <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 4 }}>
                Profile completion: {profile?.profileCompletion}%
              </div>
              <div className="progress-bar" style={{ width: 200, height: 6 }}>
                <div className="progress-bar-fill" style={{ width: `${profile?.profileCompletion}%` }} />
              </div>
            </div>
          </div>
        </div>

        {/* Personal */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Personal Info</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2">
              <div className="input-group">
                <label>Full Name</label>
                <input className="input" value={profile?.fullName || ''} onChange={e => update('fullName', e.target.value)} />
              </div>
              <div className="input-group">
                <label>Nationality</label>
                <input className="input" value={profile?.nationality || ''} onChange={e => update('nationality', e.target.value)} />
              </div>
            </div>
            <div className="input-group">
              <label>City</label>
              <input className="input" value={profile?.city || ''} onChange={e => update('city', e.target.value)} />
            </div>
          </div>
        </div>

        {/* Physical */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Physical</h3>
          <div className="grid-2">
            <div className="input-group">
              <label>Height (cm)</label>
              <input className="input" type="number" value={profile?.height || ''} onChange={e => update('height', parseInt(e.target.value) || null)} />
            </div>
            <div className="input-group">
              <label>Weight (kg)</label>
              <input className="input" type="number" value={profile?.weight || ''} onChange={e => update('weight', parseInt(e.target.value) || null)} />
            </div>
          </div>
        </div>

        {/* Football */}
        <div className="card">
          <h3 style={{ marginBottom: 16 }}>Football Info</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            <div className="grid-2">
              <div className="input-group">
                <label>Primary Position</label>
                <select className="input" value={profile?.primaryPosition || ''} onChange={e => update('primaryPosition', e.target.value)}>
                  {['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST','CF'].map(p => <option key={p} value={p}>{p}</option>)}
                </select>
              </div>
              <div className="input-group">
                <label>Preferred Foot</label>
                <select className="input" value={profile?.preferredFoot || ''} onChange={e => update('preferredFoot', e.target.value)}>
                  <option value="RIGHT">Right</option>
                  <option value="LEFT">Left</option>
                  <option value="BOTH">Both</option>
                </select>
              </div>
            </div>
            <div className="grid-2">
              <div className="input-group">
                <label>Current Club</label>
                <input className="input" value={profile?.currentClub || ''} onChange={e => update('currentClub', e.target.value)} />
              </div>
              <div className="input-group">
                <label>Years Experience</label>
                <input className="input" type="number" value={profile?.yearsExperience || ''} onChange={e => update('yearsExperience', parseInt(e.target.value) || null)} />
              </div>
            </div>
            <div className="input-group">
              <label>Bio (500 chars max)</label>
              <textarea className="input" value={profile?.bio || ''} onChange={e => update('bio', e.target.value)} maxLength={500} rows={3} />
            </div>
          </div>
        </div>

        <button type="submit" className="btn btn-primary btn-lg" disabled={saving} style={{ width: '100%' }}>
          {saving ? 'Saving...' : 'Save Profile'}
        </button>
      </form>
    </DashboardShell>
  );
}
