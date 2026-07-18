import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Auth.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];

export default function TeacherAuth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', subject: '' });
  const [districts, setDistricts] = useState([]);
  const [mandals, setMandals] = useState([]);
  const [schools, setSchools] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedMandal, setSelectedMandal] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  // Load districts on mount
  React.useEffect(() => {
    api.get('/schools/districts')
      .then(({ data }) => {
        if (data.success) setDistricts(data.districts);
      })
      .catch(err => console.error('Error fetching districts:', err));
  }, []);

  // Fetch mandals when district changes
  React.useEffect(() => {
    if (!selectedDistrict) {
      setMandals([]);
      setSelectedMandal('');
      setSchools([]);
      setSelectedSchool('');
      return;
    }
    api.get(`/schools/mandals?district=${encodeURIComponent(selectedDistrict)}`)
      .then(({ data }) => {
        if (data.success) {
          setMandals(data.mandals);
          setSelectedMandal('');
          setSchools([]);
          setSelectedSchool('');
        }
      })
      .catch(err => console.error('Error fetching mandals:', err));
  }, [selectedDistrict]);

  // Fetch schools when mandal changes
  React.useEffect(() => {
    if (!selectedMandal || !selectedDistrict) {
      setSchools([]);
      setSelectedSchool('');
      return;
    }
    api.get(`/schools/by-filter?district=${encodeURIComponent(selectedDistrict)}&mandal=${encodeURIComponent(selectedMandal)}`)
      .then(({ data }) => {
        if (data.success) setSchools(data.schools);
      })
      .catch(err => console.error('Error fetching schools:', err));
  }, [selectedDistrict, selectedMandal]);

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const endpoint = mode === 'login' ? '/auth/teacher/login' : '/auth/teacher/register';
      const payload = mode === 'login'
        ? { email: form.email, password: form.password }
        : { 
            name: form.name, 
            email: form.email, 
            password: form.password, 
            subject: form.subject,
            district: selectedDistrict,
            mandal: selectedMandal,
            school: selectedSchool
          };

      const { data } = await api.post(endpoint, payload);
      if (data.success) {
        login(data.user, data.token);
        navigate('/teacher/dashboard');
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page">
      {/* Dynamic Video Background */}
      <div className="auth-bg-video-container">
        <video autoPlay loop muted playsInline className="auth-bg-video">
          <source src="/bg-video.mp4" type="video/mp4" />
        </video>
        <div className="auth-bg-overlay"></div>
      </div>


      {/* Header */}
      <div className="auth-header">
        <div className="auth-header-logo">
          <img src="/logo.png" alt="EduLearn Logo" className="auth-header-logo-img" />
          <h1>SMART EDUCATION SYSTEM</h1>
        </div>
        <p className="auth-header-subtitle">AI-Powered Micro-Video Learning Platform</p>
      </div>

      {/* Login Cards */}
      <div className="auth-cards-row">
        {/* Teacher Card */}
        <div className="auth-glass-card">
          <div className="auth-card-accent" style={{ background: 'linear-gradient(90deg, #4f46e5, #7c3aed)' }} />
          <div className="auth-card-header">
            <img src="/teacher-icon.png" alt="Teacher Icon" className="auth-card-icon" style={{ padding: 0, objectFit: 'cover', background: '#fff' }} />
            <h2 className="auth-card-title">Teacher Login</h2>
            <p className="auth-card-desc">Manage & create educational content</p>
          </div>

          <div className="auth-tabs-v2">
            <button className={`auth-tab-v2 ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
              style={mode === 'login' ? { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' } : {}}>
              Sign In
            </button>
            <button className={`auth-tab-v2 ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
              style={mode === 'register' ? { background: 'linear-gradient(135deg, #4f46e5, #7c3aed)' } : {}}>
              Register
            </button>
          </div>

          {error && <div className="alert alert-error" style={{ marginBottom: 10 }}>{error}</div>}

          <form onSubmit={handleSubmit} className="auth-glass-form">
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">Full Name</label>
                  <input name="name" type="text" placeholder="Dr. Sarah Johnson" className="form-input" value={form.name} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">District (AP Govt Only) <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="form-select" value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} required>
                    <option value="">Select District</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">School Name <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="form-select" value={selectedSchool} onChange={e => setSelectedSchool(e.target.value)} required disabled={!selectedDistrict}>
                    <option value="">Select Government School</option>
                    {schools.map(s => <option key={s._id} value={s._id}>{s.name} ({s.location})</option>)}
                  </select>
                </div>
              </>
            )}
            <div className="form-group">
              <label className="form-label">Email Address</label>
              <input name="email" type="email" placeholder="teacher@school.edu" className="form-input" value={form.email} onChange={handleChange} required />
            </div>
            <div className="form-group">
              <label className="form-label">Password</label>
              <input name="password" type="password" placeholder="••••••••" className="form-input" value={form.password} onChange={handleChange} required minLength={6} />
            </div>
            {mode === 'register' && (
              <div className="form-group">
                <label className="form-label">Subject</label>
                <select name="subject" className="form-select" value={form.subject} onChange={handleChange} required>
                  <option value="">Select subject</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>
            )}
            <button type="submit" className="auth-login-btn" style={{ background: 'linear-gradient(135deg, #4f46e5, #7c3aed)', boxShadow: '0 4px 20px rgba(79,70,229,0.4)' }} disabled={loading}>
              {loading ? <><span className="spinner" /> Processing...</> : mode === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}
            </button>
          </form>
        </div>

        {/* Student Card (Quick Access) */}
        <div className="auth-glass-card">
          <div className="auth-card-accent" style={{ background: 'linear-gradient(90deg, #0ea5e9, #06b6d4)' }} />
          <div className="auth-card-header">
            <img src="/student-icon.png" alt="Student Icon" className="auth-card-icon" style={{ padding: 0, objectFit: 'cover', background: '#fff' }} />
            <h2 className="auth-card-title">Student Login</h2>
            <p className="auth-card-desc">Watch & learn from micro-videos</p>
          </div>

          <StudentMiniForm />
        </div>
      </div>

      {/* Footer */}
      <div className="auth-footer">
        <p>New user? <Link to="/student/login">Register as Student →</Link></p>
        <p style={{ marginTop: '8px', fontSize: '0.8rem', opacity: 0.8 }}>&copy; {new Date().getFullYear()} Smart Education System. All rights reserved.</p>
      </div>
    </div>
  );
}

