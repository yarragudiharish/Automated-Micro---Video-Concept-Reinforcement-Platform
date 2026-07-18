import React, { useEffect, useState } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import './ActivityTracker.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];
const SUBJECT_COLORS = { Mathematics: '#f59e0b', 'Physical Science': '#3b82f6', 'Biological Science': '#10b981', 'Social Studies': '#ec4899' };
const SUBJECT_ICONS = { Mathematics: '📐', 'Physical Science': '⚗️', 'Biological Science': '🧬', 'Social Studies': '🌍' };

export default function ActivityTracker() {
  const [activities, setActivities]   = useState([]);
  const [stats, setStats]             = useState(null);
  const [loading, setLoading]         = useState(true);
  const [filterSubject, setFilterSubject] = useState('');
  const [search, setSearch]           = useState('');
  const [error, setError]             = useState('');

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [actRes, statRes] = await Promise.all([
        api.get('/activity/all'),
        api.get('/activity/stats')
      ]);
      setActivities(actRes.data.activities || []);
      setStats(statRes.data.stats);
    } catch {
      setError('Failed to load activity data');
    } finally {
      setLoading(false);
    }
  };

  const filtered = activities.filter(a => {
    const matchSubject = !filterSubject || a.subject === filterSubject;
    const matchSearch = !search ||
      a.student?.name?.toLowerCase().includes(search.toLowerCase()) ||
      a.video?.title?.toLowerCase().includes(search.toLowerCase()) ||
      a.student?.email?.toLowerCase().includes(search.toLowerCase());
    return matchSubject && matchSearch;
  });

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    const now = new Date();
    const diff = (now - d) / 1000;
    if (diff < 60)   return 'Just now';
    if (diff < 3600) return `${Math.floor(diff/60)}m ago`;
    if (diff < 86400)return `${Math.floor(diff/3600)}h ago`;
    return d.toLocaleDateString();
  };

  const formatDuration = (s) => s >= 60 ? `${Math.floor(s/60)}m ${s%60}s` : `${s}s`;

  return (
    <div className="page-container">
      <Navbar />
      <div className="main-content">
        <div className="activity-header animate-fade">
          <div>
            <h1>📊 Student Activity Tracker</h1>
            <p>Monitor which students watched which videos and their progress</p>
          </div>
        </div>

        {error && <div className="alert alert-error mb-4">{error}</div>}

        {/* Stats */}
        {stats && (
          <div className="activity-stats animate-fade">
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(108,99,255,0.15)', color: '#6c63ff' }}>👥</div>
              <div className="stat-info">
                <span className="stat-value">{stats.totalStudents}</span>
                <span className="stat-label">Total Students</span>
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
              <div className="stat-icon" style={{ background: 'rgba(16,185,129,0.15)', color: '#10b981' }}>✅</div>
              <div className="stat-info">
                <span className="stat-value">{stats.completedWatches}</span>
                <span className="stat-label">Completed</span>
              </div>
            </div>
            <div className="stat-card">
              <div className="stat-icon" style={{ background: 'rgba(245,158,11,0.15)', color: '#f59e0b' }}>📈</div>
              <div className="stat-info">
                <span className="stat-value">
                  {stats.totalWatches > 0 ? Math.round((stats.completedWatches / stats.totalWatches) * 100) : 0}%
                </span>
                <span className="stat-label">Completion Rate</span>
              </div>
            </div>
          </div>
        )}

        {/* Subject Breakdown */}
        {stats?.bySubject?.length > 0 && (
          <div className="subject-breakdown animate-fade">
            <h3>Views by Subject</h3>
            <div className="subject-bars">
              {stats.bySubject.map(({ _id, count }) => {
                const max = Math.max(...stats.bySubject.map(x => x.count));
                const pct = Math.round((count / max) * 100);
                return (
                  <div key={_id} className="subject-bar-item">
                    <span className="subject-bar-label">{SUBJECT_ICONS[_id]} {_id}</span>
                    <div className="subject-bar-track">
                      <div className="subject-bar-fill" style={{ width: `${pct}%`, background: SUBJECT_COLORS[_id] }} />
                    </div>
                    <span className="subject-bar-count">{count}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Filters */}
        <div className="section-header animate-fade">
          <h2>Watch History ({filtered.length} records)</h2>
          <div className="section-filters">
            <input type="text" className="form-input" placeholder="🔍 Search student or video..." value={search} onChange={e => setSearch(e.target.value)} style={{ width: 220 }} />
            <select className="form-select" value={filterSubject} onChange={e => setFilterSubject(e.target.value)} style={{ width: 180 }}>
              <option value="">All Subjects</option>
              {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
            </select>
            <button className="btn btn-ghost btn-sm" onClick={() => { setSearch(''); setFilterSubject(''); }}>Clear</button>
          </div>
        </div>

        {loading ? (
          <div className="loading-state"><div className="spinner" style={{ width: 40, height: 40, borderWidth: 3 }} /><p>Loading activity data...</p></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state animate-fade">
            <div className="empty-icon">📭</div>
            <h3>No activity yet</h3>
            <p>Student watch history will appear here once students start viewing content.</p>
          </div>
        ) : (
          <div className="activity-table-wrap animate-fade">
            <table className="activity-table">
              <thead>
                <tr>
                  <th>Student</th>
                  <th>Video / Concept</th>
                  <th>Subject</th>
                  <th>Watch Duration</th>
                  <th>Status</th>
                  <th>Watched</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((a, i) => (
                  <tr key={a._id || i}>
                    <td>
                      <div className="student-cell">
                        <div className="student-avatar">{a.student?.name?.charAt(0)}</div>
                        <div>
                          <div className="student-name">{a.student?.name || 'Unknown'}</div>
                          <div className="student-email">{a.student?.email}</div>
                          {a.student?.grade && <div className="student-grade">{a.student.grade}</div>}
                        </div>
                      </div>
                    </td>
                    <td>
                      <div className="video-cell">
                        <div className="video-cell-title">{a.video?.title || 'Deleted video'}</div>
                        {a.video?.concept && <div className="video-cell-concept">📌 {a.video.concept}</div>}
                      </div>
                    </td>
                    <td>
                      <span className="subject-badge" style={{ color: SUBJECT_COLORS[a.subject], background: `${SUBJECT_COLORS[a.subject]}18`, border: `1px solid ${SUBJECT_COLORS[a.subject]}30` }}>
                        {SUBJECT_ICONS[a.subject]} {a.subject}
                      </span>
                    </td>
                    <td className="duration-cell">{formatDuration(a.watchDuration || 0)}</td>
                    <td>
                      <span className={`status-badge ${a.completed ? 'completed' : 'partial'}`}>
                        {a.completed ? '✅ Completed' : '⏳ Partial'}
                      </span>
                    </td>
                    <td className="time-cell">{formatTime(a.watchedAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
