'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { isLoggedIn, getStoredUser } from '@/lib/api';

export default function LandingPage() {
  const router = useRouter();
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (isLoggedIn()) {
      const user = getStoredUser();
      if (user?.role === 'SCOUT') router.push('/scout/dashboard');
      else if (user?.role === 'ADMIN') router.push('/admin');
      else router.push('/dashboard');
    }
  }, [router]);

  useEffect(() => {
    let current = 0;
    const target = 72;
    const duration = 1500;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      current += step;
      if (current >= target) {
        setAnimatedScore(target);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, 16);
    return () => clearInterval(timer);
  }, []);

  return (
    <div style={{ minHeight: '100vh' }}>
      {/* Navbar */}
      <nav style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '16px 32px', borderBottom: '1px solid var(--border-subtle)',
        background: 'rgba(10, 14, 23, 0.8)', backdropFilter: 'blur(20px)',
        position: 'sticky', top: 0, zIndex: 100,
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '10px',
            background: 'var(--accent-gradient)', display: 'flex',
            alignItems: 'center', justifyContent: 'center',
            fontSize: '18px', fontWeight: 800,
          }}>⚽</div>
          <span style={{ fontSize: '1.25rem', fontWeight: 700 }}>ScoutLens</span>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <a href="/login" className="btn btn-ghost">Log In</a>
          <a href="/register" className="btn btn-primary">Get Discovered →</a>
        </div>
      </nav>

      {/* Hero */}
      <section style={{
        padding: '80px 32px 60px', textAlign: 'center',
        maxWidth: 900, margin: '0 auto',
      }} className="animate-fade-in">
        <div style={{
          display: 'inline-block', padding: '6px 16px', borderRadius: 'var(--radius-full)',
          background: 'rgba(59,130,246,0.1)', border: '1px solid rgba(59,130,246,0.2)',
          fontSize: '0.8125rem', color: 'var(--accent-primary)', marginBottom: 24,
          fontWeight: 500,
        }}>
          🤖 AI-Powered Football Analytics
        </div>
        <h1 style={{ fontSize: '3.5rem', fontWeight: 800, lineHeight: 1.1, marginBottom: 20 }}>
          Every talent deserves<br />
          <span style={{
            background: 'var(--accent-gradient)',
            WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent',
          }}>to be discovered</span>
        </h1>
        <p style={{
          fontSize: '1.25rem', color: 'var(--text-secondary)',
          maxWidth: 600, margin: '0 auto 36px', lineHeight: 1.6,
        }}>
          Upload your match video. Get AI-powered performance scores.<br />
          Be seen by scouts worldwide.
        </p>
        <div style={{ display: 'flex', gap: 16, justifyContent: 'center', flexWrap: 'wrap' }}>
          <a href="/register" className="btn btn-primary btn-lg" style={{ fontSize: '1.1rem' }}>
            Get Started Free →
          </a>
          <a href="/register?role=scout" className="btn btn-secondary btn-lg">
            I&apos;m a Scout →
          </a>
        </div>
      </section>

      {/* Demo Score Card */}
      <section style={{ padding: '40px 32px 80px', maxWidth: 500, margin: '0 auto' }}>
        <div className="card card-glow" style={{
          textAlign: 'center', padding: '40px',
          animation: 'float 4s ease-in-out infinite',
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24, justifyContent: 'center' }}>
            <div className="avatar" style={{ width: 56, height: 56, fontSize: '1.25rem' }}>AB</div>
            <div style={{ textAlign: 'left' }}>
              <div style={{ fontWeight: 600 }}>Ahmed Benali</div>
              <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>
                Striker · 15 yrs · Paris
              </div>
            </div>
          </div>
          <div className="score-display" style={{ marginBottom: 8 }}>{animatedScore}</div>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 4 }}>/ 100</div>
          <div className="badge badge-score-elite" style={{ marginBottom: 24 }}>Elite Potential</div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div className="stat-tile">
              <span className="stat-value" style={{ fontSize: '1.125rem' }}>4.2</span>
              <span className="stat-label">km</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value" style={{ fontSize: '1.125rem' }}>12</span>
              <span className="stat-label">sprints</span>
            </div>
            <div className="stat-tile">
              <span className="stat-value" style={{ fontSize: '1.125rem' }}>⚽ 1</span>
              <span className="stat-label">goals</span>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section style={{
        padding: '80px 32px', background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-subtle)',
        borderBottom: '1px solid var(--border-subtle)',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: 48 }}>
            How It Works
          </h2>
          <div className="grid-3">
            {[
              { icon: '📹', title: 'Upload Your Match', desc: 'Record your match on any camera or phone. Upload the video to ScoutLens.' },
              { icon: '🤖', title: 'AI Analyzes Your Play', desc: 'Our AI tracks your movement, goals, passes, and sprints automatically.' },
              { icon: '⭐', title: 'Get Discovered', desc: 'Receive a Talent Score and be visible to scouts searching for players like you.' },
            ].map((step, i) => (
              <div key={i} className="card" style={{
                textAlign: 'center', padding: '32px 24px',
                animationDelay: `${i * 0.15}s`,
              }}>
                <div style={{ fontSize: '3rem', marginBottom: 16 }}>{step.icon}</div>
                <div style={{
                  fontSize: '0.75rem', fontWeight: 700, color: 'var(--accent-primary)',
                  marginBottom: 8, letterSpacing: '1px',
                }}>STEP {i + 1}</div>
                <h3 style={{ marginBottom: 12 }}>{step.title}</h3>
                <p style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Social Proof */}
      <section style={{ padding: '48px 32px', textAlign: 'center' }}>
        <div style={{
          display: 'flex', justifyContent: 'center', gap: 48, flexWrap: 'wrap',
          color: 'var(--text-muted)', fontSize: '1.125rem',
        }}>
          <div><span style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>500+</span> Players Analyzed</div>
          <div><span style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>50+</span> Scouts Active</div>
          <div><span style={{ color: 'var(--text-primary)', fontWeight: 700, fontFamily: "'JetBrains Mono', monospace" }}>3</span> Countries</div>
        </div>
      </section>

      {/* Pricing */}
      <section style={{
        padding: '80px 32px', background: 'var(--bg-secondary)',
        borderTop: '1px solid var(--border-subtle)',
      }}>
        <div style={{ maxWidth: 1000, margin: '0 auto' }}>
          <h2 style={{ textAlign: 'center', fontSize: '2rem', marginBottom: 12 }}>Simple Pricing</h2>
          <p style={{ textAlign: 'center', color: 'var(--text-secondary)', marginBottom: 48 }}>
            Start for free. Upgrade when you&apos;re ready.
          </p>
          <div className="grid-3">
            {[
              { name: 'Free', price: '$0', period: '/mo', features: ['1 video analysis/month', 'Basic performance report', 'Profile creation'], cta: 'Get Started' },
              { name: 'Player Pro', price: '$9.99', period: '/mo', features: ['10 video analyses/month', 'Full performance reports', 'Scout visibility', 'Highlight reels', 'Priority analysis'], cta: 'Go Pro', featured: true },
              { name: 'Scout Pro', price: '$79.99', period: '/mo', features: ['Unlimited player search', 'Advanced filters', 'Shortlists & notes', 'Player contact', 'Weekly digest alerts'], cta: 'Start Scouting' },
            ].map((plan, i) => (
              <div key={i} className={`card ${plan.featured ? 'card-glow' : ''}`} style={{
                padding: '32px',
                position: 'relative',
                border: plan.featured ? '1px solid rgba(59,130,246,0.3)' : undefined,
              }}>
                {plan.featured && (
                  <div style={{
                    position: 'absolute', top: -12, left: '50%', transform: 'translateX(-50%)',
                    background: 'var(--accent-gradient)', padding: '4px 16px',
                    borderRadius: 'var(--radius-full)', fontSize: '0.75rem', fontWeight: 600,
                  }}>POPULAR</div>
                )}
                <h3 style={{ marginBottom: 16 }}>{plan.name}</h3>
                <div style={{ marginBottom: 24 }}>
                  <span style={{ fontSize: '2.5rem', fontWeight: 800, fontFamily: "'JetBrains Mono', monospace" }}>{plan.price}</span>
                  <span style={{ color: 'var(--text-muted)' }}>{plan.period}</span>
                </div>
                <ul style={{ listStyle: 'none', marginBottom: 24, display: 'flex', flexDirection: 'column', gap: 12 }}>
                  {plan.features.map((f, j) => (
                    <li key={j} style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem' }}>
                      <span style={{ color: 'var(--score-exceptional)', marginRight: 8 }}>✓</span>{f}
                    </li>
                  ))}
                </ul>
                <a href="/register" className={`btn ${plan.featured ? 'btn-primary' : 'btn-secondary'}`} style={{ width: '100%' }}>
                  {plan.cta}
                </a>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '32px', textAlign: 'center',
        borderTop: '1px solid var(--border-subtle)',
        color: 'var(--text-muted)', fontSize: '0.875rem',
      }}>
        © 2026 ScoutLens · Privacy · Terms · Contact
      </footer>
    </div>
  );
}
