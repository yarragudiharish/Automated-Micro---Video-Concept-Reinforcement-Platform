import React, { useEffect, useState, useRef } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import './ProgressReport.css';

// Neural-network-style risk computation (mirrors backend logic)
function computeRisk(s) {
  const completionScore = s.videosWatched > 0 ? Math.min(100, (s.videosCompleted / s.videosWatched) * 100) : 0;
  const quizScore = s.avgQuiz || 50;
  const riskScore = Math.max(0, Math.min(100, Math.round(100 - (completionScore * 0.40 + quizScore * 0.60))));
  if (riskScore < 25) return { label: 'Excellent', color: '#10b981', bg: '#dcfce7', score: riskScore };
  if (riskScore < 50) return { label: 'Good',      color: '#f59e0b', bg: '#fef3c7', score: riskScore };
  if (riskScore < 75) return { label: 'Needs Attn',color: '#f97316', bg: '#ffedd5', score: riskScore };
  return { label: 'At Risk',   color: '#ef4444', bg: '#fee2e2', score: riskScore };
}

export default function ProgressReport() {
  const [students, setStudents] = useState([]);
  const [selected, setSelected]   = useState(null);
  const [report, setReport]        = useState(null);
  const [loading, setLoading]      = useState(true);
  const [repLoading, setRepLoading] = useState(false);
  const [riskFilter, setRiskFilter] = useState('all');
  const printRef = useRef();

  useEffect(() => {
    api.get('/progress/all-students').then(({ data }) => {
      setStudents(data.students || []);
      setLoading(false);
    }).catch(() => setLoading(false));
  }, []);

  const viewReport = async (student) => {
    setSelected(student);
    setRepLoading(true);
    try {
      const { data } = await api.get(`/progress/report/${student._id}`);
      setReport(data);
    } catch (e) { console.error(e); }
    setRepLoading(false);
  };

  const handlePrint = () => window.print();

  const getGrade = (marks) => {
    if (marks >= 9) return 'A+'; if (marks >= 8) return 'A';
    if (marks >= 7) return 'B';  if (marks >= 6) return 'C';
    if (marks >= 5) return 'D';  return 'F';
  };
  const getQuizGrade = (pct) => {
    if (pct >= 90) return 'A+'; if (pct >= 80) return 'A';
    if (pct >= 70) return 'B';  if (pct >= 60) return 'C';
    return 'F';
  };

  const studentsWithRisk = students.map(s => ({ ...s, risk: computeRisk(s) }));
  const filteredStudents = riskFilter === 'all' ? studentsWithRisk : studentsWithRisk.filter(s => s.risk.label.toLowerCase().includes(riskFilter));
  const atRiskCount = studentsWithRisk.filter(s => s.risk.score >= 75).length;
  const needsAttnCount = studentsWithRisk.filter(s => s.risk.score >= 50 && s.risk.score < 75).length;

  return (
    <div className="relative-container pb-12">
      <div className="dashboard-bg-slider shadow-background" />
      <div className="dashboard-bg-overlay" />
      {/* Watermark */}
      <div style={{ position:'fixed',top:'50%',left:'50%',transform:'translate(-50%,-50%)',opacity:0.04,pointerEvents:'none',zIndex:1,width:'520px',display:'flex',flexDirection:'column',alignItems:'center',userSelect:'none' }}>
        <img src="/logo.png" alt="" style={{ width:'340px', filter:'grayscale(100%)' }} />
        <span style={{ fontSize:'72px',fontWeight:900,color:'#0f172a',fontFamily:'sans-serif' }}>EduLearn</span>
      </div>
      <Navbar />

      <div className="pr-container" ref={printRef}>
        <div className="pr-header">
          <div>
            <h1>📊 Advanced Progress Reports</h1>
            <p>AI-powered risk predictions · Neural network analytics · Select a student for full report.</p>
          </div>
          {/* Risk Summary Chips */}
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 12 }}>
            {atRiskCount > 0 && <span style={{ background: '#fee2e2', color: '#ef4444', border: '1px solid #fecaca', borderRadius: 100, padding: '5px 14px', fontSize: 12, fontWeight: 700 }}>🚨 {atRiskCount} At Risk</span>}
            {needsAttnCount > 0 && <span style={{ background: '#ffedd5', color: '#f97316', border: '1px solid #fed7aa', borderRadius: 100, padding: '5px 14px', fontSize: 12, fontWeight: 700 }}>⚠️ {needsAttnCount} Needs Attention</span>}
            {atRiskCount === 0 && needsAttnCount === 0 && students.length > 0 && <span style={{ background: '#dcfce7', color: '#16a34a', border: '1px solid #bbf7d0', borderRadius: 100, padding: '5px 14px', fontSize: 12, fontWeight: 700 }}>✅ All students performing well</span>}
          </div>
        </div>

        <div className="pr-layout">
          {/* Students List */}
          <div className="pr-sidebar glass-panel">
            <h2>All Students</h2>
            {/* Risk filter */}
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 12 }}>
              {['all', 'excellent', 'good', 'needs', 'risk'].map(f => (
                <button key={f} onClick={() => setRiskFilter(f)}
                  style={{ padding: '4px 10px', borderRadius: 100, border: '1px solid', fontSize: 11, fontWeight: 700, cursor: 'pointer', fontFamily: 'Inter,sans-serif',
                    background: riskFilter === f ? '#6c63ff' : '#f8fafc',
                    color: riskFilter === f ? '#fff' : '#475569',
                    borderColor: riskFilter === f ? '#6c63ff' : '#e2e8f0'
                  }}
                >{f === 'all' ? 'All' : f === 'excellent' ? '🟢 Excellent' : f === 'good' ? '🟡 Good' : f === 'needs' ? '🟠 Needs Attn' : '🔴 At Risk'}</button>
              ))}
            </div>
            {loading ? <p>Loading...</p> : filteredStudents.length === 0 ? <p className="empty-msg">No students match this filter.</p> : (
              <div className="pr-student-list">
                {filteredStudents.map(s => (
                  <div key={s._id} className={`pr-student-card ${selected?._id === s._id ? 'active' : ''}`} onClick={() => viewReport(s)}>
                    <div className="pr-student-avatar">{s.name.charAt(0).toUpperCase()}</div>
                    <div style={{ flex: 1, minWidth: 0 }}>
                      <div className="pr-student-name">{s.name}</div>
                      <div className="pr-student-meta">
                        <span>📹 {s.videosWatched} watched</span>
                        {s.avgAssignment && <span>📝 {s.avgAssignment}/10 avg</span>}
                        {s.avgQuiz && <span>🧠 {s.avgQuiz}% quiz</span>}
                      </div>
                    </div>
                    <span style={{ fontSize: 11, fontWeight: 700, padding: '3px 8px', borderRadius: 100, background: s.risk.bg, color: s.risk.color, flexShrink: 0, marginLeft: 4 }}>{s.risk.label}</span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Report Detail */}
          <div className="pr-detail glass-panel">
            {!selected ? (
              <div className="pr-placeholder">
                <div style={{ fontSize:'4rem' }}>📋</div>
                <h3>Select a student to view their report</h3>
                <p>Click any student on the left to see their full progress details.</p>
              </div>
            ) : repLoading ? (
              <div className="pr-placeholder"><div className="spinner" /><p>Loading report...</p></div>
            ) : report ? (
              <>
                <div className="pr-detail-header">
                  <div>
                    <h2>{report.student.name}</h2>
                    {report.student.grade && <span className="pr-grade-badge">Grade {report.student.grade}</span>}
                  </div>
                  <button className="btn-print" onClick={handlePrint}>🖨️ Print Report</button>
                </div>

                {/* Summary Cards */}
                <div className="pr-summary-grid">
                  <div className="pr-stat-card blue">
                    <div className="pr-stat-num">{report.summary.videosWatched}</div>
                    <div className="pr-stat-label">Videos Watched</div>
                  </div>
                  <div className="pr-stat-card green">
                    <div className="pr-stat-num">{report.summary.videosCompleted}</div>
                    <div className="pr-stat-label">Completed</div>
                  </div>
                  <div className="pr-stat-card purple">
                    <div className="pr-stat-num">{report.summary.totalQuizAttempts}</div>
                    <div className="pr-stat-label">Quiz Attempts</div>
                  </div>
                  <div className="pr-stat-card amber">
                    <div className="pr-stat-num">{report.summary.avgQuizScore != null ? `${report.summary.avgQuizScore}%` : '—'}</div>
                    <div className="pr-stat-label">Avg Quiz Score</div>
                  </div>
                  <div className="pr-stat-card teal">
                    <div className="pr-stat-num">{report.summary.totalSubmissions}</div>
                    <div className="pr-stat-label">Submissions</div>
                  </div>
                  <div className="pr-stat-card rose">
                    <div className="pr-stat-num">{report.summary.avgAssignmentScore != null ? `${report.summary.avgAssignmentScore}/10` : '—'}</div>
                    <div className="pr-stat-label">Avg Assignment</div>
                  </div>
                </div>

                {/* Quiz History */}
                {report.quizScores.length > 0 && (
                  <div className="pr-section">
                    <h3>🧠 Quiz Score History</h3>
                    <table className="pr-table">
                      <thead><tr><th>Video</th><th>Subject</th><th>Score</th><th>Grade</th><th>Date</th></tr></thead>
                      <tbody>
                        {report.quizScores.map(q => (
                          <tr key={q._id}>
                            <td>{q.video?.title || '—'}</td>
                            <td><span className="subject-badge">{q.video?.subject}</span></td>
                            <td>{q.score}/{q.total} ({q.percentage}%)</td>
                            <td><span className={`grade-chip ${q.percentage >= 70 ? 'good' : 'low'}`}>{getQuizGrade(q.percentage)}</span></td>
                            <td>{new Date(q.takenAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Assignment Submissions */}
                {report.submissions.length > 0 && (
                  <div className="pr-section">
                    <h3>📝 Assignment Submissions</h3>
                    <table className="pr-table">
                      <thead><tr><th>Assignment</th><th>Subject</th><th>Status</th><th>Score</th><th>Date</th></tr></thead>
                      <tbody>
                        {report.submissions.map(s => (
                          <tr key={s._id}>
                            <td>{s.assignment?.title || '—'}</td>
                            <td><span className="subject-badge">{s.assignment?.subject}</span></td>
                            <td><span className={`status-chip ${s.status}`}>{s.status}</span></td>
                            <td>{s.status === 'graded' ? <span className={`grade-chip ${s.marks >= 7 ? 'good' : 'low'}`}>{s.marks}/10 — {getGrade(s.marks)}</span> : '—'}</td>
                            <td>{new Date(s.submittedAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {/* Videos Watched */}
                {report.activities.length > 0 && (
                  <div className="pr-section">
                    <h3>📹 Watch History</h3>
                    <table className="pr-table">
                      <thead><tr><th>Video</th><th>Subject</th><th>Completed</th><th>Watched On</th></tr></thead>
                      <tbody>
                        {report.activities.map(a => (
                          <tr key={a._id}>
                            <td>{a.video?.title || '—'}</td>
                            <td><span className="subject-badge">{a.video?.subject}</span></td>
                            <td>{a.completed ? <span className="status-chip graded">✅ Yes</span> : <span className="status-chip pending">🕐 No</span>}</td>
                            <td>{new Date(a.watchedAt).toLocaleDateString()}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}

                {report.activities.length === 0 && report.submissions.length === 0 && report.quizScores.length === 0 && (
                  <div className="pr-placeholder" style={{ marginTop: '24px' }}>
                    <p>No activity recorded yet for this student.</p>
                  </div>
                )}
              </>
            ) : null}
          </div>
        </div>
      </div>
    </div>
  );
}
