'use client';

import { useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';

export default function UploadPage() {
  const [step, setStep] = useState<'form' | 'uploading' | 'done'>('form');
  const [progress, setProgress] = useState(0);
  const [formData, setFormData] = useState({
    fileName: '', matchDate: '', jerseyNumber: '', opponent: '',
    competition: '', matchHalf: 'FULL',
  });
  const [result, setResult] = useState<any>(null);
  const [error, setError] = useState('');

  const update = (field: string, value: string) =>
    setFormData(prev => ({ ...prev, [field]: value }));

  const handleFileSelect = () => {
    update('fileName', 'match_recording.mp4');
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.fileName) { setError('Please select a video file'); return; }
    if (!formData.matchDate || !formData.jerseyNumber) { setError('Match date and jersey number are required'); return; }
    setError('');
    setStep('uploading');

    // Simulate upload progress
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 100) { clearInterval(interval); return 100; }
        return prev + Math.random() * 15 + 5;
      });
    }, 300);

    setTimeout(async () => {
      clearInterval(interval);
      setProgress(100);
      try {
        const res = await api.uploadVideo({
          ...formData,
          durationSeconds: 2700,
        });
        setResult(res.data);
        setStep('done');
      } catch (err: any) {
        setError(err.message);
        setStep('form');
      }
    }, 3000);
  };

  return (
    <DashboardShell>
      <h1 style={{ marginBottom: 32 }}>Upload Match Video</h1>

      {step === 'form' && (
        <div style={{ maxWidth: 640 }}>
          {error && (
            <div style={{ padding: '10px 14px', borderRadius: 'var(--radius-md)', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', color: 'var(--status-error)', fontSize: '0.875rem', marginBottom: 20 }}>
              {error}
            </div>
          )}

          {/* Drop Zone */}
          <div className="card card-hover" onClick={handleFileSelect} style={{
            textAlign: 'center', padding: '48px 24px', cursor: 'pointer', marginBottom: 24,
            border: formData.fileName ? '1px solid var(--accent-primary)' : '2px dashed var(--border-medium)',
            background: formData.fileName ? 'rgba(59,130,246,0.05)' : 'var(--surface-glass)',
          }}>
            <div style={{ fontSize: '3rem', marginBottom: 16 }}>
              {formData.fileName ? '✅' : '📁'}
            </div>
            <div style={{ fontWeight: 600, marginBottom: 8 }}>
              {formData.fileName || 'Drag & drop your video or click to browse'}
            </div>
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              MP4, MOV, AVI · Max 2GB · 720p minimum · 5-120 min
            </div>
          </div>

          {/* Match Details Form */}
          <form onSubmit={handleSubmit}>
            <h3 style={{ marginBottom: 16 }}>Match Details</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
              <div className="grid-2">
                <div className="input-group">
                  <label>Match Date *</label>
                  <input className="input" type="date" value={formData.matchDate} onChange={e => update('matchDate', e.target.value)} required />
                </div>
                <div className="input-group">
                  <label>Jersey Number *</label>
                  <input className="input" type="number" value={formData.jerseyNumber} onChange={e => update('jerseyNumber', e.target.value)} placeholder="9" min="1" max="99" required />
                </div>
              </div>
              <div className="grid-2">
                <div className="input-group">
                  <label>Opponent</label>
                  <input className="input" value={formData.opponent} onChange={e => update('opponent', e.target.value)} placeholder="FC Lyon U16" />
                </div>
                <div className="input-group">
                  <label>Competition</label>
                  <input className="input" value={formData.competition} onChange={e => update('competition', e.target.value)} placeholder="Regional League" />
                </div>
              </div>
              <div className="input-group">
                <label>Half</label>
                <select className="input" value={formData.matchHalf} onChange={e => update('matchHalf', e.target.value)}>
                  <option value="FULL">Full Match</option>
                  <option value="FIRST">First Half</option>
                  <option value="SECOND">Second Half</option>
                </select>
              </div>

              {/* Tips */}
              <div className="card" style={{ padding: 16, background: 'rgba(245,158,11,0.05)', border: '1px solid rgba(245,158,11,0.15)' }}>
                <div style={{ fontWeight: 600, color: 'var(--score-advanced)', marginBottom: 8, fontSize: '0.875rem' }}>📹 Recording Tips</div>
                <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: 6, fontSize: '0.8125rem', color: 'var(--text-secondary)' }}>
                  <li>💡 Place camera at midfield, elevated position</li>
                  <li>💡 Keep camera stable (use a tripod if possible)</li>
                  <li>💡 Ensure good lighting conditions</li>
                  <li>💡 Record in landscape mode</li>
                </ul>
              </div>

              <button type="submit" className="btn btn-primary btn-lg" style={{ width: '100%' }}>
                Upload & Analyze →
              </button>
            </div>
          </form>
        </div>
      )}

      {step === 'uploading' && (
        <div className="card" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }} className="animate-pulse">📡</div>
          <h2 style={{ marginBottom: 24 }}>Uploading...</h2>
          <div className="progress-bar" style={{ height: 12, marginBottom: 16 }}>
            <div className="progress-bar-fill" style={{ width: `${Math.min(progress, 100)}%` }} />
          </div>
          <div className="mono" style={{ fontSize: '1.25rem', fontWeight: 600, marginBottom: 8 }}>
            {Math.min(Math.round(progress), 100)}%
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem' }}>
            ⚠️ Please don&apos;t close this page
          </p>
        </div>
      )}

      {step === 'done' && (
        <div className="card card-glow" style={{ maxWidth: 480, margin: '0 auto', textAlign: 'center', padding: 48 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>✅</div>
          <h2 style={{ marginBottom: 12 }}>Upload Complete!</h2>
          <p style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>
            Your video is queued for AI analysis
          </p>
          {result && (
            <div style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24 }}>
              Queue position: {result.queuePosition} · Est. time: ~{result.estimatedProcessingMinutes} minutes
            </div>
          )}
          <div style={{ padding: '16px', background: 'rgba(59,130,246,0.1)', borderRadius: 'var(--radius-md)', marginBottom: 24 }}>
            <div className="animate-pulse" style={{ color: 'var(--accent-primary)' }}>
              🤖 Processing your video...
            </div>
          </div>
          <p style={{ color: 'var(--text-muted)', fontSize: '0.875rem', marginBottom: 24 }}>
            We&apos;ll notify you when your analysis is ready!
          </p>
          <a href="/dashboard" className="btn btn-primary" style={{ width: '100%' }}>Go to Dashboard →</a>
        </div>
      )}
    </DashboardShell>
  );
}