// Embedded mini student login form for the dual-card layout
function StudentMiniForm() {
  const [form, setForm] = useState({ name: '', password: '' });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = e => setForm(p => ({ ...p, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      const { data } = await api.post('/auth/student/login', { name: form.name, password: form.password });
      if (data.success) { login(data.user, data.token); navigate('/student/dashboard'); }
    } catch (err) {
      setError(err.response?.data?.message || 'Invalid credentials.');
    } finally { setLoading(false); }
  };

  return (
    <>
      {error && <div className="alert alert-error" style={{ marginBottom: 10 }}>{error}</div>}
      <form onSubmit={handleSubmit} className="auth-glass-form">
        <div className="form-group">
          <label className="form-label">Student Name</label>
          <input name="name" type="text" placeholder="e.g. Alex Smith" className="form-input" value={form.name} onChange={handleChange} required />
        </div>
        <div className="form-group">
          <label className="form-label">Password</label>
          <input name="password" type="password" placeholder="••••••••" className="form-input" value={form.password} onChange={handleChange} required minLength={6} />
        </div>
        <button type="submit" className="auth-login-btn" style={{ background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)', boxShadow: '0 4px 20px rgba(14,165,233,0.4)' }} disabled={loading}>
          {loading ? <><span className="spinner" /> Processing...</> : 'LOGIN'}
        </button>
        <p style={{ textAlign: 'center', fontSize: '0.85rem', color: '#475569', margin: 0, fontWeight: 500 }}>
          Don't have an account? <Link to="/student/login" style={{ color: '#38bdf8' }}>Register here</Link>
        </p>
      </form>
    </>
  );
}
