import React, { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './UploadContent.css';

const SUBJECTS = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];
const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧', desc: 'Content and audio in English' },
  { code: 'hi', label: 'हिन्दी (Hindi)', flag: '🇮🇳', desc: 'Content and audio in Hindi' },
  { code: 'te', label: 'తెలుగు (Telugu)', flag: '🇮🇳', desc: 'Content and audio in Telugu' }
];
export default function UploadContent() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({
    title: '', subject: user?.subject || '', concept: '', description: '', content: '', tags: '', language: 'en', videoUrl: ''
  });
  const [uploadType, setUploadType] = useState('generate');
  const [pptFile, setPptFile] = useState(null);
  const [slides, setSlides] = useState([{ id: Date.now(), imageUrl: '', text: '' }]);
  const [files, setFiles] = useState([]);
  const [targetClasses, setTargetClasses] = useState([]); // [] = all classes
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');
  const [wordCount, setWordCount] = useState(0);
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: "Hi! I'm your AI content assistant 🤖 Tell me what subject or concept you're creating content for, and I'll give you tips!", suggestions: ['How to structure content?', 'Tips for engaging videos', 'How long should content be?'] }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [descLoading, setDescLoading] = useState(false);
  const [contentLoading, setContentLoading] = useState(false);
  const chatEndRef = useRef(null);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const handleChange = e => {
    const { name, value } = e.target;
    setForm(p => ({ ...p, [name]: value }));
    if (name === 'content') {
      setWordCount(value.trim().split(/\s+/).filter(Boolean).length);
    }
  };

  const handleSubmit = async e => {
    e.preventDefault();
    setError(''); setSuccess('');

    if (!form.title || !form.subject || !form.concept) {
      setError('Please fill in title, subject, and concept'); return;
    }

    if (uploadType === 'generate' && !form.content) {
      setError('Please provide educational content for AI generation'); return;
    }

    if (uploadType === 'direct' && !form.videoUrl && files.length === 0) {
      setError('Please provide a video URL or upload video files'); return;
    }

    if (uploadType === 'ppt' && !pptFile) {
      setError('Please select a .pptx file to upload'); return;
    }

    if (uploadType === 'builder' && slides.some(s => !s.text.trim())) {
      setError('Please provide text content for all slides'); return;
    }

    setLoading(true);
    try {
    if (uploadType === 'ppt') {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.append('pptFile', pptFile);
        fd.append('targetClasses', JSON.stringify(targetClasses));
        const { data } = await api.post('/videos/ppt', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        if (data.success) {
          setSuccess('🎬 PPT uploaded! Your video is being generated in the background. Check your dashboard in a few minutes.');
          setForm({ title: '', subject: user?.subject || '', concept: '', description: '', content: '', tags: '', language: 'en', videoUrl: '' });
          setPptFile(null);
          setTimeout(() => navigate('/teacher/dashboard'), 3500);
        }
      } else {
        const fd = new FormData();
        Object.entries(form).forEach(([k, v]) => fd.append(k, v));
        fd.append('targetClasses', JSON.stringify(targetClasses));

        if (uploadType === 'builder') {
          const combinedContent = slides.map((s, i) => `Slide ${i + 1}:\n[Image: ${s.imageUrl || 'None'}]\n${s.text}`).join('\n\n---\n\n');
          fd.set('content', combinedContent);
        }

        if (files && files.length > 0) {
          files.forEach(f => fd.append('files', f));
        }
        const { data } = await api.post('/videos', fd, { headers: { 'Content-Type': 'multipart/form-data' } });
        if (data.success) {
          setSuccess(`🎉 ${data.count || 1} video(s) uploaded successfully.`);
          setForm({ title: '', subject: user?.subject || '', concept: '', description: '', content: '', tags: '', language: 'en', videoUrl: '' });
          setFiles([]); setWordCount(0);
          setTimeout(() => navigate('/teacher/dashboard'), 2000);
        }
      }
    } catch (err) {
      setError(err.response?.data?.message || 'Upload failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const sendChatMessage = async (text) => {
    const msg = text || chatInput.trim();
    if (!msg) return;
    setChatInput('');
    setChatMessages(p => [...p, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      const { data } = await api.post('/chatbot/message', { message: msg, context: { subject: form.subject } });
      setChatMessages(p => [...p, { role: 'bot', text: data.response.message, suggestions: data.response.suggestions }]);
    } catch {
      setChatMessages(p => [...p, { role: 'bot', text: "Sorry, I couldn't process that. Please try again.", suggestions: [] }]);
    } finally {
      setChatLoading(false);
    }
  };

  const addSlide = () => setSlides(s => [...s, { id: Date.now(), imageUrl: '', text: '' }]);
  const updateSlide = (id, field, value) => setSlides(s => s.map(slide => slide.id === id ? { ...slide, [field]: value } : slide));
  const removeSlide = (id) => setSlides(s => s.filter(slide => slide.id !== id));

  const analyzeSlideImage = async (id, slide) => {
    if ((!slide.imageUrl && !slide.imageFile) || !form.title || !form.concept) {
      const msg = '⚠️ Missing Information!\nPlease ensure you have filled out the "Video Title" and "Concept / Topic" fields at the very top of the page before using AI.';
      setError(msg);
      alert(msg);
      return;
    }
    updateSlide(id, 'analyzing', true);
    setError('');
    
    try {
      let payload = {
        title: form.title,
        subject: form.subject,
        concept: form.concept,
        imageUrl: slide.imageUrl
      };

      if (slide.imageFile) {
        const reader = new FileReader();
        reader.readAsDataURL(slide.imageFile);
        await new Promise(resolve => {
          reader.onload = () => {
            const result = reader.result;
            const [prefix, base64Data] = result.split(',');
            payload.base64Data = base64Data;
            payload.mimeType = prefix.match(/:(.*?);/)[1];
            resolve();
          };
        });
      }

      const { data } = await api.post('/chatbot/analyze-image', payload);
      if (data.success) {
        updateSlide(id, 'text', data.text);
      }
    } catch (err) {
      const errMsg = err.response?.data?.message || 'Failed to analyze image. Try uploading a file instead of a link.';
      setError(errMsg);
      alert(`❌ Error: ${errMsg}`);
    } finally {
      updateSlide(id, 'analyzing', false);
    }
  };

  const handleSlideImageUpload = (id, e) => {
    const file = e.target.files[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    updateSlide(id, 'imageUrl', objectUrl);
    updateSlide(id, 'imageFile', file);
  };

  const autofetchWebImage = (id) => {
    if (!form.concept) {
      setError('Please enter a Concept (Topic) at the top first so we know what to fetch!');
      return;
    }
    setError('');
    updateSlide(id, 'analyzing', true);
    // Use an open, free AI image proxy that instantly returns a valid JPG from the web
    const query = encodeURIComponent(`Educational high quality diagram of ${form.concept} for ${form.subject}, clean white background`);
    const seed = Math.floor(Math.random() * 1000000);
    const validWebImageUrl = `https://image.pollinations.ai/prompt/${query}?width=800&height=600&nologo=true&seed=${seed}`;

    // Simulate slight network delay for UX
    setTimeout(() => {
      updateSlide(id, 'imageUrl', validWebImageUrl);
      updateSlide(id, 'imageFile', null);
      updateSlide(id, 'analyzing', false);
    }, 800);
  };

  const generateDescription = async () => {
    if (!form.title && !form.concept) return;
    setDescLoading(true);
    try {
      const { data } = await api.post('/chatbot/generate-content', {
        title: form.title, concept: form.concept, subject: form.subject, type: 'description'
      });
      if (data.success) {
        const desc = (data.text || '').replace(/^["']|["']$/g, '').trim().slice(0, 200);
        setForm(p => ({ ...p, description: desc }));
      }
    } catch {
      // silently fail
    } finally {
      setDescLoading(false);
    }
  };

  const generateContent = async () => {
    if (!form.title && !form.concept) return;
    setContentLoading(true);
    try {
      const { data } = await api.post('/chatbot/generate-content', {
        title: form.title, concept: form.concept, subject: form.subject, type: 'content'
      });
      if (data.success) {
        const text = (data.text || '').trim();
        setForm(p => ({ ...p, content: text }));
        setWordCount(text.split(/\s+/).filter(Boolean).length);
      }
    } catch (err) {
      setError(err.response?.data?.message || 'AI generation failed. Please try again.');
    } finally {
      setContentLoading(false);
    }
  };

  const estimatedDuration = Math.min(480, Math.max(300, Math.round(wordCount / 130 * 60)));
  const fmtDur = (s) => `~${Math.floor(s / 60)}m ${s % 60}s`;

  return (
    <div className="page-container">
      <Navbar />
      <div className="main-content">
        <div className="upload-layout">
          {/* Upload Form */}
          <div className="upload-form-panel animate-fade">
            <div className="panel-header">
              <h1>📤 Upload Educational Content</h1>
              <p>Fill in details and our AI will generate a concept video automatically</p>
            </div>

            {error && <div className="alert alert-error">{error}</div>}
            {success && <div className="alert alert-success">{success}</div>}

            <form onSubmit={handleSubmit} className="upload-form">
              <div className="upload-type-tabs" style={{ display: 'flex', gap: 10, marginBottom: 24, padding: 4, background: 'rgba(0,0,0,0.03)', borderRadius: 12 }}>
                <button
                  type="button"
                  className={`btn ${uploadType === 'generate' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setUploadType('generate')}
                  style={{ flex: 1, fontSize: '0.82rem', boxShadow: uploadType === 'generate' ? '0 4px 12px rgba(99,102,241,0.2)' : 'none' }}
                >
                  🤖 AI Generate
                </button>
                <button
                  type="button"
                  className={`btn ${uploadType === 'direct' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setUploadType('direct')}
                  style={{ flex: 1, fontSize: '0.82rem', boxShadow: uploadType === 'direct' ? '0 4px 12px rgba(99,102,241,0.2)' : 'none' }}
                >
                  🎬 Direct Video
                </button>
                <button
                  type="button"
                  className={`btn ${uploadType === 'ppt' ? 'btn-primary' : 'btn-ghost'}`}
                  onClick={() => setUploadType('ppt')}
                  style={{ flex: 1, fontSize: '0.82rem', boxShadow: uploadType === 'ppt' ? '0 4px 12px rgba(99,102,241,0.2)' : 'none' }}
                >
                  📊 PPT to Video
                </button>

              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Video Title <span className="required">*</span></label>
                  <input name="title" type="text" className="form-input" placeholder="e.g. Introduction to Quadratic Equations" value={form.title} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Subject <span className="required">*</span></label>
                  <select name="subject" className="form-select" value={form.subject} onChange={handleChange} required disabled style={{ backgroundColor: 'var(--bg-secondary)', cursor: 'not-allowed' }}>
                    <option value={user?.subject}>{user?.subject}</option>
                  </select>
                  <small className="form-hint" style={{ color: 'var(--text-muted)', fontSize: '0.75rem', marginTop: '4px', display: 'block' }}>You can only upload content for your assigned subject ({user?.subject}).</small>
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label className="form-label">Concept / Topic <span className="required">*</span></label>
                  <input name="concept" type="text" className="form-input" placeholder="e.g. Factoring, Discriminant" value={form.concept} onChange={handleChange} required />
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input name="tags" type="text" className="form-input" placeholder="e.g. algebra, equations, grade10" value={form.tags} onChange={handleChange} />
                </div>
              </div>

              {/* Language Selector */}
              <div className="form-group">
                <label className="form-label">Content Language <span className="required">*</span></label>
                <div className="lang-selector-grid">
                  {LANGUAGES.map(lang => (
                    <button
                      key={lang.code}
                      type="button"
                      className={`lang-select-card ${form.language === lang.code ? 'active' : ''}`}
                      onClick={() => setForm(p => ({ ...p, language: lang.code }))}
                    >
                      <span className="lang-select-flag">{lang.flag}</span>
                      <span className="lang-select-label">{lang.label}</span>
                      <span className="lang-select-desc">{lang.desc}</span>
                      {form.language === lang.code && <span className="lang-select-check">✓</span>}
                    </button>
                  ))}
                </div>
              </div>

              {/* Class Access Selector */}
              <div className="form-group">
                <label className="form-label">
                  Target Classes
                  <span style={{ fontWeight: 400, color: '#94a3b8', fontSize: '0.78rem', marginLeft: 8 }}>
                    (leave empty = accessible to all classes)
                  </span>
                </label>
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, marginTop: 6 }}>
                  {['Class 6', 'Class 7', 'Class 8', 'Class 9', 'Class 10'].map(cls => {
                    const selected = targetClasses.includes(cls);
                    return (
                      <button
                        key={cls}
                        type="button"
                        onClick={() => setTargetClasses(prev =>
                          selected ? prev.filter(c => c !== cls) : [...prev, cls]
                        )}
                        style={{
                          padding: '7px 18px',
                          borderRadius: 100,
                          border: selected ? '2px solid #6c63ff' : '1.5px solid rgba(0,0,0,0.1)',
                          background: selected ? 'linear-gradient(135deg,#6c63ff,#4b44d6)' : '#fff',
                          color: selected ? '#fff' : '#475569',
                          fontWeight: 600,
                          fontSize: '0.82rem',
                          cursor: 'pointer',
                          transition: 'all 0.2s',
                          boxShadow: selected ? '0 4px 12px rgba(108,99,255,0.35)' : 'none',
                        }}
                      >
                        {selected ? '✓ ' : ''}{cls}
                      </button>
                    );
                  })}
                  {targetClasses.length > 0 && (
                    <button
                      type="button"
                      onClick={() => setTargetClasses([])}
                      style={{ padding: '7px 14px', borderRadius: 100, border: 'none', background: 'rgba(239,68,68,0.08)', color: '#ef4444', fontWeight: 600, fontSize: '0.78rem', cursor: 'pointer' }}
                    >
                      Clear all
                    </button>
                  )}
                </div>
                {targetClasses.length > 0 && (
                  <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#6c63ff', fontWeight: 500 }}>
                    🔒 Only students from {targetClasses.join(', ')} can view this video
                  </div>
                )}
                {targetClasses.length === 0 && (
                  <div style={{ marginTop: 8, fontSize: '0.78rem', color: '#10b981', fontWeight: 500 }}>
                    🌐 All classes can access this video
                  </div>
                )}
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                  <label className="form-label" style={{ marginBottom: 0 }}>Description</label>
                  <button
                    type="button"
                    onClick={generateDescription}
                    disabled={descLoading || (!form.title && !form.concept)}
                    style={{
                      display: 'inline-flex', alignItems: 'center', gap: 6,
                      padding: '4px 12px', borderRadius: 20, fontSize: '0.78rem',
                      fontWeight: 600, cursor: 'pointer', border: 'none',
                      background: descLoading || (!form.title && !form.concept)
                        ? 'rgba(108,99,255,0.3)'
                        : 'linear-gradient(135deg, #6c63ff, #4b44d6)',
                      color: '#fff',
                      boxShadow: '0 2px 8px rgba(108,99,255,0.35)',
                      transition: 'all 0.2s',
                      opacity: (!form.title && !form.concept) ? 0.5 : 1,
                    }}
                  >
                    {descLoading ? (
                      <><span className="spinner" style={{ width: 12, height: 12, borderWidth: 1.5 }} /> Generating...</>
                    ) : (
                      <>✨ AI Generate</>
                    )}
                  </button>
                </div>
                <input
                  name="description"
                  type="text"
                  className="form-input"
                  placeholder="Brief description of what students will learn — or click ✨ AI Generate"
                  value={form.description}
                  onChange={handleChange}
                  style={descLoading ? { opacity: 0.6 } : {}}
                />
                {descLoading && (
                  <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 4, display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span className="spinner" style={{ width: 10, height: 10, borderWidth: 1.5, borderTopColor: 'var(--primary)', borderColor: 'rgba(108,99,255,0.2)' }} />
                    Gemini is writing your description…
                  </div>
                )}
              </div>

              {uploadType === 'direct' && (
                <div className="form-group">
                  <label className="form-label">External Video URL <span className="required">* (If not uploading file)</span></label>
                  <input name="videoUrl" type="url" className="form-input" placeholder="e.g. YouTube URL or MP4 link" value={form.videoUrl} onChange={handleChange} />
                  <div className="content-hint"><span className="hint-ok">Provide a URL or use the upload box below to attach a .mp4 video.</span></div>

                  {form.videoUrl && (
                    <div style={{ marginTop: '16px', borderRadius: '12px', overflow: 'hidden', border: '1px solid var(--border)', background: '#000', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                      {(form.videoUrl.includes('youtube.com') || form.videoUrl.includes('youtu.be')) ? (
                        <iframe
                          width="100%"
                          height="315"
                          src={form.videoUrl.replace('watch?v=', 'embed/').replace('youtu.be/', 'youtube.com/embed/')}
                          title="YouTube video preview"
                          frameBorder="0"
                          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                          allowFullScreen
                          style={{ display: 'block' }}
                        ></iframe>
                      ) : form.videoUrl.match(/\.(mp4|webm|ogg)$/i) ? (
                        <video
                          src={form.videoUrl}
                          controls
                          style={{ width: '100%', maxHeight: '315px', display: 'block', objectFit: 'contain' }}
                        />
                      ) : (
                        <div style={{ padding: '20px', textAlign: 'center', color: '#fff', fontSize: '0.85rem' }}>
                          Preview not available for this URL format.
                        </div>
                      )}
                    </div>
                  )}
                </div>
              )}

              {uploadType === 'generate' && (
                <div className="form-group">
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 6 }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>
                      Educational Content <span className="required">*</span>
                      <span className="content-stats"> — {wordCount} words {wordCount > 0 && `· Est. ${fmtDur(estimatedDuration)}`}</span>
                    </label>
                    <button
                      type="button"
                      onClick={generateContent}
                      disabled={contentLoading || (!form.title && !form.concept)}
                      style={{
                        display: 'inline-flex', alignItems: 'center', gap: 6,
                        padding: '5px 14px', borderRadius: 20, fontSize: '0.8rem',
                        fontWeight: 600, cursor: 'pointer', border: 'none',
                        background: contentLoading || (!form.title && !form.concept)
                          ? 'rgba(108,99,255,0.3)'
                          : 'linear-gradient(135deg, #6c63ff, #4b44d6)',
                        color: '#fff',
                        boxShadow: '0 2px 10px rgba(108,99,255,0.4)',
                        transition: 'all 0.2s',
                        opacity: (!form.title && !form.concept) ? 0.5 : 1,
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {contentLoading ? (
                        <><span className="spinner" style={{ width: 13, height: 13, borderWidth: 1.5 }} /> Writing 1000 words...</>
                      ) : (
                        <>✨ AI Generate ~1000 words</>
                      )}
                    </button>
                  </div>
                  <div style={{ position: 'relative' }}>
                    <textarea
                      name="content"
                      className="form-textarea"
                      placeholder="Paste or type your educational content here — or click ✨ AI Generate to auto-fill ~1000 words. This will be narrated with AI voice and shown as animated slides."
                      value={form.content}
                      onChange={handleChange}
                      required={uploadType === 'generate'}
                      style={{ minHeight: 220, opacity: contentLoading ? 0.5 : 1, transition: 'opacity 0.2s' }}
                    />
                    {contentLoading && (
                      <div style={{
                        position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center', gap: 12,
                        background: 'rgba(255,255,255,0.7)', borderRadius: 8, backdropFilter: 'blur(4px)',
                      }}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {[0, 1, 2].map(i => (
                            <span key={i} style={{
                              width: 8, height: 8, borderRadius: '50%',
                              background: '#6c63ff',
                              animation: `pulse 1.2s ease-in-out ${i * 0.2}s infinite`,
                              display: 'inline-block',
                            }} />
                          ))}
                        </div>
                        <span style={{ fontSize: '0.85rem', fontWeight: 600, color: '#6c63ff' }}>Gemini is generating your 1000-word lesson…</span>
                        <span style={{ fontSize: '0.75rem', color: '#94a3b8' }}>This may take 10-20 seconds</span>
                      </div>
                    )}
                  </div>
                  <div className="content-hint" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className={wordCount < 300 ? 'hint-warn' : wordCount < 650 ? 'hint-ok' : wordCount <= 1100 ? 'hint-good' : 'hint-ok'}>
                      {wordCount < 300 ? '⚠️ Too short — aim for 650+ words for a 5 min video' : wordCount < 650 ? '✓ Good start — add more for a better experience' : wordCount <= 1100 ? '🎯 Optimal length! This will be a 5-8 min video with voice narration' : '📝 Great content — video will be ~8 minutes'}
                    </span>
                    {form.content && (
                      <button
                        type="button"
                        onClick={() => { setForm(p => ({ ...p, content: '' })); setWordCount(0); }}
                        style={{ fontSize: '0.75rem', color: '#94a3b8', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 6px' }}
                      >
                        Clear
                      </button>
                    )}
                  </div>
                </div>
              )}

              {/* PPT Upload Zone */}
              {uploadType === 'ppt' && (
                <div className="form-group">
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <label className="form-label" style={{ marginBottom: 0 }}>PowerPoint File <span className="required">*</span></label>
                    <a href="https://gamma.app" target="_blank" rel="noopener noreferrer" className="btn btn-sm" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white', textDecoration: 'none', padding: '4px 12px', borderRadius: '20px', fontSize: '0.8rem', display: 'flex', alignItems: 'center', gap: '4px' }}>
                      ✨ Create PPT with Gamma AI
                    </a>
                  </div>
                  <div
                    className="file-upload-zone"
                    onClick={() => document.getElementById('pptFileInput').click()}
                    style={{ borderColor: pptFile ? 'var(--primary)' : undefined, background: pptFile ? 'var(--primary-light)' : undefined }}
                  >
                    {pptFile ? (
                      <div className="file-selected" style={{ flexDirection: 'column', gap: 8 }}>
                        <span style={{ fontSize: '2.2rem' }}>📊</span>
                        <span style={{ fontWeight: 600 }}>{pptFile.name}</span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{(pptFile.size / 1024 / 1024).toFixed(2)} MB</span>
                        <button type="button" className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setPptFile(null); }}>Remove</button>
                      </div>
                    ) : (
                      <>
                        <span className="file-icon">📊</span>
                        <p>Click to select a PowerPoint file</p>
                        <span className="file-hint">.pptx format · up to 100MB</span>
                      </>
                    )}
                  </div>
                  <input
                    id="pptFileInput"
                    type="file"
                    accept=".pptx,application/vnd.openxmlformats-officedocument.presentationml.presentation"
                    hidden
                    onChange={e => setPptFile(e.target.files[0] || null)}
                  />
                  <div className="content-hint" style={{ marginTop: 8 }}>
                    <span className="hint-ok">🎬 Your slides will be exported as images, AI narration will be generated for each slide, and all clips will be stitched into an MP4 video automatically.</span>
                  </div>
                </div>
              )}

              {/* Slide Builder Zone */}
              {uploadType === 'builder' && (
                <div className="form-group" style={{ background: '#f8fafc', padding: 20, borderRadius: 12, border: '1px solid var(--border)' }}>
                  <h3 style={{ marginBottom: 16, fontSize: '1.1rem', display: 'flex', justifyContent: 'space-between' }}>
                    Interactive Slide Builder
                    <span style={{ fontSize: '0.8rem', fontWeight: 400, color: 'var(--text-muted)' }}>{slides.length} slides</span>
                  </h3>
                  {slides.map((slide, index) => (
                    <div key={slide.id} style={{ display: 'flex', flexDirection: 'row', gap: '24px', padding: '20px', border: '1px solid var(--border)', borderRadius: '12px', marginBottom: '16px', background: '#fff', boxShadow: '0 2px 8px rgba(0,0,0,0.04)' }}>

                      {/* Left Side: Image */}
                      <div style={{ flex: '0 0 40%', display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <label className="form-label">Slide Image</label>
                          <div style={{ display: 'flex', gap: '12px' }}>
                            <button
                              type="button"
                              onClick={() => autofetchWebImage(slide.id)}
                              style={{ fontSize: '0.75rem', color: '#059669', background: 'rgba(5,150,105,0.1)', border: 'none', cursor: 'pointer', fontWeight: 600, padding: '4px 8px', borderRadius: 4, display: 'flex', alignItems: 'center', gap: '4px' }}
                            >
                              🌐 Auto-Fetch Web Image
                            </button>
                            <label style={{ fontSize: '0.75rem', color: '#6c63ff', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '4px' }}>
                              📁 Upload File
                              <input
                                type="file"
                                accept="image/*"
                                hidden
                                onChange={(e) => handleSlideImageUpload(slide.id, e)}
                              />
                            </label>
                          </div>
                        </div>
                        <input
                          type="url"
                          className="form-input"
                          placeholder="Or paste direct image URL (.jpg/.png)..."
                          value={slide.imageFile ? '' : slide.imageUrl}
                          onChange={(e) => {
                            let val = e.target.value;
                            updateSlide(slide.id, 'imageFile', null);
                            
                            // MAGIC FIX: If the user pastes a full Bing/Google search page link, 
                            // extract their search query and auto-generate the image for them!
                            try {
                              if (val.includes('bing.com/search') || val.includes('google.com/search') || val.includes('bing.com/images/search')) {
                                const urlObj = new URL(val);
                                const q = urlObj.searchParams.get('q');
                                if (q) {
                                  const query = encodeURIComponent(`Educational high quality diagram of ${q}, clean background`);
                                  const seed = Math.floor(Math.random() * 1000000);
                                  val = `https://image.pollinations.ai/prompt/${query}?width=800&height=600&nologo=true&seed=${seed}`;
                                }
                              }
                            } catch (err) {}

                            updateSlide(slide.id, 'imageUrl', val);
                          }}
                          disabled={!!slide.imageFile}
                        />
                        {slide.imageFile && <div style={{ fontSize: '0.75rem', color: 'var(--primary)', marginTop: 4 }}>✓ Local file selected</div>}
                        {slide.imageUrl && (slide.imageUrl.includes('bing.com/ck') || slide.imageUrl.includes('google.com/url')) && (
                          <div style={{ fontSize: '0.75rem', color: '#ef4444', marginTop: 4, fontWeight: 500 }}>
                            ⚠️ You pasted a search result link. Please right-click the image and select <b>"Copy Image Address"</b>, or save the image and upload it using the button above.
                          </div>
                        )}

                        <div style={{ marginTop: '12px', height: '180px', backgroundColor: '#f1f5f9', borderRadius: '8px', overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center', border: '1px dashed #cbd5e1' }}>
                          {slide.imageUrl ? (
                            <img src={slide.imageUrl} alt={`Slide ${index + 1}`} style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }} onError={(e) => { e.target.onerror = null; e.target.src = 'https://placehold.co/400x300?text=Invalid+Image+Link'; }} />
                          ) : (
                            <span style={{ color: '#94a3b8', fontSize: '0.9rem' }}>🖼️ Image Preview</span>
                          )}
                        </div>
                      </div>

                      {/* Right Side: Matter */}
                      <div style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 4 }}>
                          <label className="form-label" style={{ marginBottom: 0, display: 'flex', alignItems: 'center', gap: '12px' }}>
                            Matter / Text Content
                            {slide.imageUrl && (
                              <button
                                type="button"
                                onClick={() => analyzeSlideImage(slide.id, slide)}
                                disabled={slide.analyzing}
                                style={{ background: slide.analyzing ? '#cbd5e1' : 'linear-gradient(135deg, #6c63ff, #4b44d6)', color: '#fff', border: 'none', padding: '4px 10px', borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600, cursor: slide.analyzing ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
                              >
                                {slide.analyzing ? '⏳ Analyzing...' : '✨ AI Write from Image'}
                              </button>
                            )}
                          </label>
                          {slides.length > 1 && (
                            <button type="button" onClick={() => removeSlide(slide.id)} style={{ color: '#ef4444', fontSize: '0.8rem', background: 'rgba(239,68,68,0.1)', border: 'none', cursor: 'pointer', padding: '4px 8px', borderRadius: 4 }}>Remove Slide</button>
                          )}
                        </div>
                        <textarea
                          className="form-textarea"
                          style={{ flex: 1, minHeight: '210px', opacity: slide.analyzing ? 0.6 : 1 }}
                          placeholder="Enter the textual content for this slide. This matter will be displayed on the right and narrated in the video..."
                          value={slide.text}
                          onChange={(e) => updateSlide(slide.id, 'text', e.target.value)}
                          disabled={slide.analyzing}
                        ></textarea>
                      </div>
                    </div>
                  ))}
                  <button type="button" onClick={addSlide} className="btn btn-secondary" style={{ width: '100%', borderStyle: 'dashed', background: '#fff' }}>
                    + Add New Slide
                  </button>
                  <div className="content-hint" style={{ marginTop: 12 }}>
                    <span className="hint-ok">🎬 When you upload, this content will automatically be narrated and converted into an interactive video.</span>
                  </div>
                </div>
              )}

              {/* Regular file upload (not shown for ppt mode or builder) */}
              {(uploadType !== 'ppt' && uploadType !== 'builder') && (
                <div className="form-group">
                  <label className="form-label">
                    {uploadType === 'direct' ? 'Upload Video File (Optional if URL provided)' : 'Upload Background Image (Optional)'}
                  </label>
                  <div className="file-upload-zone" onClick={() => document.getElementById('fileInput').click()}>
                    {files && files.length > 0 ? (
                      <div className="files-selected" style={{ display: 'flex', flexDirection: 'column', gap: '12px', width: '100%' }}>
                        {Array.from(files).map((f, i) => (
                          <div key={i} className="file-selected" style={{ display: 'flex', flexDirection: 'column', gap: '12px', background: 'rgba(99,102,241,0.05)', padding: '16px', borderRadius: '12px', border: '1px solid rgba(99,102,241,0.2)' }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                              <span style={{ fontWeight: 600, color: 'var(--text-heading)' }}>📎 {f.name}</span>
                              <button type="button" className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setFiles(files.filter((_, idx) => idx !== i)); }}>Remove</button>
                            </div>
                            {f.type.startsWith('video/') && (
                              <div style={{ width: '100%', borderRadius: '8px', overflow: 'hidden', background: '#000', boxShadow: '0 4px 12px rgba(0,0,0,0.1)' }}>
                                <video
                                  src={URL.createObjectURL(f)}
                                  controls
                                  style={{ width: '100%', maxHeight: '300px', display: 'block', objectFit: 'contain' }}
                                  onClick={e => e.stopPropagation()}
                                />
                              </div>
                            )}
                          </div>
                        ))}
                        {files.length > 1 && (
                          <button type="button" className="btn btn-ghost btn-sm" onClick={e => { e.stopPropagation(); setFiles([]); }}>Remove All</button>
                        )}
                      </div>
                    ) : (
                      <>
                        <span className="file-icon">{uploadType === 'direct' ? '🎬' : '🖼️'}</span>
                        <p>Click to upload or drag &amp; drop</p>
                        <span className="file-hint">{uploadType === 'direct' ? 'Multiple videos (.mp4, .webm) up to 50MB each' : 'Images or PDFs up to 10MB'}</span>
                      </>
                    )}
                  </div>
                  <input
                    id="fileInput"
                    type="file"
                    accept={uploadType === 'direct' ? 'video/mp4,video/webm' : 'image/*,application/pdf'}
                    multiple={uploadType === 'direct'}
                    hidden
                    onChange={e => setFiles(Array.from(e.target.files))}
                  />
                </div>
              )}

              <div className="upload-actions">
                <button type="button" className="btn btn-secondary" onClick={() => navigate('/teacher/dashboard')}>Cancel</button>
                <button type="submit" className="btn btn-primary btn-lg" disabled={loading}>
                  {loading
                    ? <><span className="spinner" /> {uploadType === 'ppt' ? 'Uploading PPT...' : 'Generating Video...'}</>
                    : uploadType === 'ppt' ? '📊 Upload PPT & Generate Video' : '🎬 Upload & Generate Video'
                  }
                </button>
              </div>
            </form>
          </div>

          {/* Chatbot Panel */}
          <div className="chatbot-panel animate-fade">
            <div className="panel-header">
              <h2>🤖 AI Content Assistant</h2>
              <p>Ask for tips on creating better educational content</p>
            </div>

            <div className="chat-messages">
              {chatMessages.map((msg, i) => (
                <div key={i} className={`chat-message ${msg.role}`}>
                  {msg.role === 'bot' && <div className="chat-avatar">🤖</div>}
                  <div className="chat-bubble">
                    <p>{msg.text}</p>
                    {msg.suggestions?.length > 0 && (
                      <div className="chat-suggestions">
                        {msg.suggestions.map((s, j) => (
                          <button key={j} className="suggestion-chip" onClick={() => sendChatMessage(s)}>{s}</button>
                        ))}
                      </div>
                    )}
                  </div>
                  {msg.role === 'user' && <div className="chat-avatar user-avatar">{user?.name?.charAt(0)}</div>}
                </div>
              ))}
              {chatLoading && (
                <div className="chat-message bot">
                  <div className="chat-avatar">🤖</div>
                  <div className="chat-bubble typing">
                    <span /><span /><span />
                  </div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <div className="chat-input-row">
              <input
                type="text"
                className="form-input"
                placeholder="Ask for content creation tips..."
                value={chatInput}
                onChange={e => setChatInput(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendChatMessage()}
                disabled={chatLoading}
              />
              <button className="btn btn-primary" onClick={() => sendChatMessage()} disabled={!chatInput.trim() || chatLoading}>
                Send
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}