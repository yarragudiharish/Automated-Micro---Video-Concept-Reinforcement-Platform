import React from 'react';
import { Link } from 'react-router-dom';
import './LandingPage.css';

const features = [
  {
    icon: '🎬',
    title: 'Micro-Video Lessons',
    desc: 'Bite-sized cinematic videos generated automatically from teacher PowerPoints — narrated, animated, and ready to learn from.',
  },
  {
    icon: '🤖',
    title: 'AI Doubt Solver',
    desc: 'Ask any question and get instant, markdown-rich answers powered by Gemini AI — like having a personal tutor 24/7.',
  },
  {
    icon: '📊',
    title: 'Smart Quizzes',
    desc: 'Auto-generated quizzes from lesson content test your knowledge and track your progress in real time.',
  },
  {
    icon: '📝',
    title: 'AI Study Notes',
    desc: 'Structured short-notes and flashcards generated from every lesson so you never miss a key concept.',
  },
  {
    icon: '📈',
    title: 'Progress Analytics',
    desc: 'Detailed dashboards for students and teachers — track scores, streaks, and learning milestones at a glance.',
  },
];

const techStack = [
  {
    category: 'Frontend',
    color: '#6c63ff',
    emoji: '🖥️',
    techs: [
      { name: 'React 19', icon: '⚛️', desc: 'UI library' },
      { name: 'Vite', icon: '⚡', desc: 'Build tool' },
      { name: 'React Router', icon: '🔀', desc: 'Client routing' },
      { name: 'Framer Motion', icon: '🎞️', desc: 'Animations' },
      { name: 'Chart.js', icon: '📊', desc: 'Data charts' },
      { name: 'D3.js', icon: '📉', desc: 'Visualizations' },
      { name: 'TailwindCSS', icon: '🎨', desc: 'Utility styles' },
      { name: 'Axios', icon: '🌐', desc: 'HTTP client' },
    ],
  },
  {
    category: 'Backend',
    color: '#10b981',
    emoji: '⚙️',
    techs: [
      { name: 'Node.js', icon: '🟢', desc: 'Runtime' },
      { name: 'Express.js', icon: '🚂', desc: 'API framework' },
      { name: 'MongoDB', icon: '🍃', desc: 'Database' },
      { name: 'Mongoose', icon: '🗄️', desc: 'ODM layer' },
      { name: 'JWT', icon: '🔐', desc: 'Auth tokens' },
      { name: 'Multer', icon: '📁', desc: 'File uploads' },
      { name: 'bcryptjs', icon: '🔒', desc: 'Password hashing' },
      { name: 'Nodemon', icon: '🔄', desc: 'Dev server' },
    ],
  },
  {
    category: 'AI & Media',
    color: '#f59e0b',
    emoji: '🤖',
    techs: [
      { name: 'Gemini AI', icon: '✨', desc: 'LLM & answers' },
      { name: 'Google TTS', icon: '🔊', desc: 'Text-to-speech' },
      { name: 'Python', icon: '🐍', desc: 'Video pipeline' },
      { name: 'Manim', icon: '🎬', desc: 'Animations' },
      { name: 'FFmpeg', icon: '🎥', desc: 'Video encoding' },
      { name: 'pdf-parse', icon: '📄', desc: 'PDF reading' },
      { name: 'officeparser', icon: '📑', desc: 'PPTX parsing' },
      { name: 'pptxgenjs', icon: '🖼️', desc: 'Slide export' },
    ],
  },
];

const subjects = [
  { name: 'Mathematics', color: '#f59e0b', emoji: '📐' },
  { name: 'Physical Science', color: '#3b82f6', emoji: '⚗️' },
  { name: 'Biological Science', color: '#10b981', emoji: '🧬' },
  { name: 'Social Studies', color: '#ec4899', emoji: '🌍' },
];

