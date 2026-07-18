import React, { useState, useEffect } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import { useAuth } from '../context/AuthContext';
import './StudentDirectory.css';

const GRADES = ['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'];

const GRADE_COLORS = {
  'Class 6':  { bg: '#ede9fe', accent: '#7c3aed', glow: 'rgba(124,58,237,0.3)' },
  'Class 7':  { bg: '#dbeafe', accent: '#2563eb', glow: 'rgba(37,99,235,0.3)'  },
  'Class 8':  { bg: '#dcfce7', accent: '#16a34a', glow: 'rgba(22,163,74,0.3)'  },
  'Class 9':  { bg: '#fff7ed', accent: '#ea580c', glow: 'rgba(234,88,12,0.3)'  },
  'Class 10': { bg: '#fce7f3', accent: '#db2777', glow: 'rgba(219,39,119,0.3)' },
};

export default function StudentDirectory() {
  const { user } = useAuth();

  const [districts, setDistricts] = useState([]);
  const [schools, setSchools] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedSchool, setSelectedSchool] = useState(user?.school || '');
  const [selectedGrade, setSelectedGrade] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  // Pre-fill district from user profile if available
  useEffect(() => {
    api.get('/schools/districts')
      .then(({ data }) => { if (data.success) setDistricts(data.districts); })
      .catch(console.error);

    // Pre-load teacher's district and school
    if (user?.district) setSelectedDistrict(user.district);
  }, [user]);

  // Load schools when district changes
  useEffect(() => {
    if (!selectedDistrict) { setSchools([]); setSelectedSchool(''); return; }
    api.get(`/schools/by-district?district=${encodeURIComponent(selectedDistrict)}`)
      .then(({ data }) => {
        if (data.success) {
          setSchools(data.schools);
          // Auto-select teacher's own school if it belongs to this district
          if (user?.school) setSelectedSchool(user.school);
        }
      })
      .catch(console.error);
  }, [selectedDistrict]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedSchool || !selectedGrade) {
      setError('Please select both a school and a class.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    setSearched(true);
    try {
      const { data } = await api.get(
        `/schools/students-by-class?schoolId=${selectedSchool}&grade=${encodeURIComponent(selectedGrade)}`
      );
      if (data.success) setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to fetch student records.');
    } finally {
      setLoading(false);
    }
  };

  const getInitials = (name) =>
    name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);

  const gradeColor = GRADE_COLORS[selectedGrade] || GRADE_COLORS['Class 6'];

  return (
    <div className="sd-page">
      <Navbar />
      <main className="sd-container">

        {/* Header */}
        <header className="sd-header">
          <div className="sd-gov-badge">🏛️ GOVERNMENT OF ANDHRA PRADESH</div>
          <h1>Student Class Directory</h1>
          <p className="sd-subtitle">
            Search and view enrolled students by school and class. Data is restricted to your registered school only.
          </p>
        </header>

        {/* Search Form */}
        <form onSubmit={handleSearch} className="sd-search-bar">
          <div className="sd-field">
            <label>District</label>
            <select value={selectedDistrict} onChange={e => setSelectedDistrict(e.target.value)} required>
              <option value="">Select District</option>
              {districts.map(d => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>

          <div className="sd-field">
            <label>Government School</label>
            <select
              value={selectedSchool}
              onChange={e => setSelectedSchool(e.target.value)}
              disabled={!selectedDistrict}
              required
            >
              <option value="">Select School</option>
              {schools.map(s => (
                <option key={s._id} value={s._id}>{s.name}</option>
              ))}
            </select>
          </div>

          <div className="sd-field">
            <label>Class</label>
            <select value={selectedGrade} onChange={e => setSelectedGrade(e.target.value)} required>
              <option value="">Select Class</option>
              {GRADES.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <button type="submit" className="sd-search-btn" disabled={loading}>
            {loading ? (
              <><span className="sd-spinner" /> Searching...</>
            ) : (
              '🔍 Show Students'
            )}
          </button>
        </form>

        {error && <div className="sd-error">{error}</div>}

        {/* Results */}
        {!loading && result && (
          <section className="sd-results animate-fade-in">

            {/* School Info Banner */}
            <div className="sd-school-banner" style={{ borderColor: gradeColor.accent }}>
              <div className="sd-school-info">
                <div className="sd-school-icon" style={{ background: gradeColor.bg, color: gradeColor.accent }}>🏫</div>
                <div>
                  <h2>{result.school}</h2>
                  <p>📍 {result.location} · {result.district} District</p>
                </div>
              </div>
              <div className="sd-count-badge" style={{ background: gradeColor.accent, boxShadow: `0 4px 20px ${gradeColor.glow}` }}>
                <span className="sd-count-num">{result.totalStudents}</span>
                <span className="sd-count-lbl">Students in {result.grade}</span>
              </div>
            </div>

            {/* Students Grid */}
            {result.students.length === 0 ? (
              <div className="sd-empty">
                <div className="sd-empty-icon">📭</div>
                <h3>No students enrolled yet</h3>
                <p>No students have registered for <strong>{result.grade}</strong> at this school.</p>
              </div>
            ) : (
              <div className="sd-grid">
                {result.students.map((student, idx) => (
                  <div
                    key={student._id}
                    className="sd-student-card"
                    style={{ animationDelay: `${idx * 50}ms` }}
                  >
                    <div
                      className="sd-avatar"
                      style={{ background: gradeColor.bg, color: gradeColor.accent, boxShadow: `0 4px 14px ${gradeColor.glow}` }}
                    >
                      {getInitials(student.name)}
                    </div>
                    <div className="sd-student-info">
                      <div className="sd-student-name">{student.name}</div>
                      <div className="sd-student-meta">
                        <span className="sd-grade-pill" style={{ background: gradeColor.bg, color: gradeColor.accent }}>
                          {student.grade}
                        </span>
                        {student.email && (
                          <span className="sd-email">📧 {student.email}</span>
                        )}
                      </div>
                      <div className="sd-joined">
                        🗓️ Joined {new Date(student.createdAt).toLocaleDateString('en-IN', { year: 'numeric', month: 'short', day: 'numeric' })}
                      </div>
                    </div>
                    <div className="sd-roll">
                      #{String(idx + 1).padStart(2, '0')}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Placeholder when not searched yet */}
        {!searched && !loading && (
          <div className="sd-placeholder">
            <div className="sd-placeholder-icon">🎓</div>
            <p>Select a government school and class to view the enrolled student list.</p>
            <div className="sd-security-note">
              🔒 <strong>Secure Portal:</strong> Only students registered in your school are shown.
            </div>
          </div>
        )}

      </main>
    </div>
  );
}
