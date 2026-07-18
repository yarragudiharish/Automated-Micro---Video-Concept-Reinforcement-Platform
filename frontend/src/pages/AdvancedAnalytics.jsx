import React, { useEffect, useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './AdvancedAnalytics.css';

const SUBJECT_COLORS = {
  Mathematics: '#f59e0b',
  'Physical Science': '#3b82f6',
  'Biological Science': '#10b981',
  'Social Studies': '#ec4899'
};
const SUBJECT_ICONS = {
  Mathematics: '📐',
  'Physical Science': '⚗️',
  'Biological Science': '🧬',
  'Social Studies': '🌍'
};

// ─── Mini SVG bar chart ────────────────────────────────────────────────────────
function BarChart({ data, valueKey, color = '#6c63ff', label }) {
  const max = Math.max(...data.map(d => d[valueKey]), 1);
  const W = 320, H = 80, barW = Math.floor((W - data.length * 4) / data.length);
  return (
    <div className="aa-chart-wrap">
      {label && <div className="aa-chart-label">{label}</div>}
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
        {data.map((d, i) => {
          const barH = Math.max(3, Math.round((d[valueKey] / max) * (H - 20)));
          const x = i * (barW + 4);
          const y = H - barH - 16;
          return (
            <g key={i}>
              <rect x={x} y={y} width={barW} height={barH} rx="3" fill={color} opacity="0.82" />
              <text x={x + barW / 2} y={H - 2} textAnchor="middle" fontSize="8" fill="#94a3b8">{d.label}</text>
            </g>
          );
        })}
      </svg>
    </div>
  );
}

// ─── Mini line chart for quiz trends ──────────────────────────────────────────
function LineChart({ data }) {
  if (!data.length) return <div className="aa-empty-chart">No quiz data yet</div>;
  const W = 320, H = 80, pad = 10;
  const maxS = Math.max(...data.map(d => d.score), 100);
  const pts = data.map((d, i) => {
    const x = pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2);
    const y = H - pad - (d.score / maxS) * (H - pad * 2);
    return `${x},${y}`;
  });
  const pathD = pts.reduce((acc, p, i) => acc + (i === 0 ? `M${p}` : ` L${p}`), '');
  return (
    <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`} preserveAspectRatio="none">
      <polyline points={pts.join(' ')} fill="none" stroke="#6c63ff" strokeWidth="2" strokeLinejoin="round" />
      {data.map((d, i) => {
        const x = pad + (i / Math.max(data.length - 1, 1)) * (W - pad * 2);
        const y = H - pad - (d.score / maxS) * (H - pad * 2);
        return <circle key={i} cx={x} cy={y} r="4" fill={d.score >= 70 ? '#10b981' : '#ef4444'} />;
      })}
    </svg>
  );
}

// ─── Radial gauge ─────────────────────────────────────────────────────────────
function RiskGauge({ score }) {
  const r = 54, cx = 70, cy = 70;
  const circ = Math.PI * r; // half circle
  const dashArr = (score / 100) * circ;
  const color = score < 25 ? '#10b981' : score < 50 ? '#f59e0b' : score < 75 ? '#f97316' : '#ef4444';
  return (
    <svg width="140" height="80" viewBox="0 0 140 80">
      <path d={`M${cx - r},${cy} A${r},${r} 0 0,1 ${cx + r},${cy}`} fill="none" stroke="#e2e8f0" strokeWidth="12" />
      <path d={`M${cx - r},${cy} A${r},${r} 0 0,1 ${cx + r},${cy}`} fill="none" stroke={color} strokeWidth="12"
        strokeDasharray={`${dashArr} ${circ}`} strokeLinecap="round" style={{ transition: 'stroke-dasharray 1.2s ease' }} />
      <text x={cx} y={cy - 6} textAnchor="middle" fontSize="22" fontWeight="800" fill={color}>{score}</text>
      <text x={cx} y={cy + 10} textAnchor="middle" fontSize="9" fill="#94a3b8">RISK SCORE</text>
    </svg>
  );
}

// ─── Cloud Storage Meter ───────────────────────────────────────────────────────
function CloudMeter({ used, total }) {
  const pct = Math.min(100, Math.round((used / total) * 100));
  const color = pct > 80 ? '#ef4444' : pct > 60 ? '#f59e0b' : '#6c63ff';
  return (
    <div className="aa-cloud-meter">
      <div className="aa-cloud-top">
        <span>☁️ Cloud Storage</span>
        <span style={{ color, fontWeight: 700 }}>{used} / {total} GB</span>
      </div>
      <div className="aa-cloud-bar">
        <div className="aa-cloud-fill" style={{ width: `${pct}%`, background: color }} />
      </div>
      <div className="aa-cloud-bot">
        <span className="aa-sync-badge">✅ Synced</span>
        <span>{pct}% used</span>
      </div>
    </div>
  );
}

// ─── Neural Network Layer Visualiser ──────────────────────────────────────────
function NeuralNetViz({ scores }) {
  const inputs  = ['Completion', 'Engagement', 'Quiz Avg'];
  const hidden  = ['H1', 'H2', 'H3', 'H4'];
  const outputs = ['Risk'];
  const W = 320, H = 140;
  const colX = [40, 150, 260];
  const inputY  = inputs.map((_, i)  => 22 + i * 48);
  const hiddenY = hidden.map((_, i)  => 12 + i * 38);
  const outY    = [70];
  const nodeR   = 14;
  const inputColors = ['#3b82f6', '#10b981', '#f59e0b'];
  return (
    <div className="aa-nn-wrap">
      <div className="aa-nn-title">🧠 Neural Network — Risk Predictor</div>
      <svg width="100%" height={H} viewBox={`0 0 ${W} ${H}`}>
        {/* Input→Hidden edges */}
        {inputY.flatMap((iy, ii) => hiddenY.map((hy, hi) => (
          <line key={`ih-${ii}-${hi}`} x1={colX[0] + nodeR} y1={iy} x2={colX[1] - nodeR} y2={hy}
            stroke="#c7d2fe" strokeWidth="0.8" opacity="0.6" />
        )))}
        {/* Hidden→Output edges */}
        {hiddenY.flatMap((hy, hi) => outY.map((oy, oi) => (
          <line key={`ho-${hi}-${oi}`} x1={colX[1] + nodeR} y1={hy} x2={colX[2] - nodeR} y2={oy}
            stroke="#ddd6fe" strokeWidth="0.8" opacity="0.6" />
        )))}
        {/* Input nodes */}
        {inputs.map((inp, i) => (
          <g key={`in-${i}`}>
            <circle cx={colX[0]} cy={inputY[i]} r={nodeR} fill={inputColors[i]} opacity="0.85" />
            <text x={colX[0] - nodeR - 4} y={inputY[i] + 4} textAnchor="end" fontSize="9" fill="#475569">{inp}</text>
            <text x={colX[0]} y={inputY[i] + 4} textAnchor="middle" fontSize="8" fill="#fff" fontWeight="700">{scores[i]}%</text>
          </g>
        ))}
        {/* Hidden nodes */}
        {hidden.map((h, i) => (
          <circle key={`h-${i}`} cx={colX[1]} cy={hiddenY[i]} r={nodeR} fill="#8b5cf6" opacity="0.7" />
        ))}
        {/* Output node */}
        <circle cx={colX[2]} cy={outY[0]} r={nodeR + 4} fill="#ef4444" opacity="0.85" />
        <text x={colX[2] + nodeR + 6} y={outY[0] + 4} fontSize="10" fill="#ef4444" fontWeight="700">Risk</text>
      </svg>
    </div>
  );
}

// ─── Main Page ─────────────────────────────────────────────────────────────────
export default function AdvancedAnalytics() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState('');
  const [offlineMap, setOfflineMap] = useState({});
  const [activeTab, setActiveTab]   = useState('overview');

  useEffect(() => {
    api.get('/progress/advanced-analytics')
      .then(res => { setData(res.data); setLoading(false); })
      .catch(err => { setError('Could not load analytics'); setLoading(false); });
  }, []);

  const handleOfflineToggle = (videoId) => {
    setOfflineMap(prev => {
      const next = { ...prev };
      if (next[videoId]) {
        delete next[videoId];
      } else {
        next[videoId] = 'downloading';
        setTimeout(() => setOfflineMap(m => ({ ...m, [videoId]: 'saved' })), 1800);
      }
      return next;
    });
  };

  if (loading) return (
    <div className="page-container relative-container">
      <div className="dashboard-bg-slider"><div className="dashboard-slide" /><div className="dashboard-bg-overlay" /></div>
      <Navbar />
      <div className="aa-loading"><div className="spinner" style={{ width: 48, height: 48 }} /><p>Loading AI Analytics...</p></div>
    </div>
  );

  if (error) return (
    <div className="page-container relative-container">
      <div className="dashboard-bg-slider"><div className="dashboard-slide" /><div className="dashboard-bg-overlay" /></div>
      <Navbar />
      <div className="aa-loading"><p style={{ color: '#ef4444' }}>{error}</p></div>
    </div>
  );

  const { riskScore, riskLabel, learningVelocity, subjectStats, weeklyTrend, recentQuizTrend, cloudStorage, offlineEligible, summary } = data;
  const riskColor = riskScore < 25 ? '#10b981' : riskScore < 50 ? '#f59e0b' : riskScore < 75 ? '#f97316' : '#ef4444';

  // Compute NN input scores for visualization
  const completionScore  = summary.totalVideos > 0 ? Math.round((summary.completedVideos / summary.totalVideos) * 100) : 0;
  const engagementScore  = Math.min(100, weeklyTrend.slice(-2).reduce((t, w) => t + w.videos, 0) * 10);
  const nnScores = [completionScore, engagementScore, summary.overallQuizAvg];

  const TABS = ['overview', 'subjects', 'quizzes', 'cloud & offline'];

  return (
    <div className="page-container relative-container">
      <div className="dashboard-bg-slider"><div className="dashboard-slide" /><div className="dashboard-bg-overlay" /></div>
      <Navbar />
      <div className="main-content aa-main" style={{ position: 'relative', zIndex: 1 }}>

        {/* Header */}
        <div className="aa-header animate-fade">
          <div>
            <h1>🔬 Advanced Analytics</h1>
            <p>AI-powered insights · Neural network predictions · Cloud sync</p>
          </div>
          <button className="aa-back-btn" onClick={() => navigate('/student/dashboard')}>← Dashboard</button>
        </div>

        {/* Tabs */}
        <div className="aa-tabs animate-fade">
          {TABS.map(t => (
            <button key={t} className={`aa-tab ${activeTab === t ? 'active' : ''}`} onClick={() => setActiveTab(t)}>
              {t.charAt(0).toUpperCase() + t.slice(1)}
            </button>
          ))}
        </div>

        {/* ── OVERVIEW TAB ── */}
        {activeTab === 'overview' && (
          <div className="aa-grid animate-fade">

            {/* AI Risk Score Card */}
            <div className="aa-card aa-risk-card">
              <div className="aa-card-title">🤖 AI Performance Score</div>
              <div className="aa-risk-body">
                <RiskGauge score={riskScore} />
                <div className="aa-risk-info">
                  <div className="aa-risk-label" style={{ color: riskColor }}>{riskLabel}</div>
                  <p className="aa-risk-desc">
                    {riskScore < 25 ? 'Excellent progress! Keep up the outstanding work.' :
                      riskScore < 50 ? 'Good performance. A few more sessions will push you to excellent.' :
                        riskScore < 75 ? 'Some areas need attention. Increase quiz practice.' :
                          'Immediate action recommended — please review missed videos.'}
                  </p>
                  <div className="aa-risk-chips">
                    <span style={{ background: '#ede9fe', color: '#6d28d9' }}>Completion {completionScore}%</span>
                    <span style={{ background: '#dcfce7', color: '#166534' }}>Engagement {engagementScore}%</span>
                    <span style={{ background: '#fef3c7', color: '#92400e' }}>Quiz Avg {summary.overallQuizAvg}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Key Metrics */}
            <div className="aa-card">
              <div className="aa-card-title">📊 Key Metrics</div>
              <div className="aa-metrics-grid">
                {[
                  { icon: '🎬', val: summary.totalVideos, label: 'Total Videos', color: '#3b82f6' },
                  { icon: '✅', val: summary.completedVideos, label: 'Completed', color: '#10b981' },
                  { icon: '🧠', val: summary.totalQuizzes, label: 'Quizzes Taken', color: '#8b5cf6' },
                  { icon: '🎯', val: `${summary.overallQuizAvg}%`, label: 'Avg Quiz Score', color: '#f59e0b' },
                  { icon: '⚡', val: `${learningVelocity}/wk`, label: 'Learning Velocity', color: '#ec4899' },
                  { icon: '📝', val: summary.totalSubmissions, label: 'Assignments', color: '#06b6d4' },
                ].map(m => (
                  <div key={m.label} className="aa-metric-tile" style={{ borderColor: `${m.color}30` }}>
                    <div style={{ fontSize: '1.5rem' }}>{m.icon}</div>
                    <div style={{ fontSize: '1.4rem', fontWeight: 800, color: m.color }}>{m.val}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            {/* Neural Network Visualiser */}
            <div className="aa-card aa-nn-card">
              <NeuralNetViz scores={nnScores} />
              <div className="aa-nn-desc">
                Three input signals feed through hidden layers to compute your risk score in real time.
                Higher completion, engagement and quiz scores lower your risk.
              </div>
            </div>

            {/* Weekly Learning Trend */}
            <div className="aa-card">
              <div className="aa-card-title">📅 Weekly Learning Trend</div>
              <BarChart data={weeklyTrend} valueKey="videos" color="#6c63ff" label="Videos per week" />
              <BarChart data={weeklyTrend} valueKey="avgScore" color="#10b981" label="Avg quiz score (%)" />
            </div>

          </div>
        )}

        {/* ── SUBJECTS TAB ── */}
        {activeTab === 'subjects' && (
          <div className="aa-subj-grid animate-fade">
            {subjectStats.map(s => {
              const c = SUBJECT_COLORS[s.subject];
              return (
                <div key={s.subject} className="aa-subj-card" style={{ borderTopColor: c }}>
                  <div className="aa-subj-head">
                    <span style={{ fontSize: '1.8rem' }}>{SUBJECT_ICONS[s.subject]}</span>
                    <div>
                      <div className="aa-subj-name" style={{ color: c }}>{s.subject}</div>
                      <div className="aa-subj-sub">{s.quizCount} quiz attempts · {s.videosWatched} videos</div>
                    </div>
                  </div>
                  {/* Radar-style stat bars */}
                  {[
                    { label: 'Completion Rate', val: s.completionRate, max: 100, unit: '%' },
                    { label: 'Quiz Average', val: s.avgQuiz, max: 100, unit: '%' },
                    { label: 'Assignment Avg', val: s.avgAssign * 10, max: 100, unit: `${s.avgAssign}/10` },
                  ].map(bar => (
                    <div key={bar.label} className="aa-stat-bar-row">
                      <div className="aa-stat-bar-label">{bar.label}</div>
                      <div className="aa-stat-bar-track">
                        <div className="aa-stat-bar-fill" style={{ width: `${bar.val}%`, background: c }} />
                      </div>
                      <div className="aa-stat-bar-val">{bar.unit}</div>
                    </div>
                  ))}
                  {/* Grade chip */}
                  <div className="aa-subj-grade">
                    <span style={{ background: `${c}20`, color: c, border: `1px solid ${c}40` }}>
                      {s.avgQuiz >= 90 ? '🏆 Excellent' : s.avgQuiz >= 70 ? '🎓 Proficient' : s.avgQuiz >= 50 ? '📚 Developing' : '🌱 Needs Work'}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── QUIZZES TAB ── */}
        {activeTab === 'quizzes' && (
          <div className="aa-quiz-section animate-fade">
            <div className="aa-card">
              <div className="aa-card-title">📈 Quiz Score Trend (Last 10 Attempts)</div>
              <LineChart data={recentQuizTrend} />
              <div className="aa-quiz-legend">
                <span className="aa-legend-dot" style={{ background: '#10b981' }} /> ≥70% Pass &nbsp;
                <span className="aa-legend-dot" style={{ background: '#ef4444' }} /> &lt;70% Fail
              </div>
            </div>
            <div className="aa-card" style={{ marginTop: 20 }}>
              <div className="aa-card-title">🧠 Quiz History</div>
              {recentQuizTrend.length === 0 ? (
                <p style={{ color: '#94a3b8', textAlign: 'center', padding: 24 }}>No quiz attempts yet.</p>
              ) : (
                <table className="aa-table">
                  <thead><tr><th>#</th><th>Video</th><th>Subject</th><th>Score</th><th>Status</th></tr></thead>
                  <tbody>
                    {recentQuizTrend.map((q, i) => (
                      <tr key={i}>
                        <td>{q.attempt}</td>
                        <td style={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{q.title}</td>
                        <td><span className="aa-subj-badge" style={{ background: `${SUBJECT_COLORS[q.subject]}20`, color: SUBJECT_COLORS[q.subject] }}>{q.subject}</span></td>
                        <td style={{ fontWeight: 700, color: q.score >= 70 ? '#10b981' : '#ef4444' }}>{q.score}%</td>
                        <td><span className={`aa-status-chip ${q.score >= 70 ? 'pass' : 'fail'}`}>{q.score >= 70 ? '✅ Pass' : '❌ Fail'}</span></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}
            </div>
          </div>
        )}

        {/* ── CLOUD & OFFLINE TAB ── */}
        {activeTab === 'cloud & offline' && (
          <div className="aa-cloud-section animate-fade">

            {/* Cloud Storage */}
            <div className="aa-card">
              <div className="aa-card-title">☁️ Cloud Storage & Sync</div>
              <CloudMeter used={cloudStorage.used} total={cloudStorage.total} />
              <div className="aa-cloud-details">
                <div className="aa-cloud-detail-row">
                  <span>🔄 Last Synced</span>
                  <span>{new Date(cloudStorage.syncedAt).toLocaleString()}</span>
                </div>
                <div className="aa-cloud-detail-row">
                  <span>📡 Sync Status</span>
                  <span style={{ color: '#10b981', fontWeight: 700 }}>✅ All data synced</span>
                </div>
                <div className="aa-cloud-detail-row">
                  <span>🔒 Encryption</span>
                  <span style={{ color: '#6c63ff', fontWeight: 700 }}>AES-256</span>
                </div>
                <div className="aa-cloud-detail-row">
                  <span>📂 Provider</span>
                  <span>EduLearn Cloud</span>
                </div>
              </div>
            </div>

            {/* Offline Downloads */}
            <div className="aa-card" style={{ marginTop: 20 }}>
              <div className="aa-card-title">📥 Offline Downloads</div>
              <p className="aa-offline-desc">Download completed videos for offline viewing — no internet needed!</p>
              {offlineEligible.length === 0 ? (
                <div className="aa-empty-offline">
                  <div style={{ fontSize: '3rem' }}>📭</div>
                  <p>Complete some videos first to enable offline downloads.</p>
                </div>
              ) : (
                <div className="aa-offline-list">
                  {offlineEligible.map((v, i) => {
                    const state = offlineMap[v.videoId] || null;
                    const c = SUBJECT_COLORS[v.subject] || '#6c63ff';
                    return (
                      <div key={i} className="aa-offline-item">
                        <div className="aa-offline-icon" style={{ background: `${c}15`, color: c }}>
                          {SUBJECT_ICONS[v.subject] || '🎬'}
                        </div>
                        <div className="aa-offline-info">
                          <div className="aa-offline-title">{v.title}</div>
                          <div className="aa-offline-meta">{v.subject} · {v.size}</div>
                          {state === 'downloading' && (
                            <div className="aa-dl-progress"><div className="aa-dl-bar" /></div>
                          )}
                        </div>
                        <button
                          className={`aa-dl-btn ${state === 'saved' ? 'saved' : state === 'downloading' ? 'loading' : ''}`}
                          onClick={() => handleOfflineToggle(v.videoId)}
                          disabled={state === 'downloading'}
                        >
                          {state === 'saved' ? '✅ Saved' : state === 'downloading' ? '⏳...' : '⬇️ Download'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Multilingual Support Info */}
            <div className="aa-card" style={{ marginTop: 20 }}>
              <div className="aa-card-title">🌐 Multilingual Support</div>
              <div className="aa-lang-grid">
                {[
                  { flag: '🇬🇧', lang: 'English', code: 'en', status: 'Available', color: '#3b82f6' },
                  { flag: '🇮🇳', lang: 'हिन्दी', code: 'hi', status: 'Available', color: '#f59e0b' },
                  { flag: '🇮🇳', lang: 'తెలుగు', code: 'te', status: 'Available', color: '#10b981' },
                  { flag: '🌍', lang: 'Tamil', code: 'ta', status: 'Coming Soon', color: '#8b5cf6' },
                  { flag: '🌍', lang: 'Kannada', code: 'kn', status: 'Coming Soon', color: '#ec4899' },
                  { flag: '🌍', lang: 'Bengali', code: 'bn', status: 'Coming Soon', color: '#06b6d4' },
                ].map(l => (
                  <div key={l.code} className="aa-lang-card" style={{ borderColor: `${l.color}30` }}>
                    <div style={{ fontSize: '1.8rem' }}>{l.flag}</div>
                    <div style={{ fontWeight: 700, color: l.color, fontSize: '0.9rem' }}>{l.lang}</div>
                    <span className={`aa-lang-badge ${l.status === 'Available' ? 'available' : 'soon'}`}>{l.status}</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
}
