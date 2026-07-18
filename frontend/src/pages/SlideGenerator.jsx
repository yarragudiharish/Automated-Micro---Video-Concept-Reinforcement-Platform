import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api from '../api';
import './SlideGenerator.css';

export default function SlideGenerator() {
  const { user } = useAuth();
  const [topic, setTopic] = useState('');
  const [loading, setLoading] = useState(false);
  const [generatingPpt, setGeneratingPpt] = useState(false);
  const [generatingVideo, setGeneratingVideo] = useState(false);
  const [scriptData, setScriptData] = useState(null);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [extractingText, setExtractingText] = useState(false);
  const [generatingGamma, setGeneratingGamma] = useState(false);
  const [gammaStatus, setGammaStatus] = useState('');

  // Google Slides state
  const [generatingGSlides, setGeneratingGSlides] = useState(false);
  const [gSlidesResult, setGSlidesResult] = useState(null);
  const [gSlidesConfigured, setGSlidesConfigured] = useState(null);
  const [gSlidesStep, setGSlidesStep] = useState('');

  useEffect(() => {
    api.get('/google-slides/status').then(res => {
      if (res.data.success) setGSlidesConfigured(res.data);
    }).catch(() => setGSlidesConfigured(null));
  }, []);

  const handleFileUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setExtractingText(true);
    setError('');
    setSuccess('');
    const formData = new FormData();
    formData.append('file', file);
    try {
      const res = await api.post('/ppt/extract-text', formData, {
        headers: { 'Content-Type': 'multipart/form-data' }
      });
      if (res.data.success) {
        setTopic((prev) => prev ? prev + '\n\n' + res.data.text : res.data.text);
        setSuccess('File text extracted successfully! You can now analyze it.');
      } else {
        setError(res.data.message || 'Failed to extract text from file');
      }
    } catch (err) {
      console.error(err);
      setError('Error extracting text from file');
    } finally {
      setExtractingText(false);
      e.target.value = '';
    }
  };

  const handleGenerateScript = async () => {
    if (!topic.trim()) { setError('Please provide a topic or lesson plan first.'); return; }
    setLoading(true); setError(''); setSuccess('');
    try {
      const res = await api.post('/ppt/generate-script', { topic });
      if (res.data.success) {
        setScriptData(res.data.script);
        setSuccess('Script generated successfully! You can now adjust it before exporting.');
      } else { setError(res.data.message || 'Failed to generate script'); }
    } catch (err) { console.error(err); setError('Error generating script from backend'); }
    finally { setLoading(false); }
  };

  const handleGenerateGamma = async () => {
    if (!topic.trim()) { setError('Please provide a topic or lesson plan first.'); return; }
    setGeneratingGamma(true); setError(''); setSuccess('');
    setGammaStatus('Starting Gamma presentation generation...');
    try {
      const res = await api.post('/ppt/generate-gamma-presentation', { topic });
      if (res.data.success) {
        const genId = res.data.generationId;
        setGammaStatus('Gamma is generating your presentation... This usually takes around 30-60 seconds.');
        const pollInterval = setInterval(async () => {
          try {
            const statusRes = await api.get(`/ppt/gamma-status/${genId}`);
            if (statusRes.data.success) {
              const statusData = statusRes.data.data;
              if (statusData.status === 'completed' || statusData.status === 'done' || statusData.exportUrl) {
                clearInterval(pollInterval);
                setGeneratingGamma(false); setGammaStatus('');
                setSuccess('Gamma presentation successfully generated! Downloading...');
                const url = statusData.exportUrl || statusData.gammaUrl;
                if (url) window.open(url, '_blank');
              } else if (statusData.status === 'failed' || statusData.status === 'error') {
                clearInterval(pollInterval);
                setGeneratingGamma(false); setGammaStatus('');
                setError('Gamma presentation generation failed.');
              }
            }
          } catch (pollErr) { console.error('Polling error', pollErr); }
        }, 5000);
      } else {
        setGeneratingGamma(false); setGammaStatus('');
        setError(res.data.message || 'Failed to start Gamma generation');
      }
    } catch (err) {
      console.error(err); setGeneratingGamma(false); setGammaStatus('');
      setError(err.response?.data?.message || 'Error triggering Gamma generation. Check API Key.');
    }
  };

  // ─── Google Slides: Generate from topic directly ──────────────────────────
  const handleGenerateGoogleSlides = async () => {
    if (!topic.trim()) { setError('Please provide a topic or lesson plan first.'); return; }
    setGeneratingGSlides(true); setError(''); setSuccess(''); setGSlidesResult(null);
    setGSlidesStep('Generating slide content with Gemini AI...');
    try {
      const res = await api.post('/google-slides/generate', { topic }, { timeout: 300000 });
      if (res.data.success) {
        setGSlidesResult(res.data);
        setSuccess(`Google Slides presentation created with ${res.data.slidesCount} slides!`);
        setGSlidesStep('');
      } else {
        setError(res.data.message || 'Failed to generate Google Slides');
        setGSlidesStep('');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Google Slides generation failed. Check credentials.');
      setGSlidesStep('');
    } finally { setGeneratingGSlides(false); }
  };

  // ─── Google Slides: Generate from existing script ─────────────────────────
  const handleScriptToGoogleSlides = async () => {
    if (!scriptData) return;
    setGeneratingGSlides(true); setError(''); setSuccess(''); setGSlidesResult(null);
    setGSlidesStep('Creating Google Slides from your script...');
    try {
      const res = await api.post('/google-slides/generate-from-script', {
        script: scriptData,
        title: scriptData[0]?.title || 'AI Generated Presentation'
      }, { timeout: 300000 });
      if (res.data.success) {
        setGSlidesResult(res.data);
        setSuccess(`Google Slides presentation created with ${res.data.slidesCount} slides!`);
        setGSlidesStep('');
      } else {
        setError(res.data.message || 'Failed to create Google Slides from script');
        setGSlidesStep('');
      }
    } catch (err) {
      console.error(err);
      setError(err.response?.data?.message || 'Failed to push script to Google Slides.');
      setGSlidesStep('');
    } finally { setGeneratingGSlides(false); }
  };

  const handleGeneratePpt = async () => {
    if (!scriptData) return;
    setGeneratingPpt(true); setError(''); setSuccess('');
    try {
      const res = await api.post('/ppt/generate-ppt', { script: scriptData }, { timeout: 600000 });
      if (res.data.success) {
        setSuccess('PPT Generated successfully!');
        const a = document.createElement('a');
        let downloadUrl = res.data.fileUrl;
        if (api.defaults.baseURL) downloadUrl = api.defaults.baseURL.replace('/api', '') + res.data.fileUrl;
        a.href = downloadUrl;
        a.setAttribute('download', 'AI_Presentation.pptx');
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else { setError(res.data.message || 'Failed to generate presentation'); }
    } catch (err) { console.error(err); setError('Error generating presentation from backend'); }
    finally { setGeneratingPpt(false); }
  };

  const handleGenerateVideo = async () => {
    if (!scriptData) return;
    setGeneratingVideo(true); setError('');
    setSuccess('Video rendering started! This usually takes 1 to 3 minutes computationally...');
    try {
      const res = await api.post('/ppt/generate-video', { script: scriptData }, { timeout: 600000 });
      if (res.data.success) {
        setSuccess('✨ Educational Video Assembled successfully! Uploading directly to your classroom dashboard...');
        const fileUrl = res.data.fileUrl;
        try {
          const formData = new FormData();
          formData.append('title', scriptData[0]?.title || 'NotebookLM AI Generated Lesson');
          formData.append('subject', user?.subject || 'Mathematics');
          formData.append('concept', 'Concept Overview');
          formData.append('content', 'Direct generation from notebookLM sources');
          formData.append('language', 'en');
          formData.append('videoUrl', fileUrl);
          await api.post('/videos', formData, { headers: { 'Content-Type': 'multipart/form-data' } });
          setSuccess('🎉 Video seamlessly uploaded to your classroom feed automatically!');
        } catch (uploadErr) {
          console.error(uploadErr);
          setError('Video generated locally, but failed to auto-upload to dashboard feed.');
        }
        const a = document.createElement('a');
        let downloadUrl = fileUrl;
        if (api.defaults.baseURL) downloadUrl = api.defaults.baseURL.replace('/api', '') + res.data.fileUrl;
        a.href = downloadUrl; a.setAttribute('download', 'AI_Lesson_Video.mp4');
        document.body.appendChild(a); a.click(); document.body.removeChild(a);
      } else { setError(res.data.message || 'Failed to render video'); }
    } catch (err) {
      console.error(err);
      if (err.code === 'ECONNABORTED') setError("Video rendering timed out! Check your backend uploads folder.");
      else setError("Error rendering video. Make sure Python's moviepy is processing successfully!");
    } finally { setGeneratingVideo(false); }
  };

  const updateScriptItem = (index, field, value) => {
    const updated = [...scriptData];
    updated[index] = { ...updated[index], [field]: value };
    setScriptData(updated);
  };

  const downloadGSlidesPptx = () => {
    if (!gSlidesResult?.pptxDownloadUrl) return;
    const a = document.createElement('a');
    let url = gSlidesResult.pptxDownloadUrl;
    if (api.defaults.baseURL) url = api.defaults.baseURL.replace('/api', '') + url;
    a.href = url; a.setAttribute('download', 'Google_Slides_Export.pptx');
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
  };

  const anyBusy = loading || generatingPpt || generatingVideo || generatingGamma || generatingGSlides;

  return (
    <div className="page-container relative-container">
      <div className="dashboard-bg-slider" style={{ zIndex: 0 }}>
        <div className="dashboard-slide"></div>
        <div className="dashboard-bg-overlay"></div>
      </div>
      <Navbar />

      <div className="slide-gen-wrapper" style={{ zIndex: 1, position: 'relative' }}>
        <div className="slide-gen-header animate-fade">
          <h1>📓 NotebookLM Video Generator</h1>
          <p>Paste your source materials to automatically generate a fully narrated, illustrated video grounded in your notes.</p>
        </div>

        <div className="slide-gen-container animate-fade slide-gen-card">
          {error && <div className="alert alert-error">{error}</div>}
          {success && <div className="alert alert-success">{success}</div>}
          {gammaStatus && <div className="alert alert-info">{gammaStatus}</div>}
          {gSlidesStep && (
            <div className="alert alert-info gslides-step">
              <span className="spinner-small" style={{ marginRight: 8 }}></span>
              {gSlidesStep}
            </div>
          )}

          {/* ── Google Slides Result Card ── */}
          {gSlidesResult && (
            <div className="gslides-result-card animate-slide-up">
              <div className="gslides-result-icon">🎉</div>
              <h3>Google Slides Presentation Ready!</h3>
              <p>{gSlidesResult.slidesCount} slides created with images</p>
              <div className="gslides-result-actions">
                <a href={gSlidesResult.presentationUrl} target="_blank" rel="noopener noreferrer" className="btn btn-gslides-open">
                  📊 Open in Google Slides
                </a>
                {gSlidesResult.pptxDownloadUrl && (
                  <button className="btn btn-gslides-download" onClick={downloadGSlidesPptx}>
                    📥 Download .pptx
                  </button>
                )}
              </div>
              <div className="gslides-link-copy">
                <input type="text" readOnly value={gSlidesResult.presentationUrl} onClick={(e) => { e.target.select(); navigator.clipboard?.writeText(gSlidesResult.presentationUrl); }} />
                <span className="copy-hint">Click to copy link</span>
              </div>
            </div>
          )}

          <div className="form-group slide-gen-input-group">
            <label style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span>Source Material (Paste notes, or upload document/PPT)</span>
              <div>
                <input type="file" id="sourceFile" style={{ display: 'none' }} onChange={handleFileUpload} accept=".pptx,.pdf,.docx,.txt" />
                <button className="btn btn-secondary btn-sm" onClick={() => document.getElementById('sourceFile').click()} disabled={extractingText} style={{ fontSize: '0.8rem', padding: '0.3rem 0.6rem' }}>
                  {extractingText ? 'Extracting...' : '📎 Upload PPT/PDF/Doc'}
                </button>
              </div>
            </label>
            <textarea className="form-input" rows="6" placeholder="Paste your raw learning material here, or upload a PPT... (e.g., The laws of thermodynamics notes...)" value={topic} onChange={(e) => setTopic(e.target.value)}></textarea>
          </div>

          <div className="slide-gen-actions" style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
            <button className="btn btn-primary" onClick={handleGenerateScript} disabled={anyBusy}>
              {loading ? <span className="spinner-small"></span> : '1. Analyze Sources & Generate Script'}
            </button>

            {/* Google Slides Button */}
            <button className="btn btn-gslides" onClick={handleGenerateGoogleSlides} disabled={anyBusy} title={gSlidesConfigured?.configured === false ? 'Google credentials not configured' : 'Generate directly into Google Slides'}>
              {generatingGSlides ? <span className="spinner-small"></span> : '📊 Auto-Generate Google Slides'}
            </button>

            <a href="https://gamma.app" target="_blank" rel="noopener noreferrer" className="btn btn-secondary" style={{ background: 'linear-gradient(135deg, #8b5cf6, #6d28d9)', color: 'white', border: 'none', display: 'flex', alignItems: 'center', justifyContent: 'center', textDecoration: 'none' }}>
              ✨ Create with Gamma App
            </a>
          </div>

          {scriptData && (
            <div className="script-editor-section mt-5 animate-slide-up">
              <h2>Review Generated Script</h2>
              <div className="script-cards">
                {scriptData.map((item, idx) => (
                  <div key={idx} className="script-card card-hover">
                    <div className="script-card-header"><h3>Slide {item.slide}</h3></div>
                    <div className="form-group">
                      <label>Title</label>
                      <input type="text" className="form-input" value={item.title} onChange={(e) => updateScriptItem(idx, 'title', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>Visual Generation Query / Keywords</label>
                      <input type="text" className="form-input" value={item.keyword_query || ''} onChange={(e) => updateScriptItem(idx, 'keyword_query', e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label>On-Screen Caption / Highlight</label>
                      <textarea className="form-input" rows="2" value={item.caption || (Array.isArray(item.content) ? item.content.join(' ') : item.content) || ''} onChange={(e) => updateScriptItem(idx, 'caption', e.target.value)}></textarea>
                    </div>
                    <div className="form-group">
                      <label>Narration / Voiceover Script</label>
                      <textarea className="form-input narration-input" rows="3" value={item.narration} onChange={(e) => updateScriptItem(idx, 'narration', e.target.value)}></textarea>
                    </div>
                  </div>
                ))}
              </div>

              <div className="slide-gen-actions mt-4 btn-right" style={{ gap: '1rem' }}>
                {/* Push to Google Slides from script */}
                <button className="btn btn-gslides" onClick={handleScriptToGoogleSlides} disabled={anyBusy}>
                  {generatingGSlides ? <span className="spinner-small"></span> : '📊 Push to Google Slides'}
                </button>
                <button className="btn btn-success" onClick={handleGeneratePpt} disabled={anyBusy}>
                  {generatingPpt ? <span className="spinner-small"></span> : '2. Download Presentation (.pptx) 📥'}
                </button>
                <button className="btn btn-primary" onClick={handleGenerateVideo} disabled={anyBusy} style={{ background: 'linear-gradient(135deg, #f59e0b, #d97706)', border: 'none' }}>
                  {generatingVideo ? <span className="spinner-small"></span> : '3. Generate Complete Video (.mp4) 🎬'}
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
