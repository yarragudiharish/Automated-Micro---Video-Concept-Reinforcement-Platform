import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './StudentDashboard.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];
const SUBJECT_ICONS  = { Mathematics: '📐', 'Physical Science': '⚗️', 'Biological Science': '🧬', 'Social Studies': '🌍' };
const SUBJECT_COLORS = { Mathematics: '#f59e0b', 'Physical Science': '#3b82f6', 'Biological Science': '#10b981', 'Social Studies': '#ec4899' };
const SUBJECT_DESCS  = {
  Mathematics: 'Numbers, algebra, geometry, statistics, and calculus concepts.',
  'Physical Science': 'Physics, chemistry, forces, energy, matter and reactions.',
  'Biological Science': 'Cells, organisms, ecosystems, genetics and life processes.',
  'Social Studies': 'History, geography, civics, economics and cultures.'
};

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' }
];
const LANG_MAP = { en: '🇬🇧 English', hi: '🇮🇳 हिन्दी', te: '🇮🇳 తెలుగు' };

export default function StudentDashboard() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const [videosBySubject, setVideosBySubject] = useState({});
  const [myActivity, setMyActivity]           = useState([]);
  const [loading, setLoading]                 = useState(true);
  const [error, setError]                     = useState('');
  const [filterLang, setFilterLang]           = useState('');
  const [leaderboard, setLeaderboard] = useState([]);
  const [mySummary, setMySummary]     = useState(null);
  const [assignments, setAssignments] = useState([]);
  const [schoolTeachers, setSchoolTeachers]   = useState([]);

  useEffect(() => {
    fetchData();
    // Re-fetch whenever the student navigates back to this tab / page
    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible') fetchData();
    });
    return () => {
      window.removeEventListener('focus', handleFocus);
    };
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [subRes, actRes, leaderRes, summRes, assignRes, teachersRes] = await Promise.all([
        api.get('/videos/by-subject'),
        api.get('/activity/my'),
        api.get('/activity/leaderboard'),
        api.get('/progress/my-summary').catch(() => ({ data: {} })),
        api.get('/assignments/student').catch(() => ({ data: { assignments: [] } })),
        api.get('/schools/my-school-teachers').catch(() => ({ data: { teachers: [] } }))
      ]);
      setVideosBySubject(subRes.data.data || {});
      setMyActivity(actRes.data.activities || []);
      setLeaderboard(leaderRes.data.leaderboard || []);
      setMySummary(summRes.data.summary || null);
      setAssignments(assignRes.data.assignments || []);
      setSchoolTeachers(teachersRes.data.teachers || []);
    } catch {
      setError('Failed to load content');
    } finally {
      setLoading(false);
    }
  };

  // Unique video IDs the student has watched (upsert means one record per video)
  const watchedIds = new Set(myActivity.map(a => a.video?._id?.toString()).filter(Boolean));

  // Get all videos flat for counting
  const allVideos = Object.values(videosBySubject).flat();
  const totalVideos = allVideos.length;
  const watchedCount = watchedIds.size; // use Set size for unique count

  // Language counts
  const langCounts = LANGUAGES.reduce((acc, l) => {
    acc[l.code] = allVideos.filter(v => (v.language || 'en') === l.code).length;
    return acc;
  }, {});

  // Filter videos by language in each subject
  const getFilteredVideos = (videos) => {
    if (!filterLang) return videos;
    return videos.filter(v => (v.language || 'en') === filterLang);
  };

  // Gamification: Masteries and Badges
  const masteryLevels = SUBJECTS.map(subj => {
    const subjVideos = allVideos.filter(v => v.subject === subj);
    const watchedSubj = subjVideos.filter(v => watchedIds.has(v._id?.toString())).length;
    const total = subjVideos.length;
    const pct = total === 0 ? 0 : Math.round((watchedSubj / total) * 100);
    let badge = 'Seedling 🌱';
    if (total > 0) {
      if (pct >= 100) badge = 'Master 👑';
      else if (pct >= 50) badge = 'Scholar 🎓';
      else if (pct > 0) badge = 'Explorer 🧭';
    }
    return { subject: subj, watched: watchedSubj, total, pct, badge, color: SUBJECT_COLORS[subj] };
  });

  return (
    <div className="page-container relative-container">
      {/* Dynamic Animated Picture Background for Student Dashboard */}
      <div className="dashboard-bg-slider">
        <div className="dashboard-slide"></div>
        <div className="dashboard-bg-overlay"></div>
      </div>
      
      <Navbar />
      <div className="main-content" style={{ position: 'relative', zIndex: 1 }}>

        {/* Hero */}
        <div className="student-hero animate-fade">
          <div className="student-hero-text">
            <h1>Hello, {user?.name?.split(' ')[0]}! 👋</h1>
            <p>Ready to learn? Browse concept videos by subject below.</p>
            {user?.grade && <span className="grade-badge">📚 {user.grade}</span>}
          </div>
          <div className="student-progress-card">
            <div className="progress-ring">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="var(--bg-input)" strokeWidth="8"/>
                <circle cx="40" cy="40" r="34" fill="none" stroke="#6c63ff" strokeWidth="8"
                  strokeDasharray={`${totalVideos > 0 ? (watchedCount/totalVideos)*213 : 0} 213`}
                  strokeLinecap="round" transform="rotate(-90 40 40)"
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
              </svg>
              <div className="progress-ring-label">
                <span className="progress-pct">{totalVideos > 0 ? Math.round((watchedCount/totalVideos)*100) : 0}%</span>
              </div>
            </div>
            <div>
              <div className="progress-text">{watchedCount} / {totalVideos} videos watched</div>
              <div className="progress-sub">Keep going — you're doing great!</div>
            </div>
          </div>
        </div>

        {/* Feature Highlights Strip */}
        <div className="animate-fade" style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', marginBottom: '20px' }}>
          {[
            { icon: '🔬', label: 'AI Analytics', desc: 'Neural predictions & deep insights', action: () => navigate('/student/analytics'), color: '#6c63ff' },
            { icon: '☁️', label: 'Cloud Sync',   desc: 'Your data synced & backed up', action: null, color: '#3b82f6' },
            { icon: '📥', label: 'Offline Mode', desc: 'Download videos for offline use', action: () => navigate('/student/analytics'), color: '#10b981' },
            { icon: '🌐', label: 'Multilingual', desc: 'English · हिन्दी · తెలుగు', action: null, color: '#f59e0b' },
          ].map(feat => (
            <div key={feat.label}
              onClick={feat.action || undefined}
              style={{
                flex: '1 1 180px', display: 'flex', alignItems: 'center', gap: '12px',
                background: `rgba(255,255,255,0.45)`, backdropFilter: 'blur(16px)',
                border: `1px solid ${feat.color}25`, borderRadius: '12px', padding: '14px 16px',
                cursor: feat.action ? 'pointer' : 'default', transition: 'all 0.2s',
                boxShadow: '0 2px 8px rgba(0,0,0,0.04)'
              }}
              onMouseEnter={e => { if (feat.action) e.currentTarget.style.transform = 'translateY(-2px)'; }}
              onMouseLeave={e => { e.currentTarget.style.transform = ''; }}
            >
              <div style={{ width: 38, height: 38, borderRadius: '10px', background: `${feat.color}15`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '1.3rem', flexShrink: 0 }}>{feat.icon}</div>
              <div>
                <div style={{ fontWeight: 700, fontSize: '0.85rem', color: feat.color }}>{feat.label}</div>
                <div style={{ fontSize: '0.72rem', color: '#94a3b8', marginTop: '2px' }}>{feat.desc}</div>
              </div>
              {feat.action && <span style={{ marginLeft: 'auto', color: feat.color, fontSize: '0.8rem' }}>→</span>}
            </div>
          ))}
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {/* Performance Summary Card */}
        {mySummary && (
          <div className="animate-fade" style={{ background: 'linear-gradient(135deg, #6c63ff15, #10b98115)', border: '1px solid #6c63ff30', borderRadius: '16px', padding: '20px 24px', marginBottom: '20px', backdropFilter: 'blur(8px)' }}>
            <h2 style={{ margin: '0 0 16px', fontSize: '1.1rem', fontWeight: 700, color: '#1e293b', display: 'flex', alignItems: 'center', gap: '8px' }}>📊 My Performance Summary</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(130px, 1fr))', gap: '12px' }}>
              {[
                { label: 'Videos Watched', val: mySummary.videosWatched, icon: '📹', color: '#3b82f6' },
                { label: 'Completed', val: mySummary.videosCompleted, icon: '✅', color: '#10b981' },
                { label: 'Quiz Attempts', val: mySummary.totalQuizAttempts, icon: '🧠', color: '#8b5cf6' },
                { label: 'Avg Quiz Score', val: mySummary.avgQuizScore != null ? `${mySummary.avgQuizScore}%` : '—', icon: '🎯', color: '#f59e0b' },
                { label: 'Avg Assignment', val: mySummary.avgAssignmentScore != null ? `${mySummary.avgAssignmentScore}/10` : '—', icon: '📝', color: '#ec4899' },
              ].map(item => (
                <div key={item.label} style={{ background: '#fff', borderRadius: '10px', padding: '14px 12px', textAlign: 'center', boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: `1px solid ${item.color}20` }}>
                  <div style={{ fontSize: '1.4rem' }}>{item.icon}</div>
                  <div style={{ fontSize: '1.4rem', fontWeight: 800, color: item.color, margin: '4px 0' }}>{item.val}</div>
                  <div style={{ fontSize: '11px', color: '#64748b', fontWeight: 500 }}>{item.label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Deadline Alerts */}
        {assignments.filter(a => a.dueDate && !a.submission).length > 0 && (
          <div className="animate-fade" style={{ marginBottom: '20px' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>⚠️ Upcoming Deadlines</h3>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
              {assignments.filter(a => a.dueDate && !a.submission).sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate)).slice(0, 3).map(a => {
                const daysLeft = Math.ceil((new Date(a.dueDate) - new Date()) / (1000 * 60 * 60 * 24));
                const isUrgent = daysLeft <= 2;
                return (
                  <div key={a._id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: isUrgent ? '#fff1f2' : '#fffbeb', border: `1px solid ${isUrgent ? '#fecdd3' : '#fde68a'}`, borderRadius: '10px', padding: '12px 16px' }}>
                    <div>
                      <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '14px' }}>{a.title}</div>
                      <div style={{ fontSize: '12px', color: '#64748b' }}>{a.subject}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <div style={{ fontWeight: 700, color: isUrgent ? '#ef4444' : '#d97706', fontSize: '14px' }}>{daysLeft <= 0 ? 'OVERDUE' : `${daysLeft}d left`}</div>
                      <div style={{ fontSize: '11px', color: '#94a3b8' }}>Due {new Date(a.dueDate).toLocaleDateString()}</div>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* My School Teachers */}
        {!loading && schoolTeachers.length > 0 && (
          <div className="animate-fade" style={{ marginBottom: '20px' }}>
            <h3 style={{ margin: '0 0 10px', fontSize: '1rem', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>🏫 My School's Designated Teachers</h3>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {schoolTeachers.map(t => (
                <div key={t._id} style={{ display: 'flex', alignItems: 'center', gap: '12px', background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 16px', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>
                  <div style={{ width: 36, height: 36, borderRadius: '50%', background: '#6c63ff15', display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#6c63ff', fontWeight: 700 }}>
                    {t.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <div style={{ fontWeight: 600, color: '#1e293b', fontSize: '13px' }}>{t.name}</div>
                    <div style={{ fontSize: '11px', color: '#64748b' }}>📚 {t.subject}</div>
                    <div style={{ fontSize: '11px', color: '#94a3b8', marginTop: '2px' }}>📧 {t.email}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Gamification & Analytics Section */}
        {!loading && myActivity.length > 0 && (
          <div className="analytics-section animate-fade" style={{ background: '#fff', padding: '24px', borderRadius: '16px', boxShadow: '0 4px 12px rgba(0,0,0,0.05)', marginBottom: '24px' }}>
            <h2 style={{ margin: '0 0 16px 0', fontSize: '1.25rem', display: 'flex', alignItems: 'center', gap: '8px' }}>🏆 Subject Mastery & Badges</h2>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
              {masteryLevels.map(m => (
                <div key={m.subject} style={{ padding: '16px', borderRadius: '12px', background: `${m.color}10`, border: `1px solid ${m.color}30` }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 'bold', color: m.color, fontSize: '14px' }}>{SUBJECT_ICONS[m.subject]} {m.subject}</span>
                    <span style={{ fontSize: '16px' }} title="Badge">{m.badge.split(' ')[1]}</span>
                  </div>
                  <div style={{ fontSize: '12px', color: '#64748b', marginBottom: '8px' }}>{m.badge.split(' ')[0]}</div>
                  <div style={{ width: '100%', height: '8px', background: '#e2e8f0', borderRadius: '4px', overflow: 'hidden' }}>
                    <div style={{ width: `${m.pct}%`, height: '100%', background: m.color, transition: 'width 1s ease' }} />
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '6px', fontSize: '12px', color: '#475569' }}>
                    <span>{m.pct}% Mastery</span>
                    <span>{m.watched}/{m.total}</span>
                  </div>
                </div>
              ))}
            </div>

            {/* Leaderboard Sub-Section */}
            {leaderboard.length > 0 && (
              <div style={{ marginTop: '24px', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                <h3 style={{ margin: '0 0 12px 0', fontSize: '1.1rem', color: '#1e293b' }}>⭐ Global Leaderboard</h3>
                <div style={{ display: 'flex', gap: '12px', overflowX: 'auto', paddingBottom: '8px' }}>
                  {leaderboard.map((lb, idx) => (
                    <div key={idx} style={{ flexShrink: 0, padding: '12px 20px', background: lb.name === user.name ? '#6c63ff15' : '#f8fafc', border: lb.name === user.name ? '1px solid #6c63ff50' : '1px solid #e2e8f0', borderRadius: '12px', display: 'flex', alignItems: 'center', gap: '12px', minWidth: '200px' }}>
                      <div style={{ fontSize: '20px', fontWeight: 'bold', color: idx === 0 ? '#fbbf24' : idx === 1 ? '#94a3b8' : idx === 2 ? '#b45309' : '#64748b' }}>
                        #{idx + 1}
                      </div>
                      <div>
                        <div style={{ fontWeight: 'bold', color: '#1e293b', fontSize: '14px' }}>{lb.name} {lb.name === user.name ? '(You)' : ''}</div>
                        <div style={{ fontSize: '12px', color: '#64748b' }}>{lb.score} Points</div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Language Filter Bar — matches teacher dashboard */}
        <div className="language-summary animate-fade">
          <div className="lang-summary-title">🌐 Filter by Language</div>
          <div className="lang-summary-pills">
            {LANGUAGES.map(lang => (
              <button
                key={lang.code}
                className={`lang-pill ${filterLang === lang.code ? 'active' : ''}`}
                onClick={() => setFilterLang(filterLang === lang.code ? '' : lang.code)}
              >
                <span className="lang-pill-flag">{lang.flag}</span>
                <span className="lang-pill-label">{lang.label}</span>
                <span className="lang-pill-count">{langCounts[lang.code]}</span>
              </button>
            ))}
            {filterLang && (
              <button className="btn btn-ghost btn-sm" onClick={() => setFilterLang('')} style={{ marginLeft: 4 }}>
                ✕ Clear
              </button>
            )}
          </div>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} /><p>Loading content...</p></div>
        ) : (
          <div className="subjects-grid animate-fade">
            {SUBJECTS.map(subject => {
              const videos = getFilteredVideos(videosBySubject[subject] || []);
              const allSubjectVideos = videosBySubject[subject] || [];
              const watched = videos.filter(v => watchedIds.has(v._id)).length;
              const color   = SUBJECT_COLORS[subject];

              return (
                <div key={subject} className="subject-section card" style={{ borderTopColor: color, borderTopWidth: 3 }}>
                  <div className="subject-section-header">
                    <div className="subject-section-icon" style={{ background: `${color}18`, color }}>{SUBJECT_ICONS[subject]}</div>
                    <div>
                      <h2 className="subject-section-name">{subject}</h2>
                      <p className="subject-section-desc">{SUBJECT_DESCS[subject]}</p>
                    </div>
                    <div className="subject-section-stats">
                      <span style={{ color }}>{videos.length} videos</span>
                      <span className="dot">·</span>
                      <span style={{ color: '#10b981' }}>{watched} watched</span>
                    </div>
                  </div>

                  {videos.length === 0 ? (
                    <div className="no-videos">
                      {allSubjectVideos.length === 0
                        ? 'No content uploaded yet for this subject'
                        : `No ${LANGUAGES.find(l => l.code === filterLang)?.label || ''} videos in this subject`
                      }
                    </div>
                  ) : (
                    <div className="video-list">
                      {videos.slice(0, 4).map(video => {
                        const isWatched = watchedIds.has(video._id?.toString());
                        const langLabel = LANG_MAP[video.language || 'en'] || '🇬🇧 English';
                        return (
                          <div key={video._id} className={`video-list-item ${isWatched ? 'watched' : ''}`}
                            onClick={() => navigate(`/student/video/${video._id}`)}>
                            <div className="video-list-icon" style={{ background: `${color}15` }}>
                              {isWatched ? '✅' : '▶️'}
                            </div>
                            <div className="video-list-info">
                              <div className="video-list-title">{video.title}</div>
                              <div className="video-list-meta">📌 {video.concept} · ⏱️ {Math.floor(video.duration/60)}m{video.duration%60}s · {langLabel}</div>
                            </div>
                            {isWatched && <span className="watched-badge">Watched</span>}
                          </div>
                        );
                      })}
                      {videos.length > 4 && (
                        <button className="see-all-btn" onClick={() => navigate(`/student/subjects?subject=${encodeURIComponent(subject)}`)}>
                          View all {videos.length} videos →
                        </button>
                      )}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
