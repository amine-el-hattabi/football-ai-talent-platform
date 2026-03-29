'use client';

import { useEffect, useState } from 'react';
import { api } from '@/lib/api';
import DashboardShell from '@/components/DashboardShell';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip } from 'recharts';

export default function PlayerDashboard() {
  const [profile, setProfile] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.getPlayerProfile().then(res => {
      setProfile(res.data);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <DashboardShell>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
          {[1,2,3].map(i => (
            <div key={i} className="skeleton" style={{ height: 200 }} />
          ))}
        </div>
      </DashboardShell>
    );
  }

  if (!profile) {
    return (
      <DashboardShell>
        <div className="card" style={{ textAlign: 'center', padding: 60 }}>
          <div style={{ fontSize: '3rem', marginBottom: 16 }}>🏃</div>
          <h2>Complete Your Profile</h2>
          <p style={{ color: 'var(--text-secondary)', margin: '12px 0 24px' }}>
            Set up your profile to get started
          </p>
          <a href="/profile/edit" className="btn btn-primary">Edit Profile →</a>
        </div>
      </DashboardShell>
    );
  }

  const latestAnalysis = profile.analyses?.[0];
  const subScores = latestAnalysis?.subScores;
  const metrics = latestAnalysis?.metrics;

  const isGK = subScores?.position === 'GK' || metrics?.isGK;

  const radarData = subScores ? (isGK ? [
    { subject: 'Shot Stopping', value: subScores.shotStoppingScore, fullMark: 100 },
    { subject: 'Positioning', value: subScores.positioningScore, fullMark: 100 },
    { subject: 'Aerial', value: subScores.aerialDominanceScore, fullMark: 100 },
    { subject: 'Distribution', value: subScores.distributionScore, fullMark: 100 },
    { subject: '1v1 Ability', value: subScores.oneOnOneAbilityScore, fullMark: 100 },
    { subject: 'Consistency', value: subScores.consistencyScore, fullMark: 100 },
  ] : [
    { subject: 'Activity', value: subScores.activityScore, fullMark: 100 },
    { subject: 'Ball Involvement', value: subScores.ballInvolvementScore, fullMark: 100 },
    { subject: 'Offensive', value: subScores.offensiveScore, fullMark: 100 },
    { subject: 'Consistency', value: subScores.consistencyScore, fullMark: 100 },
  ]) : [];

  const scoreTrend = profile.analyses?.map((a: any, i: number) => ({
    match: `Match ${profile.analyses.length - i}`,
    score: a.talentScore,
  })).reverse() || [];

  const scoreLabel = (score: number) =>
    score >= 86 ? 'Exceptional' : score >= 71 ? 'Elite Potential' :
    score >= 51 ? 'Advanced' : score >= 31 ? 'Competitive' : 'Developing';

  const scoreBadgeClass = (score: number) =>
    score >= 86 ? 'badge-score-exceptional' : score >= 71 ? 'badge-score-elite' :
    score >= 51 ? 'badge-score-advanced' : score >= 31 ? 'badge-score-competitive' : 'badge-score-developing';

  const talentScore = profile.latestTalentScore || 0;

  const gkStats = metrics && isGK ? [
    { value: metrics.totalSaves, unit: '', label: 'Saves' },
    { value: `${metrics.savePct}`, unit: '%', label: 'Save %' },
    { value: metrics.goalsConceded, unit: '', label: 'Conceded' },
    { value: metrics.cleanSheet ? '✓' : '✗', unit: '', label: 'Clean Sheet' },
    { value: `${metrics.oneVsOneSuccessRate}`, unit: '%', label: '1v1 Success' },
    { value: `${metrics.crossesClaimed}/${metrics.punches}`, unit: '', label: 'Claimed / Punched' },
    { value: `${metrics.distributionAccuracy}`, unit: '%', label: 'Distribution' },
    { value: `${metrics.longPassAccuracy}`, unit: '%', label: 'Long Pass Acc.' },
    { value: metrics.sweeperActions, unit: '', label: 'Sweeper Actions' },
    { value: `${metrics.aerialSuccessRate}`, unit: '%', label: 'Aerial Success' },
  ] : null;

  const outfieldStats = metrics && !isGK ? [
    { value: `${(metrics.totalDistanceMeters / 1000).toFixed(1)}`, unit: 'km', label: 'Distance' },
    { value: metrics.sprintCount, unit: '', label: 'Sprints' },
    { value: `${metrics.ballPossessionPct}`, unit: '%', label: 'Possession' },
    { value: metrics.shotsDetected, unit: '', label: 'Shots' },
    { value: metrics.goalsDetected, unit: '', label: 'Goals' },
    { value: `${Math.round((metrics.successfulPasses / metrics.passesAttempted) * 100)}`, unit: '%', label: 'Pass Acc.' },
    { value: metrics.topSpeedKmh, unit: 'km/h', label: 'Top Speed' },
    { value: `${metrics.activeTimePct}`, unit: '%', label: 'Active Time' },
  ] : null;

  const statsToShow = gkStats || outfieldStats;

  return (
    <DashboardShell>
      {/* Welcome Header */}
      <div className="flex-between" style={{ marginBottom: 32 }}>
        <div>
          <h1 style={{ marginBottom: 4 }}>Welcome back, {profile.fullName?.split(' ')[0]}! 👋</h1>
          <p style={{ color: 'var(--text-secondary)' }}>Here&apos;s your performance overview</p>
        </div>
        <a href="/upload" className="btn btn-primary">📹 Upload Video</a>
      </div>

      {/* Profile Completion */}
      {profile.profileCompletion < 100 && (
        <div className="card" style={{ marginBottom: 24, padding: '16px 24px' }}>
          <div className="flex-between" style={{ marginBottom: 8 }}>
            <span style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>Profile Completion</span>
            <span className="mono" style={{ fontSize: '0.875rem', fontWeight: 600 }}>{profile.profileCompletion}%</span>
          </div>
          <div className="progress-bar">
            <div className="progress-bar-fill" style={{ width: `${profile.profileCompletion}%` }} />
          </div>
        </div>
      )}

      {/* Stats Row */}
      <div className="grid-3" style={{ marginBottom: 24 }}>
        {/* Talent Score */}
        <div className="card card-glow" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>
            Talent Score
          </div>
          <div className="score-display" style={{ marginBottom: 4 }}>{Math.round(talentScore)}</div>
          <div style={{ color: 'var(--text-secondary)', marginBottom: 8 }}>/ 100</div>
          <div className={`badge ${scoreBadgeClass(talentScore)}`}>
            {scoreLabel(talentScore)}
          </div>
          {scoreTrend.length > 1 && (
            <div style={{ marginTop: 12, color: 'var(--score-exceptional)', fontSize: '0.875rem', fontWeight: 500 }}>
              {scoreTrend[scoreTrend.length - 1]?.score > scoreTrend[scoreTrend.length - 2]?.score ? '▲' : '▼'}{' '}
              {Math.abs(Math.round((scoreTrend[scoreTrend.length - 1]?.score || 0) - (scoreTrend[scoreTrend.length - 2]?.score || 0)))} from last match
            </div>
          )}
        </div>

        {/* Profile Views */}
        <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>
            Profile Views
          </div>
          <div className="score-display-md mono" style={{ color: 'var(--text-primary)', marginBottom: 8 }}>
            {profile.totalProfileViews || 0}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>by scouts this week</div>
        </div>

        {/* Videos Analyzed */}
        <div className="card" style={{ textAlign: 'center', padding: '32px 24px' }}>
          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: 12 }}>
            Videos Analyzed
          </div>
          <div className="score-display-md mono" style={{ color: 'var(--text-primary)', marginBottom: 8 }}>
            {profile.analyses?.length || 0}
          </div>
          <div style={{ color: 'var(--text-secondary)', fontSize: '0.875rem' }}>matches processed</div>
        </div>
      </div>

      {/* Charts Row */}
      {subScores && (
        <div className="grid-2" style={{ marginBottom: 24 }}>
          {/* Radar Chart */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Score Breakdown</h3>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <RadarChart data={radarData}>
                  <PolarGrid stroke="rgba(255,255,255,0.1)" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#9CA3AF', fontSize: 12 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 100]} tick={false} axisLine={false} />
                  <Radar name="Score" dataKey="value" stroke="#3B82F6" fill="#3B82F6" fillOpacity={0.2} strokeWidth={2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Trend Chart */}
          <div className="card">
            <h3 style={{ marginBottom: 20 }}>Score Trend</h3>
            <div style={{ width: '100%', height: 280 }}>
              <ResponsiveContainer>
                <LineChart data={scoreTrend}>
                  <XAxis dataKey="match" tick={{ fill: '#9CA3AF', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <YAxis domain={[0, 100]} tick={{ fill: '#9CA3AF', fontSize: 12 }} axisLine={false} tickLine={false} />
                  <Tooltip contentStyle={{ background: '#1F2937', border: '1px solid rgba(255,255,255,0.1)', borderRadius: 8, color: '#F9FAFB' }} />
                  <Line type="monotone" dataKey="score" stroke="#3B82F6" strokeWidth={3} dot={{ fill: '#3B82F6', r: 5 }} activeDot={{ r: 7 }} />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Key Stats */}
      {statsToShow && (
        <div className="card" style={{ marginBottom: 24 }}>
          <h3 style={{ marginBottom: 20 }}>Key Statistics (Latest Match){isGK ? ' 🧤' : ''}</h3>
          <div className="grid-4" style={{ gap: 12 }}>
            {statsToShow.map((stat, i) => (
              <div key={i} className="stat-tile">
                <span className="stat-value">{stat.value}<small style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{stat.unit}</small></span>
                <span className="stat-label">{stat.label}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Recent Matches */}
      <div className="card">
        <div className="flex-between" style={{ marginBottom: 20 }}>
          <h3>Recent Matches</h3>
          <a href="/upload" className="btn btn-secondary btn-sm">Upload New →</a>
        </div>
        {profile.videos && profile.videos.length > 0 ? (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
            {profile.videos.map((v: any) => {
              const analysis = profile.analyses?.find((a: any) => a.videoId === v.id);
              return (
                <div key={v.id} className="card-hover" style={{
                  display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                  padding: '14px 20px', borderRadius: 'var(--radius-md)',
                  background: 'var(--bg-tertiary)', cursor: 'pointer',
                  border: '1px solid transparent',
                }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
                    <div style={{
                      width: 40, height: 40, borderRadius: 'var(--radius-sm)',
                      background: 'rgba(59,130,246,0.1)', display: 'flex',
                      alignItems: 'center', justifyContent: 'center', color: 'var(--accent-primary)',
                    }}>📹</div>
                    <div>
                      <div style={{ fontWeight: 500 }}>
                        vs {v.opponent || 'Unknown'} <span className={`badge badge-status-${v.status.toLowerCase()}`} style={{ marginLeft: 8 }}>{v.status}</span>
                      </div>
                      <div style={{ fontSize: '0.8125rem', color: 'var(--text-muted)' }}>
                        {new Date(v.matchDate).toLocaleDateString()} · {v.competition || 'Match'}
                      </div>
                    </div>
                  </div>
                  {analysis && (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span className="mono" style={{ fontSize: '1.25rem', fontWeight: 700, color: 'var(--accent-primary)' }}>
                        {Math.round(analysis.talentScore)}
                      </span>
                      <span style={{ color: 'var(--text-muted)', fontSize: '0.75rem' }}>/ 100</span>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '40px 0' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: 12 }}>📹</div>
            <p style={{ color: 'var(--text-secondary)', marginBottom: 16 }}>No matches analyzed yet</p>
            <a href="/upload" className="btn btn-primary">Upload Your First Video →</a>
          </div>
        )}
      </div>
    </DashboardShell>
  );
}
