import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './TeacherDashboard.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];
const SUBJECT_ICONS = { Mathematics: '📐', 'Physical Science': '⚗️', 'Biological Science': '🧬', 'Social Studies': '🌍' };
const SUBJECT_COLORS = { Mathematics: '#f59e0b', 'Physical Science': '#3b82f6', 'Biological Science': '#10b981', 'Social Studies': '#ec4899' };

const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳' }
];
const LANG_MAP = { en: '🇬🇧 English', hi: '🇮🇳 हिन्दी', te: '🇮🇳 తెలుగు' };

export default function TeacherDashboard() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [videos, setVideos] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [deleting, setDeleting] = useState(null);
  const [filterSubject, setFilterSubject] = useState('');
  const [filterLang, setFilterLang] = useState('');
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    fetchData();
    // Re-fetch when teacher navigates back to this tab
    const handleFocus = () => fetchData();
    window.addEventListener('focus', handleFocus);
    return () => window.removeEventListener('focus', handleFocus);
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [videosRes, statsRes] = await Promise.all([
        api.get('/videos'),
        api.get('/activity/stats')
      ]);
      setVideos(videosRes.data.videos || []);
      setStats(statsRes.data.stats);
    } catch (err) {
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this video permanently?')) return;
    setDeleting(id);
    try {
      await api.delete(`/videos/${id}`);
      setVideos(prev => prev.filter(v => v._id !== id));
    } catch {
      setError('Failed to delete video');
    } finally {
      setDeleting(null);
    }
  };

  const togglePublish = async (id, currentState) => {
    try {
      // Optimistic update
      setVideos(prev => prev.map(v => v._id === id ? { ...v, isPublished: !currentState } : v));
      await api.put(`/videos/${id}`, { isPublished: !currentState });
    } catch {
      setError('Failed to update publish status');
      // Revert on failure
      setVideos(prev => prev.map(v => v._id === id ? { ...v, isPublished: currentState } : v));
    }
  };

  const filtered = videos.filter(v => {
    const matchSubject = !filterSubject || v.subject === filterSubject;
    const matchLang = !filterLang || (v.language || 'en') === filterLang;
    const matchSearch = !search || v.title.toLowerCase().includes(search.toLowerCase()) || v.concept.toLowerCase().includes(search.toLowerCase());
    return matchSubject && matchLang && matchSearch;
  });

  const formatDuration = (s) => {
    const m = Math.floor(s / 60), sec = s % 60;
    return `${m}m ${sec}s`;
  };

  const subjectCounts = SUBJECTS.reduce((acc, s) => {
    acc[s] = videos.filter(v => v.subject === s).length;
    return acc;
  }, {});

  // Language stats
  const langCounts = LANGUAGES.reduce((acc, l) => {
    acc[l.code] = videos.filter(v => (v.language || 'en') === l.code).length;
    return acc;
  }, {});

  return (
    <div className="page-container relative-container">
      {/* Dynamic Animated Picture Background for Teacher Dashboard */}
      <div className="dashboard-bg-slider">
        <div className="dashboard-slide"></div>
        <div className="dashboard-bg-overlay"></div>
      </div>
      
      <Navbar />
      <div className="main-content" style={{ position: 'relative', zIndex: 1 }}>
        {/* Hero Section — matches student dashboard */}
        <div className="teacher-hero animate-fade">
          <div className="teacher-hero-text">
            <h1>👋 Welcome back, {user?.name?.split(' ')[0]}!</h1>
            <p>Manage your educational content and track student progress</p>
            {user?.subject && <span className="subject-badge-hero">📚 {user.subject}</span>}
          </div>
          <div className="teacher-stats-card">
            <div className="teacher-stat-ring">
              <svg width="80" height="80" viewBox="0 0 80 80">
                <circle cx="40" cy="40" r="34" fill="none" stroke="var(--bg-input)" strokeWidth="8"/>
                <circle cx="40" cy="40" r="34" fill="none" stroke="#6c63ff" strokeWidth="8"
                  strokeDasharray={`${videos.length > 0 ? Math.min(213, videos.length * 15) : 0} 213`}
                  strokeLinecap="round" transform="rotate(-90 40 40)"
                  style={{ transition: 'stroke-dasharray 1s ease' }}
                />
              </svg>
              <div className="teacher-ring-label">
                <span className="teacher-ring-num">{videos.length}</span>
              </div>
            </div>
            <div>
              <div className="teacher-ring-text">{videos.length} videos uploaded</div>
              <div className="teacher-ring-sub">Keep creating great content!</div>
            </div>
          </div>
          <div className="hero-actions">
            <button className="btn btn-secondary" onClick={() => navigate('/teacher/activity')}>📊 View Activity</button>
            <button className="btn btn-primary" onClick={() => navigate('/teacher/upload')}>+ Upload Content</button>
          </div>
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {/* Stats Row */}
        {stats && (
          <div className="stats-grid animate-fade">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)', color: '#6c63ff' }}>📹</div>
              <div className="stat-info">
                <span className="stat-value">{videos.length}</span>
                <span className="stat-label">Total Videos</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>👥</div>
              <div className="stat-info">
                <span className="stat-value">{stats.totalStudents}</span>
                <span className="stat-label">Students</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(59,130,246,0.15)', color: '#3b82f6' }}>👁️</div>
              <div className="stat-info">
                <span className="stat-value">{stats.totalWatches}</span>
                <span className="stat-label">Total Views</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>✅</div>
              <div className="stat-info">
                <span className="stat-value">{stats.completedWatches}</span>
                <span className="stat-label">Completions</span>
              </div>
            </div>
          </div>
        )}

        {/* Language Summary Bar */}
        <div className="language-summary animate-fade">
          <div className="lang-summary-title">🌐 Content by Language</div>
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
          </div>
        </div>

        {/* Subject Summary */}
        <div className="subject-summary animate-fade">
          {SUBJECTS.map(s => (
            <div key={s} className="subject-card" style={{ borderColor: `${SUBJECT_COLORS[s]}22` }} onClick={() => setFilterSubject(filterSubject === s ? '' : s)}>
              <span className="subject-card-icon">{SUBJECT_ICONS[s]}</span>
              <span className="subject-card-name">{s}</span>
              <span className="subject-card-count" style={{ color: SUBJECT_COLORS[s] }}>{subjectCounts[s]} videos</span>
            </div>
          ))}
        </div>

        {/* Videos Section */}
        <div className="section-header animate-fade">
          <h2>Your Content Library</h2>
          <div className="section-filters">
            <input
              type="text"
              className="form-input"
              placeholder="🔍 Search videos..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{ width: '220px' }}
            />
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: '180px' }}>
              <option value="">All Subjects</option>
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <select className="form-select" value={filterLang} onChange={e => setFilterLang(e.target.value)} style={{ width: '150px' }}>
              <option value="">All Languages</option>
              {LANGUAGES.map(l => <option key={l.code} value={l.code}>{l.flag} {l.label}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterSubject(''); setFilterLang(''); }}>Clear</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state">
            <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} />
            <p>Loading your content...</p>
          </div>
        ) : filtered.length === 0 ? (
          <div className="empty-state animate-fade">
            <div className="empty-icon">📭</div>
            <h3>No videos found</h3>
            <p>{videos.length === 0 ? 'Start by uploading your first educational content' : 'Try adjusting your filters'}</p>
            {videos.length === 0 && <button className="btn btn-primary" onClick={() => navigate('/teacher/upload')}>+ Upload First Content</button>}
          </div>
        ) : (
          <div className="video-grid animate-fade">
            {filtered.map(video => (
              <div key={video._id} className="video-card card card-hover">
                <div className="video-card-header" style={{ borderColor: SUBJECT_COLORS[video.subject] }}>
                  <span className="video-icon">{SUBJECT_ICONS[video.subject]}</span>
                  <span className="badge" style={{
                    background: `${SUBJECT_COLORS[video.subject]}20`,
                    color: SUBJECT_COLORS[video.subject],
                    border: `1px solid ${SUBJECT_COLORS[video.subject]}40`
                  }}>
                    {video.subject}
                  </span>
                  <span className="badge badge-lang">
                    {LANG_MAP[video.language || 'en'] || '🇬🇧 English'}
                  </span>
                  {video.isPublished 
                    ? <span className="badge" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981', border: '1px solid rgba(16,185,129,0.3)' }}>🌍 Published</span>
                    : <span className="badge" style={{ background: 'rgba(100,116,139,0.15)', color: '#64748b', border: '1px solid rgba(100,116,139,0.3)' }}>🔒 Draft</span>
                  }
                  {video.isProcessed && video.videoUrl !== 'processing' && video.videoUrl !== 'error' && <span className="badge badge-success">✓ Ready</span>}
                  {video.videoUrl === 'processing' && <span className="badge" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b', border: '1px solid rgba(245,158,11,0.3)' }}>⏳ Processing</span>}
                  {video.videoUrl === 'error' && <span className="badge" style={{ background: 'rgba(239,68,68,0.15)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.3)' }}>❌ Failed</span>}
                </div>
                <h3 className="video-title">{video.title}</h3>
                <p className="video-concept">📌 {video.concept}</p>
                <p className="video-description">{video.description || video.content?.slice(0, 90) + '...'}</p>
                <div className="video-meta">
                  <span>⏱️ {formatDuration(video.duration)}</span>
                  <span>📅 {new Date(video.createdAt).toLocaleDateString()}</span>
                  <span>🌐 {(LANGUAGES.find(l => l.code === (video.language || 'en'))?.label) || 'English'}</span>
                  {video.tags?.length > 0 && <span>🏷️ {video.tags.slice(0, 2).join(', ')}</span>}
                </div>
                <div className="video-actions">
                  <button className="btn btn-secondary btn-sm" onClick={() => navigate(`/teacher/video/${video._id}`)}>View</button>
                  <button 
                    className="btn btn-sm" 
                    onClick={() => togglePublish(video._id, video.isPublished)}
                    style={{ background: video.isPublished ? '#f8fafc' : '#10b981', color: video.isPublished ? '#64748b' : '#fff', border: '1px solid', borderColor: video.isPublished ? '#cbd5e1' : '#059669' }}
                  >
                    {video.isPublished ? 'Unpublish' : 'Publish'}
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => handleDelete(video._id)} disabled={deleting === video._id}>
                    {deleting === video._id ? <span className="spinner" style={{ width: 14, height: 14 }} /> : 'Delete'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
