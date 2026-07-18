import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import TeacherAuth from './pages/TeacherAuth';
import StudentAuth from './pages/StudentAuth';
import TeacherDashboard from './pages/TeacherDashboard';
import UploadContent from './pages/UploadContent';
import ActivityTracker from './pages/ActivityTracker';
import ChatbotPage from './pages/ChatbotPage';
import StudentDashboard from './pages/StudentDashboard';
import VideoPlayer from './pages/VideoPlayer';
import TeacherAssignments from './pages/TeacherAssignments';
import StudentAssignments from './pages/StudentAssignments';
import ProgressReport from './pages/ProgressReport';
import SlideGenerator from './pages/SlideGenerator';
import LandingPage from './pages/LandingPage';
import AdvancedAnalytics from './pages/AdvancedAnalytics';
import ApSchoolFacultyFinder from './pages/ApSchoolFacultyFinder';
import StudentDirectory from './pages/StudentDirectory';

import { DndProvider } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";

import VisionLabRoutes from './visionlab/VisionLabRoutes';// ── Protected Route Wrappers ─────────────────────────────────────────────────
function RequireTeacher({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-state" style={{ marginTop: 120 }}><div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} /></div>;
  if (!user) return <Navigate to="/teacher/login" replace />;
  if (user.role !== 'teacher') return <Navigate to="/student/dashboard" replace />;
  return children;
}

function RequireStudent({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-state" style={{ marginTop: 120 }}><div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} /></div>;
  if (!user) return <Navigate to="/student/login" replace />;
  if (user.role !== 'student') return <Navigate to="/teacher/dashboard" replace />;
  return children;
}

function RequireAuth({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <div className="loading-state" style={{ marginTop: 120 }}><div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} /></div>;
  if (!user) return <Navigate to="/teacher/login" replace />;
  return children;
}

function HomeRedirect() {
  const { user, loading } = useAuth();
  if (loading) return null; // Wait for auth to resolve
  if (!user) return <Navigate to="/teacher/login" replace />;
  if (user.role === 'teacher') return <Navigate to="/teacher/dashboard" replace />;
  return <Navigate to="/student/dashboard" replace />;
}

// ── App Routes ─────────────────────────────────────────────────────────────────
function AppRoutes() {
  return (
    <Routes>
      {/* Root redirect */}
      <Route path="/" element={<HomeRedirect />} />

      {/* Auth routes */}
      <Route path="/teacher/login" element={<TeacherAuth />} />
      <Route path="/student/login" element={<StudentAuth />} />

      {/* Teacher routes */}
      <Route path="/teacher/dashboard" element={<RequireTeacher><TeacherDashboard /></RequireTeacher>} />
      <Route path="/teacher/assignments" element={<RequireTeacher><TeacherAssignments /></RequireTeacher>} />
      <Route path="/teacher/upload" element={<RequireTeacher><UploadContent /></RequireTeacher>} />
      <Route path="/teacher/activity" element={<RequireTeacher><ActivityTracker /></RequireTeacher>} />
      <Route path="/teacher/chatbot" element={<RequireTeacher><ChatbotPage /></RequireTeacher>} />
      <Route path="/teacher/progress" element={<RequireTeacher><ProgressReport /></RequireTeacher>} />
      <Route path="/teacher/slide-generator" element={<RequireTeacher><SlideGenerator /></RequireTeacher>} />
      <Route path="/teacher/video/:id" element={<RequireTeacher><VideoPlayer /></RequireTeacher>} />

      {/* Student routes */}
      <Route path="/student/dashboard" element={<RequireStudent><StudentDashboard /></RequireStudent>} />
      <Route path="/student/assignments" element={<RequireStudent><StudentAssignments /></RequireStudent>} />
      <Route path="/student/video/:id" element={<RequireStudent><VideoPlayer /></RequireStudent>} />
      <Route path="/student/analytics" element={<RequireStudent><AdvancedAnalytics /></RequireStudent>} />
      
      {/* AP Government Portal */}
      <Route path="/ap-govt/faculty-finder" element={<RequireAuth><ApSchoolFacultyFinder /></RequireAuth>} />
      <Route path="/teacher/student-directory" element={<RequireTeacher><StudentDirectory /></RequireTeacher>} />

      {/* VisionLab Routes */}
      <Route path="/*" element={<VisionLabRoutes />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <DndProvider backend={HTML5Backend}>
          <AppRoutes />
        </DndProvider>
      </BrowserRouter>
    </AuthProvider>
  );
}
