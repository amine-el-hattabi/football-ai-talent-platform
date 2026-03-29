'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import { api } from '@/lib/api';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const data = await api.login(email, password);
      if (data.user.role === 'SCOUT') router.push('/scout/dashboard');
      else if (data.user.role === 'ADMIN') router.push('/admin');
      else router.push('/dashboard');
    } catch (err: any) {
      setError(err.message || 'Login failed');
    } finally {
      setLoading(false);
    }
  };

  const quickLogin = async (email: string) => {
    setEmail(email);
    setPassword('password123');
    setLoading(true);
    try {
      const data = await api.login(email, 'password123');
      if (data.user.role === 'SCOUT') router.push('/scout/dashboard');
      else if (data.user.role === 'ADMIN') router.push('/admin');
      else router.push('/dashboard');
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      padding: 24,
    }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 24, textDecoration: 'none', color: 'var(--text-primary)' }}>
            <div style={{
              width: 40, height: 40, borderRadius: 12,
              background: 'var(--accent-gradient)', display: 'flex',
              alignItems: 'center', justifyContent: 'center', fontSize: 20,
            }}>⚽</div>
            <span style={{ fontSize: '1.375rem', fontWeight: 700 }}>ScoutLens</span>
          </a>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 8 }}>Welcome back</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Sign in to your account</p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
            {error && (
              <div style={{
                padding: '10px 14px', borderRadius: 'var(--radius-md)',
                background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)',
                color: 'var(--status-error)', fontSize: '0.875rem',
              }}>{error}</div>
            )}
            <div className="input-group">
              <label>Email</label>
              <input className="input" type="email" value={email}
                onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
            </div>
            <div className="input-group">
              <label>Password</label>
              <input className="input" type="password" value={password}
                onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" required />
            </div>
            <button type="submit" className="btn btn-primary btn-lg" disabled={loading}
              style={{ width: '100%' }}>
              {loading ? 'Signing in...' : 'Sign In'}
            </button>
          </form>

          <div style={{ marginTop: 20, textAlign: 'center' }}>
            <a href="/forgot-password" style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Forgot password?
            </a>
          </div>
        </div>

        {/* Quick Login for Demo */}
        <div className="card" style={{ marginTop: 16, padding: 20 }}>
          <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)', marginBottom: 12, textAlign: 'center' }}>
            Quick Demo Login
          </div>
          <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center' }}>
            <button onClick={() => quickLogin('ahmed@scoutlens.com')} className="btn btn-secondary btn-sm">
              🏃 Player
            </button>
            <button onClick={() => quickLogin('scout@scoutlens.com')} className="btn btn-secondary btn-sm">
              🔍 Scout
            </button>
            <button onClick={() => quickLogin('admin@scoutlens.com')} className="btn btn-secondary btn-sm">
              ⚙️ Admin
            </button>
          </div>
        </div>

        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          Don&apos;t have an account? <a href="/register">Sign Up</a>
        </p>
      </div>
    </div>
  );
}