export default function LandingPage() {
  return (
    <div className="lp-root">
      {/* ── Navbar ── */}
      <nav className="lp-nav">
        <div className="lp-nav-inner">
          <div className="lp-brand">
            <span className="lp-brand-icon">🎓</span>
            <span className="lp-brand-name">EduStream</span>
          </div>
          <div className="lp-nav-links">
            <Link to="/teacher/login" className="lp-btn-outline">Teacher Login</Link>
            <Link to="/student/login" className="lp-btn-primary">Student Login</Link>
          </div>
        </div>
      </nav>

      {/* ── Hero ── */}
      <section className="lp-hero">
        <div className="lp-hero-glow lp-glow-1" />
        <div className="lp-hero-glow lp-glow-2" />
        <div className="lp-hero-content">
          <div className="lp-hero-badge">✨ AI-Powered Learning Platform</div>
          <h1 className="lp-hero-title">
            Learn Smarter with<br />
            <span className="lp-gradient-text">Micro-Video Lessons</span>
          </h1>
          <p className="lp-hero-desc">
            Transform your classroom experience with AI-generated micro-videos,
            smart quizzes, and a 24/7 AI doubt solver — built for modern students and teachers.
          </p>
          <div className="lp-hero-actions">
            <Link to="/student/login" className="lp-btn-hero-primary">Get Started Free →</Link>
            <Link to="/teacher/login" className="lp-btn-hero-outline">I'm a Teacher</Link>
          </div>
          <div className="lp-hero-stats">
            <div className="lp-stat"><span className="lp-stat-num">4</span><span className="lp-stat-label">Subjects</span></div>
            <div className="lp-stat-divider" />
            <div className="lp-stat"><span className="lp-stat-num">AI</span><span className="lp-stat-label">Doubt Solver</span></div>
            <div className="lp-stat-divider" />
            <div className="lp-stat"><span className="lp-stat-num">∞</span><span className="lp-stat-label">Video Lessons</span></div>
          </div>
        </div>
        <div className="lp-hero-visual">
          <div className="lp-video-card">
            <div className="lp-video-thumb" style={{ padding: 0 }}>
              <video 
                src="/landing_demo.mp4" 
                autoPlay 
                loop 
                muted 
                playsInline
                style={{ width: '100%', height: '100%', objectFit: 'cover', position: 'absolute', top: 0, left: 0 }}
              />
              <div className="lp-video-label" style={{ zIndex: 10, textShadow: '0 2px 4px rgba(0,0,0,0.8)' }}>📚 Generated Micro-Video</div>
            </div>
            <div className="lp-video-info">
              <div className="lp-video-tag bio">Biology</div>
              <span className="lp-video-duration">4:32</span>
            </div>
          </div>
          <div className="lp-floating-card lp-fc1">
            <span>🤖</span> AI Answer ready!
          </div>
          <div className="lp-floating-card lp-fc2">
            <span>🏆</span> Quiz Score: 92%
          </div>
        </div>
      </section>

      {/* ── Subjects ── */}
      <section className="lp-section lp-subjects-section">
        <div className="lp-section-inner">
          <div className="lp-section-label">Subjects Covered</div>
          <h2 className="lp-section-title">Everything Your Curriculum Needs</h2>
          <div className="lp-subjects-grid">
            {subjects.map((s) => (
              <div className="lp-subject-card" key={s.name} style={{ '--sc': s.color }}>
                <span className="lp-subject-emoji">{s.emoji}</span>
                <span className="lp-subject-name">{s.name}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Features ── */}
      <section className="lp-section lp-features-section">
        <div className="lp-section-inner">
          <div className="lp-section-label">Platform Features</div>
          <h2 className="lp-section-title">Everything You Need to Excel</h2>
          <div className="lp-features-grid">
            {features.map((f) => (
              <div className="lp-feature-card" key={f.title}>
                <div className="lp-feature-icon">{f.icon}</div>
                <h3 className="lp-feature-title">{f.title}</h3>
                <p className="lp-feature-desc">{f.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── Tech Stack ── */}
      <section className="lp-section lp-tech-section">
        <div className="lp-section-inner">
          <div className="lp-section-label">Built With</div>
          <h2 className="lp-section-title">Our Technology Stack</h2>
          <div className="lp-tech-grid">
            {techStack.map((layer) => (
              <div className="lp-tech-layer" key={layer.category} style={{ '--tc': layer.color }}>
                <div className="lp-tech-layer-header">
                  <span className="lp-tech-layer-emoji">{layer.emoji}</span>
                  <span className="lp-tech-layer-name">{layer.category}</span>
                </div>
                <div className="lp-tech-badges">
                  {layer.techs.map((t) => (
                    <div className="lp-tech-badge" key={t.name} title={t.desc}>
                      <span className="lp-tech-badge-icon">{t.icon}</span>
                      <span className="lp-tech-badge-name">{t.name}</span>
                      <span className="lp-tech-badge-desc">{t.desc}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── CTA ── */}
      <section className="lp-cta-section">
        <div className="lp-cta-glow" />
        <div className="lp-cta-inner">
          <h2 className="lp-cta-title">Ready to Transform How You Learn?</h2>
          <p className="lp-cta-desc">Join students and teachers already using EduStream to make learning effortless.</p>
          <div className="lp-cta-actions">
            <Link to="/student/login" className="lp-btn-hero-primary">Start as Student</Link>
            <Link to="/teacher/login" className="lp-btn-hero-outline">Start as Teacher</Link>
          </div>
        </div>
      </section>

      {/* ── Footer ── */}
      <footer className="lp-footer">
        <span>© 2025 EduStream · AI-Powered Micro-Video Learning Platform</span>
      </footer>
    </div>
  );
}
