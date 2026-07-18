import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import { useAuth } from '../context/AuthContext';
import './TeacherAssignments.css';

export default function TeacherAssignments() {
  const { user } = useAuth();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState([]);
  const [selectedAssignment, setSelectedAssignment] = useState(null);
  const [loading, setLoading] = useState(true);
  
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [formData, setFormData] = useState({ title: '', description: '', subject: user?.subject || '', dueDate: '' });
  const [assignmentFile, setAssignmentFile] = useState(null);
  
  const [gradingSubmission, setGradingSubmission] = useState(null);
  const [gradeData, setGradeData] = useState({ marks: '', feedback: '' });
  const [aiGrading, setAiGrading] = useState(false);
  const [isGeneratingAssignment, setIsGeneratingAssignment] = useState(false);
  const [editingAssignment, setEditingAssignment] = useState(null);
  const [editForm, setEditForm] = useState({ title: '', description: '', dueDate: '' });

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const { data } = await api.get('/assignments/teacher');
      setAssignments(data.assignments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreateAssignment = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append('title', formData.title);
      payload.append('description', formData.description);
      payload.append('subject', formData.subject);
      if (formData.dueDate) payload.append('dueDate', formData.dueDate);
      if (assignmentFile) payload.append('document', assignmentFile);

      const { data } = await api.post('/assignments', payload);
      setAssignments([data.assignment, ...assignments]);
      setShowCreateForm(false);
      setFormData({ title: '', description: '', subject: user?.subject || '', dueDate: '' });
      setAssignmentFile(null);
    } catch (err) {
      console.error(err);
      alert('Failed to format assignment details.');
    }
  };

  const viewSubmissions = async (assignment) => {
    setSelectedAssignment(assignment);
    try {
      const { data } = await api.get(`/assignments/${assignment._id}/submissions`);
      setSubmissions(data.submissions);
    } catch (err) { console.error(err); }
  };

  const handleDeleteAssignment = async (id) => {
    if (!window.confirm('Delete this assignment and all its submissions?')) return;
    try {
      await api.delete(`/assignments/${id}`);
      setAssignments(prev => prev.filter(a => a._id !== id));
      if (selectedAssignment?._id === id) { setSelectedAssignment(null); setSubmissions([]); }
    } catch (err) { alert('Failed to delete assignment.'); }
  };

  const startEditAssignment = (a) => {
    setEditingAssignment(a._id);
    setEditForm({ title: a.title, description: a.description, dueDate: a.dueDate ? a.dueDate.slice(0,10) : '' });
  };

  const handleEditAssignment = async (e) => {
    e.preventDefault();
    try {
      const payload = new FormData();
      payload.append('title', editForm.title);
      payload.append('description', editForm.description);
      payload.append('dueDate', editForm.dueDate);
      const { data } = await api.patch(`/assignments/${editingAssignment}`, payload);
      setAssignments(prev => prev.map(a => a._id === editingAssignment ? data.assignment : a));
      setEditingAssignment(null);
    } catch (err) { alert('Failed to update assignment.'); }
  };

  const handleGrade = async (e) => {
    e.preventDefault();
    if (!gradeData.marks && gradeData.marks !== 0) return alert('Marks are required.');
    const marksNum = Number(gradeData.marks);
    if (isNaN(marksNum) || marksNum < 0 || marksNum > 10) {
      return alert('❌ Marks must be between 0 and 10 only.');
    }
    try {
      const { data } = await api.put(`/assignments/submissions/${gradingSubmission._id}/grade`, gradeData);
      setSubmissions(subs => subs.map(s => s._id === data.submission._id ? data.submission : s));
      setGradingSubmission(null);
      setGradeData({ marks: '', feedback: '' });
    } catch (err) {
      const msg = err?.response?.data?.message || 'Failed to save grade.';
      alert('❌ ' + msg);
      console.error(err);
    }
  };

  const triggerAIGrade = async (sub) => {
    setAiGrading(true);
    setGradingSubmission(sub); // Opens the grade form with loading state
    setGradeData({ marks: '', feedback: 'AI is reading the document...' });
    try {
      const { data } = await api.post(`/assignments/submissions/${sub._id}/ai-grade`);
      if (data.success) {
        setGradeData({ marks: data.grade.marks, feedback: data.grade.feedback });
      }
    } catch (err) {
      console.error(err);
      alert('AI Grading failed. This usually happens if the file is an image or unparseable text.');
      setGradeData({ marks: '', feedback: '' });
      setGradingSubmission(null);
    } finally {
      setAiGrading(false);
    }
  };

  const handleGenerateDescription = async () => {
    if (!formData.title || !formData.subject) {
      return alert('Please fill in Title and Subject Category first.');
    }
    setIsGeneratingAssignment(true);
    setFormData({ ...formData, description: 'AI is generating assignment questions...' });
    try {
      const { data } = await api.post('/chatbot/generate-assignment', {
        title: formData.title,
        subject: formData.subject
      });
      if (data.success) {
        setFormData({ ...formData, description: data.description });
      }
    } catch (err) {
      console.error(err);
      alert('Failed to generate assignment notes.');
      setFormData({ ...formData, description: '' });
    } finally {
      setIsGeneratingAssignment(false);
    }
  };

  const getGradeLetter = (marks) => {
    if (marks >= 9)  return 'A+';
    if (marks >= 8)  return 'A';
    if (marks >= 7)  return 'B';
    if (marks >= 6)  return 'C';
    if (marks >= 5)  return 'D';
    return 'F';
  };

  const openDoc = (url) => {
    window.open(`http://localhost:5000/uploads/${url}`, '_blank');
  };

  return (
    <div className="relative-container pb-12">
      <div className="dashboard-bg-slider shadow-background" />
      <div className="dashboard-bg-overlay" />

      {/* Watermark Logo */}
      <div style={{
        position: 'fixed', top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        opacity: 0.04, pointerEvents: 'none', zIndex: 1,
        width: '520px', display: 'flex', flexDirection: 'column',
        alignItems: 'center', userSelect: 'none'
      }}>
        <img src="/logo.png" alt="" style={{ width: '340px', filter: 'grayscale(100%)' }} />
        <span style={{ fontSize: '72px', fontWeight: 900, letterSpacing: '-2px', color: '#0f172a', fontFamily: 'sans-serif', marginTop: '-8px' }}>EduLearn</span>
      </div>

      <Navbar />

      <div className="page-container" style={{ maxWidth: 1200, margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 2 }}>
        
        <div className="section-header">
          <div>
            <h1 style={{ fontSize: '2rem', margin: '0 0 8px', color: '#1e293b' }}>Assignments Panel</h1>
            <p style={{ color: '#64748b', margin: 0 }}>Create tests, distribute assignments, and grade student submissions.</p>
          </div>
          <button className="auth-login-btn" style={{ width: 'auto', padding: '12px 24px', background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 4px 15px rgba(79,70,229,0.3)' }} onClick={() => setShowCreateForm(!showCreateForm)}>
            {showCreateForm ? 'Cancel Creation' : '➕ Create New Assignment'}
          </button>
        </div>

        {showCreateForm && (
          <form className="glass-panel create-form animated-fade-in" onSubmit={handleCreateAssignment}>
            <h2 className="form-title">New Assignment Details</h2>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Title</label>
                <input type="text" className="form-input light-mode-input" required value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} placeholder="e.g. Chapter 4 Math Homework" />
              </div>
              <div className="form-group">
                <label className="form-label">Subject Category</label>
                <input type="text" className="form-input light-mode-input" required value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
              </div>
              <div className="form-group" style={{ gridColumn: '1 / -1' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <label className="form-label" style={{ margin: 0 }}>Description ({'>'}= 4 questions, 10 marks each)</label>
                  <button type="button" onClick={handleGenerateDescription} disabled={isGeneratingAssignment} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white', border: 'none', padding: '6px 12px', fontSize: '13px', borderRadius: '6px', cursor: 'pointer' }}>
                    {isGeneratingAssignment ? '⏳ Generating...' : '✨ Auto-Generate with AI'}
                  </button>
                </div>
                <textarea className="form-input light-mode-input" rows="5" required value={formData.description} onChange={e => setFormData({...formData, description: e.target.value})} placeholder="Ensure you provide at least 4 questions of 10 marks each, scaled out of 100 total. Or use AI to generate 10 exact questions..." disabled={isGeneratingAssignment} />
              </div>
              <div className="form-group">
                <label className="form-label">Due Date (Optional)</label>
                <input type="date" className="form-input light-mode-input" value={formData.dueDate} onChange={e => setFormData({...formData, dueDate: e.target.value})} />
              </div>
              <div className="form-group">
                <label className="form-label">Reference Material (PDF/PNG)</label>
                <input type="file" className="form-input light-mode-input" accept=".pdf,.png" onChange={e => setAssignmentFile(e.target.files[0] || null)} style={{ padding: '8px' }} />
              </div>
            </div>
            <button type="submit" className="auth-login-btn action-btn">Post Assignment</button>
          </form>
        )}

        <div className="content-layout">
          {/* Main List */}
          <div className="glass-panel assignment-list-panel">
            <h2 className="panel-heading">Your Assignments</h2>
            {loading ? <p>Loading...</p> : Object.keys(assignments).length === 0 ? <p className="empty-msg">No assignments created yet.</p> : (
              <div className="assignment-cards">
                {assignments.map(a => (
                  <div key={a._id} className={`assignment-card ${selectedAssignment?._id === a._id ? 'active-card' : ''}`} onClick={() => viewSubmissions(a)}>
                    <div className="ac-header">
                      <h3>{a.title}</h3>
                      <span className="ac-subject">{a.subject}</span>
                    </div>
                    <p className="ac-desc">{a.description}</p>
                    {a.documentUrl && (
                      <div style={{ marginTop: '8px', fontSize: '12px', background: '#f1f5f9', padding: '6px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', display: 'flex', gap: '6px', alignItems: 'center' }}>
                        <span>📎</span>
                        <a href={`http://localhost:5000/uploads/${a.documentUrl}`} target="_blank" rel="noreferrer" style={{ color: '#4f46e5', textDecoration: 'none', fontWeight: '500' }}>
                          {a.fileName || 'Reference Material attached'}
                        </a>
                      </div>
                    )}
                    <div className="ac-footer">
                      <span className="ac-date">Posted: {new Date(a.createdAt).toLocaleDateString()}</span>
                      <span className="ac-due">{a.dueDate ? `Due: ${new Date(a.dueDate).toLocaleDateString()}` : 'No due date'}</span>
                    </div>
                    {/* Edit / Delete controls */}
                    <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }} onClick={e => e.stopPropagation()}>
                      <button onClick={() => startEditAssignment(a)} style={{ flex: 1, background: '#eff6ff', color: '#3b82f6', border: '1px solid #bfdbfe', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>
                        ✏️ Edit
                      </button>
                      <button onClick={() => handleDeleteAssignment(a._id)} style={{ flex: 1, background: '#fff1f2', color: '#ef4444', border: '1px solid #fecdd3', padding: '5px 10px', borderRadius: '6px', fontSize: '12px', cursor: 'pointer', fontWeight: '600' }}>
                        🗑️ Delete
                      </button>
                    </div>
                    {/* Inline Edit Form */}
                    {editingAssignment === a._id && (
                      <form onSubmit={handleEditAssignment} onClick={e => e.stopPropagation()} style={{ marginTop: '12px', background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <input type="text" value={editForm.title} onChange={e => setEditForm({...editForm, title: e.target.value})} placeholder="Title" required style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px' }} />
                        <textarea value={editForm.description} onChange={e => setEditForm({...editForm, description: e.target.value})} rows={3} placeholder="Description" required style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px', resize: 'vertical' }} />
                        <input type="date" value={editForm.dueDate} onChange={e => setEditForm({...editForm, dueDate: e.target.value})} style={{ padding: '7px 10px', borderRadius: '6px', border: '1px solid #e2e8f0', fontSize: '13px' }} />
                        <div style={{ display: 'flex', gap: '8px' }}>
                          <button type="submit" style={{ flex: 1, background: '#10b981', color: '#fff', border: 'none', padding: '7px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>💾 Save</button>
                          <button type="button" onClick={() => setEditingAssignment(null)} style={{ flex: 1, background: '#f1f5f9', color: '#64748b', border: '1px solid #e2e8f0', padding: '7px', borderRadius: '6px', cursor: 'pointer', fontWeight: '600', fontSize: '13px' }}>✕ Cancel</button>
                        </div>
                      </form>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Submissions Panel */}
          {selectedAssignment && (
            <div className="glass-panel submissions-panel animated-slide-in">
              <div className="sp-header">
                <h2>Submissions</h2>
                <p>For: <strong>{selectedAssignment.title}</strong></p>
              </div>

              {submissions.length === 0 ? (
                <div className="empty-sub-msg">No students have submitted yet.</div>
              ) : (
                <div className="submissions-list">
                  {submissions.map(sub => (
                    <div key={sub._id} className="submission-item">
                      <div className="si-top">
                        <div className="si-student">
                          <div className="si-avatar">{sub.student?.name?.charAt(0) || '?'}</div>
                          <div>
                            <strong>{sub.student?.name || 'Unknown Student'}</strong>
                            <div className="si-date">{new Date(sub.submittedAt).toLocaleDateString()} at {new Date(sub.submittedAt).toLocaleTimeString()}</div>
                          </div>
                        </div>
                        <div className={`si-status ${sub.status}`}>{sub.status.toUpperCase()}</div>
                      </div>
                      
                      <div className="si-doc">
                        <span className="doc-icon">📄</span> <span className="doc-name">{sub.fileName}</span>
                        <button className="view-doc-btn" onClick={() => openDoc(sub.documentUrl)}>View Document</button>
                      </div>

                      {sub.status === 'graded' ? (
                        <div className="si-grade-result">
                          <div className="grade-score"><strong>Score:</strong> {sub.marks} / 10 <strong>| Grade:</strong> <span style={{ color: '#10b981', fontWeight: 'bold' }}>{getGradeLetter(sub.marks)}</span></div>
                          {sub.feedback && <div className="grade-feedback">"{sub.feedback}"</div>}
                          <button className="btn-text-edit" onClick={() => { setGradingSubmission(sub); setGradeData({ marks: sub.marks, feedback: sub.feedback }); }}>Edit Grade</button>
                        </div>
                      ) : (
                        gradingSubmission?._id === sub._id ? (
                          <form className="grading-form" onSubmit={handleGrade}>
                            <div className="gf-row">
                              <input type="number" placeholder="Marks (0-10)" min="0" max="10" step="0.5" className="form-input light-mode-input" value={gradeData.marks} onChange={e => {
                                const v = Number(e.target.value);
                                if (e.target.value !== '' && v > 10) {
                                  alert('❌ Marks cannot exceed 10.');
                                  return;
                                }
                                setGradeData({...gradeData, marks: e.target.value});
                              }} disabled={aiGrading} autoFocus required />
                              <button type="submit" className="gf-btn save" disabled={aiGrading}>Save</button>
                              <button type="button" className="gf-btn cancel" onClick={() => setGradingSubmission(null)} disabled={aiGrading}>Cancel</button>
                            </div>
                            <input type="text" placeholder="Teacher Feedback (Optional)" className="form-input light-mode-input gf-feedback" value={gradeData.feedback} onChange={e => setGradeData({...gradeData, feedback: e.target.value})} disabled={aiGrading} />
                            {aiGrading && <div className="spinner" style={{ width: 16, height: 16, marginTop: 8 }} />}
                          </form>
                        ) : (
                          <div style={{ display: 'flex', gap: '8px' }}>
                            <button className="grade-action-btn" onClick={() => setGradingSubmission(sub)}>Evaluate & Grade</button>
                            <button className="grade-action-btn" onClick={() => triggerAIGrade(sub)} style={{ background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white' }}>✨ AI Pre-Grade</button>
                          </div>
                        )
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
