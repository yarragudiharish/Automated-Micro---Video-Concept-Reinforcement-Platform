import React, { useState } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './Navbar.css';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);

  // Close mobile menu on route change
  React.useEffect(() => {
    setIsMobileMenuOpen(false);
  }, [location.pathname]);

  const handleLogout = () => {
    logout();
    window.location.href = '/teacher/login';
  };

  const getSubjectColor = (subject) => {
    const map = {
      'Mathematics': '#f59e0b',
      'Physical Science': '#3b82f6',
      'Biological Science': '#10b981',
      'Social Studies': '#ec4899'
    };
    return map[subject] || '#6c63ff';
  };

  return (
    <nav className="navbar">
      <div className="navbar-inner">
        <div className="navbar-brand" onClick={() => navigate(user?.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard')}>
          <img src="/logo.png" alt="EduLearn Logo" className="navbar-logo-img" />
          <span className="navbar-title">EduLearn</span>
          <span className="navbar-subtitle">Micro-Video Platform</span>
        </div>

        <div className="navbar-center">
          {user?.role === 'teacher' && (
            <>
              <button className={`nav-link ${location.pathname === '/teacher/dashboard' ? 'active' : ''}`} onClick={() => navigate('/teacher/dashboard')}>📊 Dashboard</button>
              <button className={`nav-link ${location.pathname === '/teacher/assignments' ? 'active' : ''}`} onClick={() => navigate('/teacher/assignments')}>📝 Assignments</button>
              <button className={`nav-link ${location.pathname === '/teacher/upload' ? 'active' : ''}`} onClick={() => navigate('/teacher/upload')}>⬆️ Upload</button>
              <button className={`nav-link ${location.pathname === '/teacher/activity' ? 'active' : ''}`} onClick={() => navigate('/teacher/activity')}>👁️ Activity</button>
              <button className={`nav-link ${location.pathname === '/teacher/progress' ? 'active' : ''}`} onClick={() => navigate('/teacher/progress')}>📈 Reports</button>
              <button className={`nav-link ${location.pathname === '/teacher/chatbot' ? 'active' : ''}`} onClick={() => navigate('/teacher/chatbot')}>🤖 AI Assistant</button>
              <button className={`nav-link ${location.pathname.startsWith('/simulations') ? 'active' : ''}`} onClick={() => navigate('/simulations')}>🧪 Simulations</button>
              <button className={`nav-link ${location.pathname === '/ap-govt/faculty-finder' ? 'active' : ''}`} onClick={() => navigate('/ap-govt/faculty-finder')}>🏫 AP Govt Portal</button>
              <button className={`nav-link ${location.pathname === '/teacher/student-directory' ? 'active' : ''}`} onClick={() => navigate('/teacher/student-directory')}>📋 Student Directory</button>
            </>
          )}
          {user?.role === 'student' && (
            <>
              <button className={`nav-link ${location.pathname === '/student/dashboard' ? 'active' : ''}`} onClick={() => navigate('/student/dashboard')}>🏠 Home</button>
              <button className={`nav-link ${location.pathname === '/student/assignments' ? 'active' : ''}`} onClick={() => navigate('/student/assignments')}>📝 Assignments</button>
              <button className={`nav-link ${location.pathname.startsWith('/simulations') ? 'active' : ''}`} onClick={() => navigate('/simulations')}>🧪 Simulations</button>
              <button className={`nav-link ${location.pathname === '/ap-govt/faculty-finder' ? 'active' : ''}`} onClick={() => navigate('/ap-govt/faculty-finder')}>🏫 AP Govt Portal</button>
            </>
          )}
        </div>

        <div className="navbar-user">
          <div className="navbar-avatar" style={{ borderColor: user?.role === 'teacher' ? '#6c63ff' : '#10b981' }}>
            {user?.name?.charAt(0).toUpperCase()}
          </div>
          <div className="navbar-user-info">
            <span className="navbar-user-name">{user?.name}</span>
            {user?.subject && (
              <span className="navbar-user-subject" style={{ color: getSubjectColor(user.subject) }}>
                {user.subject}
              </span>
            )}
            {user?.role === 'student' && <span className="navbar-user-subject" style={{ color: '#10b981' }}>Student</span>}
          </div>
          <button className="btn btn-ghost btn-sm logout-desktop" onClick={handleLogout}>Logout</button>
          
          <button className="hamburger-btn" onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)} aria-label="Toggle Menu">
            <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
            <span className={`hamburger-line ${isMobileMenuOpen ? 'open' : ''}`}></span>
          </button>
        </div>
      </div>

      {/* Mobile Menu Drawer */}
      <div className={`mobile-menu ${isMobileMenuOpen ? 'open' : ''}`}>
        <div className="mobile-menu-content">
          {user?.role === 'teacher' && (
            <>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/dashboard')}>📊 Dashboard</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/assignments')}>📝 Assignments</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/upload')}>⬆️ Upload</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/activity')}>👁️ Activity</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/progress')}>📈 Reports</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/chatbot')}>🤖 AI Assistant</button>
              <button className="mobile-nav-link" onClick={() => navigate('/simulations')}>🧪 Simulations</button>
              <button className="mobile-nav-link" onClick={() => navigate('/ap-govt/faculty-finder')}>🏫 AP Govt Portal</button>
              <button className="mobile-nav-link" onClick={() => navigate('/teacher/student-directory')}>📋 Student Directory</button>
            </>
          )}
          {user?.role === 'student' && (
            <>
              <button className="mobile-nav-link" onClick={() => navigate('/student/dashboard')}>🏠 Home</button>
              <button className="mobile-nav-link" onClick={() => navigate('/student/assignments')}>📝 Assignments</button>
              <button className="mobile-nav-link" onClick={() => navigate('/simulations')}>🧪 Simulations</button>
              <button className="mobile-nav-link" onClick={() => navigate('/ap-govt/faculty-finder')}>🏫 AP Govt Portal</button>
            </>
          )}
          <button className="btn btn-danger w-full" style={{ marginTop: '20px' }} onClick={handleLogout}>Logout</button>
        </div>
      </div>
    </nav>
  );
}