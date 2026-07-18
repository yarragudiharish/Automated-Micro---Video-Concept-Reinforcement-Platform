import React, { useState, useEffect } from 'react';
import api from '../api';
import Navbar from '../components/Navbar';
import './ApSchoolFacultyFinder.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];

export default function ApSchoolFacultyFinder() {
  const [districts, setDistricts] = useState([]);
  const [schools, setSchools] = useState([]);
  const [selectedDistrict, setSelectedDistrict] = useState('');
  const [selectedSchool, setSelectedSchool] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');

  // Fetch districts on mount
  useEffect(() => {
    api.get('/schools/districts')
      .then(({ data }) => {
        if (data.success) setDistricts(data.districts);
      })
      .catch(err => console.error('Error fetching districts:', err));
  }, []);

  // Fetch schools when district changes
  useEffect(() => {
    if (!selectedDistrict) {
      setSchools([]);
      setSelectedSchool('');
      return;
    }
    api.get(`/schools/by-district?district=${encodeURIComponent(selectedDistrict)}`)
      .then(({ data }) => {
        if (data.success) setSchools(data.schools);
      })
      .catch(err => console.error('Error fetching schools:', err));
  }, [selectedDistrict]);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!selectedSchool || !selectedSubject) {
      setError('Please select both a school and a subject.');
      return;
    }
    setLoading(true);
    setError('');
    setResult(null);
    try {
      const { data } = await api.get(`/schools/faculty-search?schoolId=${selectedSchool}&subject=${encodeURIComponent(selectedSubject)}`);
      if (data.success) {
        setResult(data);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Faculty record not found.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="ap-finder-page">
      <Navbar />
      <main className="ap-finder-container">
        <header className="ap-finder-header">
          <div className="ap-badge">GOVT OF ANDHRA PRADESH</div>
          <h1>🏫 AP Government School & Faculty Portal</h1>
          <p className="subtitle">
            Verify official government-appointed subject faculty details and real-time school activity metrics.
          </p>
        </header>

        <div className="ap-finder-layout">
          {/* Search Card */}
          <div className="ap-search-card">
            <h2 className="card-title">🔍 Search Portal</h2>
            <form onSubmit={handleSearch} className="ap-search-form">
              <div className="form-group">
                <label className="form-label">Select District</label>
                <select 
                  className="form-select" 
                  value={selectedDistrict} 
                  onChange={e => setSelectedDistrict(e.target.value)}
                  required
                >
                  <option value="">-- Choose District --</option>
                  {districts.map(d => <option key={d} value={d}>{d}</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Select Government School</label>
                <select 
                  className="form-select" 
                  value={selectedSchool} 
                  onChange={e => setSelectedSchool(e.target.value)}
                  disabled={!selectedDistrict}
                  required
                >
                  <option value="">-- Choose School --</option>
                  {schools.map(s => <option key={s._id} value={s._id}>{s.name} ({s.location})</option>)}
                </select>
              </div>

              <div className="form-group">
                <label className="form-label">Subject Specialization</label>
                <select 
                  className="form-select" 
                  value={selectedSubject} 
                  onChange={e => setSelectedSubject(e.target.value)}
                  required
                >
                  <option value="">-- Choose Subject --</option>
                  {SUBJECTS.map(s => <option key={s} value={s}>{s}</option>)}
                </select>
              </div>

              <button type="submit" className="ap-search-btn" disabled={loading}>
                {loading ? 'Searching Records...' : 'Find Faculty Details'}
              </button>
            </form>

            {error && <div className="ap-error-alert">{error}</div>}
          </div>

          {/* Results Display */}
          <div className="ap-results-panel">
            {result ? (
              <div className="ap-result-card animate-fade-in">
                <div className="ap-result-header">
                  <div className="dise-badge">DISE CODE: {result.diseCode}</div>
                  <h3>{result.schoolName}</h3>
                  <p className="school-loc">📍 {result.location}, {result.district} District</p>
                </div>

                <div className="ap-result-body">
                  <div className="faculty-details">
                    <h4>👨‍🏫 Assigned AP Government Faculty</h4>
                    <div className="detail-row">
                      <span className="label">Faculty Name:</span>
                      <span className="val highlight-name">{result.facultyName}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Subject:</span>
                      <span className="val">{selectedSubject}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Official Email:</span>
                      <span className="val">{result.email}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Qualifications:</span>
                      <span className="val">{result.qualification}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Service Commenced:</span>
                      <span className="val">{result.joiningYear}</span>
                    </div>
                  </div>

                  <div className="activity-details">
                    <h4>📊 Real-time Portal Activity</h4>
                    <div className="metrics-grid">
                      <div className="metric-box">
                        <span className="num">{result.activity.totalStudents}</span>
                        <span className="lbl">Enrolled Students</span>
                      </div>
                      <div className="metric-box">
                        <span className="num">{result.activity.videosWatched}</span>
                        <span className="lbl">Concept Videos Watched</span>
                      </div>
                      <div className="metric-box">
                        <span className="num">{result.activity.videosCompleted}</span>
                        <span className="lbl">Videos Completed</span>
                      </div>
                      <div className="metric-box">
                        <span className="num">{result.activity.activeAssignments}</span>
                        <span className="lbl">Active Assignments</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            ) : (
              <div className="ap-results-placeholder">
                <img src="/logo.png" alt="AP Govt Logo" className="placeholder-logo" />
                <p>Select a government school and subject from the search panel to display the official teacher record and active student engagement metrics.</p>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
