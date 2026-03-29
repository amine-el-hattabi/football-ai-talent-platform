'use client';

import { useState } from 'react';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setSent(true);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="animate-fade-in" style={{ width: '100%', maxWidth: 420 }}>
        <div style={{ textAlign: 'center', marginBottom: 36 }}>
          <a href="/" style={{ display: 'inline-flex', alignItems: 'center', gap: 10, marginBottom: 24, textDecoration: 'none', color: 'var(--text-primary)' }}>
            <div style={{ width: 40, height: 40, borderRadius: 12, background: 'var(--accent-gradient)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>⚽</div>
            <span style={{ fontSize: '1.375rem', fontWeight: 700 }}>ScoutLens</span>
          </a>
          <h1 style={{ fontSize: '1.75rem', marginBottom: 8 }}>Reset Password</h1>
          <p style={{ color: 'var(--text-secondary)' }}>
            {sent ? 'Check your email for the reset link' : 'Enter your email to receive a reset link'}
          </p>
        </div>

        <div className="card" style={{ padding: 32 }}>
          {sent ? (
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: '3rem', marginBottom: 16 }}>📧</div>
              <p style={{ color: 'var(--text-secondary)', marginBottom: 24 }}>
                If an account exists for <strong style={{ color: 'var(--text-primary)' }}>{email}</strong>,
                you&apos;ll receive a password reset link shortly.
              </p>
              <a href="/login" className="btn btn-primary" style={{ width: '100%' }}>Back to Login</a>
            </div>
          ) : (
            <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
              <div className="input-group">
                <label>Email Address</label>
                <input className="input" type="email" value={email}
                  onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
              </div>
              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                Send Reset Link
              </button>
            </form>
          )}
        </div>
        <p style={{ textAlign: 'center', marginTop: 20, color: 'var(--text-muted)', fontSize: '0.9375rem' }}>
          Remember your password? <a href="/login">Sign In</a>
        </p>
      </div>
    </div>
  );
}
