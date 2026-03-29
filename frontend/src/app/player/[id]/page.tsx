'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer } from 'recharts';

export default function PlayerProfilePage() {
  const params = useParams();
  const [player, setPlayer] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (params.id) {
      api.getPlayerById(params.id as string).then(res => {
        setPlayer(res.data);
        setLoading(false);
      }).catch(() => setLoading(false));
    }
  }, [params.id]);

  if (loading) return <DashboardShell><div className="skeleton" style={{ height: 400 }} /></DashboardShell>;
  if (!player) return <DashboardShell><div className="card" style={{ textAlign: 'center', padding: 60 }}><h2>Player not found</h2></div></DashboardShell>;

  const latestAnalysis = player.analyses?.[0];
  const subScores = latestAnalysis?.subScores;
  const metrics = latestAnalysis?.metrics;
  const isGK = subScores?.position === 'GK' || metrics?.isGK;

  const radarData = subScores ? (isGK ? [
    { subject: 'Shot Stopping', value: subScores.shotStoppingScore },
    { subject: 'Positioning', value: subScores.positioningScore },
    { subject: 'Aerial', value: subScores.aerialDominanceScore },
    { subject: 'Distribution', value: subScores.distributionScore },
    { subject: '1v1 Ability', value: subScores.oneOnOneAbilityScore },
    { subject: 'Consistency', value: subScores.consistencyScore },
  ] : [
    { subject: 'Activity', value: subScores.activityScore },
    { subject: 'Ball Inv.', value: subScores.ballInvolvementScore },
    { subject: 'Offensive', value: subScores.offensiveScore },
    { subject: 'Consistency', value: subScores.consistencyScore },
  ]) : [];

  const scoreLabel = (s: number) => s >= 86 ? 'Exceptional' : s >= 71 ? 'Elite Potential' : s >= 51 ? 'Advanced' : s >= 31 ? 'Competitive' : 'Developing';
  const scoreBadge = (s: number) => s >= 86 ? 'badge-score-exceptional' : s >= 71 ? 'badge-score-elite' : s >= 51 ? 'badge-score-advanced' : s >= 31 ? 'badge-score-competitive' : 'badge-score-developing';

  const gkStats = metrics && isGK ? [
    { value: `${metrics.totalSaves}`, label: 'Saves' },
    { value: `${metrics.savePct}%`, label: 'Save %' },
    { value: `${metrics.goalsConceded}`, label: 'Conceded' },
    { value: metrics.cleanSheet ? '✓ Yes' : '✗ No', label: 'Clean Sheet' },
    { value: `${metrics.oneVsOneSuccessRate}%`, label: '1v1 Success' },
    { value: `${metrics.crossesClaimed}/${metrics.punches}`, label: 'Claimed / Punched' },
    { value: `${metrics.distributionAccuracy}%`, label: 'Distribution Acc.' },
    { value: `${metrics.longPassAccuracy}%`, label: 'Long Pass Acc.' },
    { value: `${metrics.sweeperActions}`, label: 'Sweeper Actions' },
    { value: `${metrics.aerialSuccessRate}%`, label: 'Aerial Success' },
  ] : null;

  const outfieldStats = metrics && !isGK ? [
    { value: `${(metrics.totalDistanceMeters / 1000).toFixed(1)}km`, label: 'Distance' },
    { value: `${metrics.sprintCount}`, label: 'Sprints' },
    { value: `${metrics.ballPossessionPct}%`, label: 'Possession' },
    { value: `${metrics.goalsDetected}`, label: 'Goals' },
    { value: `${metrics.shotsDetected}`, label: 'Shots' },
    { value: `${metrics.topSpeedKmh} km/h`, label: 'Top Speed' },
    { value: `${Math.round((metrics.successfulPasses / metrics.passesAttempted) * 100)}%`, label: 'Pass Acc.' },
    { value: `${metrics.activeTimePct}%`, label: 'Active Time' },
  ] : null;

  const matchStats = gkStats || outfieldStats;

  return (
    <DashboardShell>
      <a href="/scout/discover" style={{ color: 'var(--text-muted)', fontSize: '0.875rem', display: 'inline-block', marginBottom: 24 }}>← Back to Search</a>

      {/* Profile Header */}
      <div className="card" style={{ padding: 32, marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 24, alignItems: 'flex-start', flexWrap: 'wrap' }}>
          <div className="avatar avatar-xl">{player.fullName?.charAt(0)}</div>
          <div style={{ flex: 1 }}>
            <h1 style={{ marginBottom: 4 }}>{player.fullName}</h1>
            <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap', alignItems: 'center', marginBottom: 8 }}>
              <span className="badge badge-position">{player.primaryPosition}</span>
              {isGK && <span style={{ fontSize: '1.25rem' }}>🧤</span>}
              <span style={{ color: 'var(--text-secondary)' }}>
                {player.preferredFoot === 'RIGHT' ? 'Right' : player.preferredFoot === 'LEFT' ? 'Left' : 'Both'}-footed
              </span>
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 4 }}>
              {player.age} years old · {player.city}, {player.nationality}
            </div>
            <div style={{ color: 'var(--text-secondary)', fontSize: '0.9375rem', marginBottom: 12 }}>
              {player.currentClub || 'Independent'} {player.height ? `· ${player.height}cm` : ''} {player.weight ? `· ${player.weight}kg` : ''}
            </div>
            {player.bio && <p style={{ color: 'var(--text-secondary)', fontStyle: 'italic', fontSize: '0.9375rem' }}>&quot;{player.bio}&quot;</p>}
          </div>
        </div>
      </div>

      {/* Score & Radar */}
      <div className="grid-2" style={{ marginBottom: 24 }}>
        <div className="card card-glow" style={{ textAlign: 'center', padding: 32 }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: 1, marginBottom: 12 }}>
            {isGK ? 'GK Talent Score' : 'Latest Score'}
          </div>
          <div className="score-display">{Math.round(player.latestTalentScore || 0)}</div>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>/ 100</div>
          <div className={`badge ${scoreBadge(player.latestTalentScore || 0)}`}>{scoreLabel(player.latestTalentScore || 0)}</div>
          {player.scoreTrend && player.scoreTrend.length > 1 && (
            <div style={{ marginTop: 16, color: 'var(--text-muted)', fontSize: '0.875rem' }}>
              Trend: {player.scoreTrend.map((s: number) => Math.round(s)).join(' → ')}
            </div>
          )}
        </div>
        {radarData.length > 0 && (
          <div className="card">
            <h3 style={{ marginBottom: 16 }}>Performance Breakdown{isGK ? ' 🧤' : ''}</h3>
            <ResponsiveContainer width="100%" height={280}>
              <RadarChart data={radarData}>
                <PolarGrid stroke="rgba(255,255,255,0.1)" />
                <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 11 }} />
                <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                <Radar dataKey="value" stroke={isGK ? '#10B981' : '#3B82F6'} fill={isGK ? '#10B981' : '#3B82F6'} fillOpacity={0.2} strokeWidth={2} />
              </RadarChart>
            </ResponsiveContainer>
          </div>
        )}
      </div>

      {/* Key Stats */}
      {matchStats && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>Latest Match Stats{isGK ? ' 🧤' : ''}</h3>
          <div className="grid-4" style={{ gap: 12 }}>
            {matchStats.map((s, i) => (
              <div key={i} className="stat-tile">
                <span className="stat-value">{s.value}</span>
                <span className="stat-label">{s.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Match History */}
      {player.analyses && player.analyses.length > 0 && (
        <div className="card">
          <h3 style={{ marginBottom: 20 }}>Match History</h3>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {player.analyses.map((a: any, i: number) => (
              <div key={i} style={{
                display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                padding: '12px 16px', borderRadius: 'var(--radius-md)', background: 'var(--bg-tertiary)',
              }}>
                <div style={{ fontSize: '0.9375rem', color: 'var(--text-secondary)' }}>
                  {a.completedAt ? new Date(a.completedAt).toLocaleDateString() : 'Unknown date'}
                </div>
                <div className="mono" style={{ fontWeight: 700, color: 'var(--accent-primary)' }}>
                  {Math.round(a.talentScore)} / 100
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </DashboardShell>
  );
}

