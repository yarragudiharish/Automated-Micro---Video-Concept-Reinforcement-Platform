import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../api';
import './Auth.css';

export default function StudentAuth() {
  const [mode, setMode] = useState('login');
  const [form, setForm] = useState({ name: '', email: '', password: '', grade: '' });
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
      const endpoint = mode === 'login' ? '/auth/student/login' : '/auth/student/register';
      const payload = mode === 'login'
        ? { name: form.name, password: form.password }
        : { 
            name: form.name, 
            password: form.password, 
            grade: form.grade,
            district: selectedDistrict,
            mandal: selectedMandal,
            school: selectedSchool
          };

      const { data } = await api.post(endpoint, payload);
      if (data.success) {
        login(data.user, data.token);
        navigate('/student/dashboard');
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

      {/* Student Login Card */}
      <div className="auth-cards-row" style={{ justifyContent: 'center' }}>
        <div className="auth-glass-card" style={{ width: 420 }}>
          <div className="auth-card-accent" style={{ background: 'linear-gradient(90deg, #0ea5e9, #10b981)' }} />
          <div className="auth-card-header">
            <img src="/student-icon.png" alt="Student Icon" className="auth-card-icon" style={{ padding: 0, objectFit: 'cover', background: '#fff' }} />
            <h2 className="auth-card-title">
              {mode === 'login' ? 'Welcome Back, Student!' : 'Start Learning Today'}
            </h2>
            <p className="auth-card-desc">
              {mode === 'login' ? 'Sign in to access your concept videos' : 'Create an account to explore micro-videos'}
            </p>
          </div>

          <div className="auth-tabs-v2">
            <button className={`auth-tab-v2 ${mode === 'login' ? 'active' : ''}`}
              onClick={() => { setMode('login'); setError(''); }}
              style={mode === 'login' ? { background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)' } : {}}>
              Sign In
            </button>
            <button className={`auth-tab-v2 ${mode === 'register' ? 'active' : ''}`}
              onClick={() => { setMode('register'); setError(''); }}
              style={mode === 'register' ? { background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)' } : {}}>
              Register
            </button>
          </div>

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
            {mode === 'register' && (
              <>
                <div className="form-group">
                  <label className="form-label">Class <span style={{ color: '#ef4444' }}>*</span></label>
                  <select name="grade" className="form-select" value={form.grade} onChange={handleChange} required>
                    <option value="">Select your class</option>
                    {['Class 6','Class 7','Class 8','Class 9','Class 10'].map(c => (
                      <option key={c} value={c}>{c}</option>
                    ))}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">District (AP Govt Only) <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="form-select" value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} required>
                    <option value="">Select District</option>
                    {districts.map(d => <option key={d} value={d}>{d}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Mandal <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="form-select" value={selectedMandal} onChange={e => setSelectedMandal(e.target.value)} required disabled={!selectedDistrict}>
                    <option value="">Select Mandal</option>
                    {mandals.map(m => <option key={m} value={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">School Name <span style={{ color: '#ef4444' }}>*</span></label>
                  <select className="form-select" value={selectedSchool} onChange={e => setSelectedSchool(e.target.value)} required disabled={!selectedMandal}>
                    <option value="">Select Government School</option>
                    {schools.map(s => <option key={s._id} value={s._id}>{s.name} ({s.location})</option>)}
                  </select>
                </div>
              </>
            )}
            <button type="submit" className="auth-login-btn" style={{ background: 'linear-gradient(135deg, #0ea5e9, #06b6d4)', boxShadow: '0 4px 20px rgba(14,165,233,0.4)' }} disabled={loading}>
              {loading ? <><span className="spinner" /> Processing...</> : mode === 'login' ? 'LOGIN' : 'CREATE ACCOUNT'}
            </button>
          </form>

          <div style={{ textAlign: 'center', marginTop: 16 }}>
            <p style={{ fontSize: '0.9rem', color: '#334155', fontWeight: 500, margin: 0 }}>
              Are you a teacher? <Link to="/teacher/login" style={{ color: '#818cf8' }}>Teacher Portal →</Link>
            </p>
          </div>
        </div>
      </div>

      <div className="auth-footer">
        <p>Powered by AI • Micro-Video Learning</p>
        <p style={{ marginTop: '8px', fontSize: '0.8rem', opacity: 0.8 }}>&copy; {new Date().getFullYear()} Smart Education System. All rights reserved.</p>
      </div>
    </div>
  );
}
