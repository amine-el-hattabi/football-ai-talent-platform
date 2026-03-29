'use client';

import { useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { api } from '@/lib/api';

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const defaultRole = searchParams.get('role') === 'scout' ? 'SCOUT' : 'PLAYER';

  const [role, setRole] = useState(defaultRole);
  const [formData, setFormData] = useState({
    email: '', password: '', fullName: '', dateOfBirth: '', guardianEmail: '',
    nationality: '', city: '', preferredFoot: 'RIGHT', primaryPosition: 'ST',
    organization: '', title: '', country: '',
  });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const update = (field: string, value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.register({ ...formData, role });
      if (data.user.role === 'SCOUT') router.push('/scout/dashboard');
      else router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: 480 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 24, textDecoration: 'none', color: 'var(--text-primary)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>⚽</div>
            <span style={{ fontSize: '1.375rem', fontWeight: 700 }}>ScoutLens</span>
          </a>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 8 }}>Create your account</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Join ScoutLens and start your journey</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {/* Role Toggle */}
          <div style={{
            display: 'flex', background: 'var(--bg-tertiary)', borderRadius: 'var(--radius-md)',
            padding: 4, marginBottom: 24,
          }}>
            {['PLAYER', 'SCOUT'].map(r => (
              <button key={r} onClick={() => setRole(r)}
                style={{
                  flex: 1, padding: '10px', borderRadius: 'var(--radius-sm)', border: 'none',
                  background: role === r ? 'var(--accent-gradient)' : 'transparent',
                  color: role === r ? 'white' : 'var(--text-secondary)',
                  fontWeight: 600, cursor: 'pointer', fontFamily: 'inherit', fontSize: '0.9375rem',
                  transition: 'all var(--transition-fast)',
                }}>
                {r === 'PLAYER' ? '🏃 Player' : '🔍 Scout'}
              </button>
            ))}
          </div>

          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {error && (
              <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--status-error)', fontSize: '0.875rem' }}>
                {error}
              </div>
            )}

            <div className="grid-2">
              <div className="input-group">
                <label>Full Name *</label>
                <input className="input" value={formData.fullName} onChange={e => update('fullName', e.target.value)} placeholder="John Doe" required />
              </div>
              <div className="input-group">
                <label>Email *</label>
                <input className="input" type="email" value={formData.email} onChange={e => update('email', e.target.value)} placeholder="you@example.com" required />
              </div>
            </div>

            <div className="input-group">
              <label>Password *</label>
              <input className="input" type="password" value={formData.password} onChange={e => update('password', e.target.value)} placeholder="Min 8 characters" required minLength={8} />
            </div>

            {role === 'PLAYER' && (
              <>
                <div className="grid-2">
                  <div className="input-group">
                    <label>Date of Birth *</label>
                    <input className="input" type="date" value={formData.dateOfBirth} onChange={e => update('dateOfBirth', e.target.value)} required />
                  </div>
                  <div className="input-group">
                    <label>Nationality</label>
                    <input className="input" value={formData.nationality} onChange={e => update('nationality', e.target.value)} placeholder="French" />
                  </div>
                </div>
                <div className="grid-2">
                  <div className="input-group">
                    <label>City</label>
                    <input className="input" value={formData.city} onChange={e => update('city', e.target.value)} placeholder="Paris" />
                  </div>
                  <div className="input-group">
                    <label>Position</label>
                    <select className="input" value={formData.primaryPosition} onChange={e => update('primaryPosition', e.target.value)}>
                      {['GK','CB','LB','RB','CDM','CM','CAM','LW','RW','ST','CF'].map(p => (
                        <option key={p} value={p}>{p}</option>
                      ))}
                    </select>
                  </div>
                </div>
                <div className="input-group">
                  <label>Preferred Foot</label>
                  <select className="input" value={formData.preferredFoot} onChange={e => update('preferredFoot', e.target.value)}>
                    <option value="RIGHT">Right</option>
                    <option value="LEFT">Left</option>
                    <option value="BOTH">Both</option>
                  </select>
                </div>
                <div className="input-group">
                  <label>Parent/Guardian Email (required if under 16)</label>
                  <input className="input" type="email" value={formData.guardianEmail} onChange={e => update('guardianEmail', e.target.value)} placeholder="parent@example.com" />
                </div>
              </>
            )}

            {role === 'SCOUT' && (
              <>
                <div className="grid-2">
                  <div className="input-group">
                    <label>Organization</label>
                    <input className="input" value={formData.organization} onChange={e => update('organization', e.target.value)} placeholder="FC Barcelona Academy" />
                  </div>
                  <div className="input-group">
                    <label>Title / Role</label>
                    <input className="input" value={formData.title} onChange={e => update('title', e.target.value)} placeholder="Head Youth Scout" />
                  </div>
                </div>
                <div className="input-group">
                  <label>Country *</label>
                  <input className="input" value={formData.country} onChange={e => update('country', e.target.value)} placeholder="France" required />
                </div>
              </>
            )}

            <button type="submit" className="btn btn-primary btn-lg" disabled={loading} style={{ width: '100%', marginTop: 8 }}>
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          Already have an account? <a href="/login">Sign In</a>
        </p>
      </div>
    </div>
  );
}
