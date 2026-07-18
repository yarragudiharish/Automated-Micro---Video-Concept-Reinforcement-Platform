import React, { useState, useEffect } from 'react';
import Navbar from '../components/Navbar';
import api from '../api';
import './StudentAssignments.css';

export default function StudentAssignments() {
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedFile, setSelectedFile] = useState(null);
  const [uploadingAssignmentId, setUploadingAssignmentId] = useState(null);

  useEffect(() => {
    fetchAssignments();
  }, []);

  const fetchAssignments = async () => {
    try {
      const { data } = await api.get('/assignments/student');
      setAssignments(data.assignments);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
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

  const handleFileChange = (e) => {
    if (e.target.files && e.target.files.length > 0) {
      setSelectedFile(e.target.files[0]);
    }
  };

  const handleSubmit = async (assignmentId) => {
    if (!selectedFile) return alert('Please select a file to submit.');
    
    setUploadingAssignmentId(assignmentId);
    const formData = new FormData();
    formData.append('document', selectedFile);

    try {
      const { data } = await api.post(`/assignments/${assignmentId}/submit`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      });
      // Update local state with the new submission
      setAssignments(assignments.map(a => 
        a._id === assignmentId ? { ...a, submission: data.submission } : a
      ));
      setSelectedFile(null);
    } catch (err) {
      console.error(err);
      alert('Failed to submit assignment.');
    } finally {
      setUploadingAssignmentId(null);
    }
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

      <div className="page-container" style={{ maxWidth: 1000, margin: '0 auto', padding: '40px 24px', position: 'relative', zIndex: 2 }}>
        
        <div className="sa-header">
          <h1 style={{ fontSize: '2.4rem', margin: '0 0 8px', color: '#0f172a' }}>My Assignments</h1>
          <p style={{ color: '#475569', fontSize: '1.1rem', margin: 0 }}>Review tasks and upload your completed work.</p>
        </div>

        {loading ? (
          <div className="loading-state">Loading assignments...</div>
        ) : assignments.length === 0 ? (
          <div className="empty-msg">You have no assignments available right now. You are all caught up! ✨</div>
        ) : (
          <div className="sa-grid">
            {assignments.map(a => {
              const sub = a.submission;
              return (
                <div key={a._id} className={`sa-card ${sub?.status === 'graded' ? 'graded' : sub ? 'submitted' : ''}`}>
                  <div className="sa-card-header">
                    <div>
                      <span className="sa-subject-badge">{a.subject}</span>
                      <h2 className="sa-title">{a.title}</h2>
                    </div>
                    {sub?.status === 'graded' && <div className="sa-status-badge graded">Grade: {getGradeLetter(sub.marks)} ({sub.marks}/10)</div>}
                    {sub?.status === 'pending' && <div className="sa-status-badge pending">Pending Evaluation</div>}
                  </div>
                  
                  <p className="sa-desc">{a.description}</p>
                  
                  {a.documentUrl && (
                    <div className="sa-ref-doc" style={{ marginBottom: '16px', background: '#f8fafc', padding: '10px 14px', borderRadius: '8px', display: 'flex', alignItems: 'center', gap: '8px', border: '1px solid #e2e8f0' }}>
                      <span style={{ fontSize: '1.2rem' }}>📎</span>
                      <div>
                        <div style={{ fontSize: '13px', fontWeight: 'bold', color: '#1e293b' }}>Reference Material</div>
                        <a href={`http://localhost:5000/uploads/${a.documentUrl}`} target="_blank" rel="noreferrer" style={{ fontSize: '12px', color: '#4f46e5', textDecoration: 'none' }}>
                          View: {a.fileName || 'Attachment'}
                        </a>
                      </div>
                    </div>
                  )}

                  <div className="sa-meta">
                    <span>Teacher: {a.teacher?.name}</span>
                    <span className={a.dueDate ? 'due-date' : ''}>{a.dueDate ? `Due: ${new Date(a.dueDate).toLocaleDateString()}` : 'No due date'}</span>
                  </div>

                  <div className="sa-action-area">
                    {sub?.status === 'graded' ? (
                      <div className="sa-feedback-box">
                        <div className="sf-marks">Score: <strong>{sub.marks} / 10</strong> <span style={{ marginLeft: 8, color: '#10b981', fontWeight: 'bold' }}>Grade: {getGradeLetter(sub.marks)}</span></div>
                        {sub.feedback && <div className="sf-comment">"{sub.feedback}"</div>}
                        <div className="sf-file">Submitted: {sub.fileName}</div>
                      </div>
                    ) : sub ? (
                      <div className="sa-submitted-box">
                        <p>✅ You submitted: <strong>{sub.fileName}</strong></p>
                        <p style={{ fontSize: '0.8rem', color: '#64748b' }}>Waiting for teacher to evaluate.</p>
                        {/* Allow resubmission */}
                        <div className="sa-upload-row mt-2">
                          <input type="file" id={`file-${a._id}`} className="file-input-hidden" onChange={handleFileChange} />
                          <label htmlFor={`file-${a._id}`} className="file-label">Choose new file...</label>
                          <span className="file-name-display">{selectedFile ? selectedFile.name : 'No file chosen'}</span>
                          <button 
                            className="sa-submit-btn" 
                            disabled={!selectedFile || uploadingAssignmentId === a._id}
                            onClick={() => handleSubmit(a._id)}
                          >
                            {uploadingAssignmentId === a._id ? 'Uploading...' : 'Resubmit'}
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="sa-upload-box">
                        <div className="sa-upload-row">
                          <input type="file" id={`file-${a._id}`} className="file-input-hidden" onChange={handleFileChange} />
                          <label htmlFor={`file-${a._id}`} className="file-label">Choose Document...</label>
                          <span className="file-name-display">{selectedFile ? selectedFile.name : 'No file chosen'}</span>
                          <button 
                            className="sa-submit-btn" 
                            disabled={!selectedFile || uploadingAssignmentId === a._id}
                            onClick={() => handleSubmit(a._id)}
                          >
                            {uploadingAssignmentId === a._id ? 'Uploading...' : 'Submit Work'}
                          </button>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
