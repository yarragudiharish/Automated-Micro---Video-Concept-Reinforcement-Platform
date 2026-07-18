import React, { useEffect, useState, useRef, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Navbar from '../components/Navbar';
import api, { slowApi } from '../api';
import './VideoPlayer.css';

const SUBJECT_COLORS = { Mathematics: '#f59e0b', 'Physical Science': '#3b82f6', 'Biological Science': '#10b981', 'Social Studies': '#ec4899' };
const SUBJECT_ICONS = { Mathematics: '📐', 'Physical Science': '⚗️', 'Biological Science': '🧬', 'Social Studies': '🌍' };

// ── Concept-specific image helpers ──────────────────────────────────────────
// Builds an Unsplash Source URL that searches by the actual concept keywords.
// e.g. concept="Heart", heading="Heart Chambers" → image of heart anatomy
const buildUnsplashUrl = (concept, heading, subject) => {
  const terms = [concept, heading].filter(Boolean).join(' ');
  return `https://source.unsplash.com/1280x720/?${encodeURIComponent(terms)}`;
};

// Fallback Unsplash URLs per subject (used when Wikipedia has no image)
const SUBJECT_FALLBACK = {
  Mathematics:          'https://source.unsplash.com/1280x720/?mathematics,geometry',
  'Physical Science':   'https://source.unsplash.com/1280x720/?physics,laboratory',
  'Biological Science': 'https://source.unsplash.com/1280x720/?biology,science',
  'Social Studies':     'https://source.unsplash.com/1280x720/?history,world,society',
};



const LANGUAGES = [
  { code: 'en', label: 'English', flag: '🇬🇧', ttsLang: 'en' },
  { code: 'hi', label: 'हिन्दी', flag: '🇮🇳', ttsLang: 'hi' },
  { code: 'te', label: 'తెలుగు', flag: '🇮🇳', ttsLang: 'te' }
];

const SLIDE_ANIMATIONS = ['anim-fade-up', 'anim-fade-left', 'anim-zoom-in', 'anim-fade-right', 'anim-scale-up'];

// Detect if content was created with the slide builder tool
const isBuilderContent = (content) => content && content.includes('[Image:') && content.includes('Slide 1:');

// Parse slide-builder format into slide objects with real teacher images
const parseBuilderSlides = (content, title, concept, subject) => {
  const parts = content.split(/\n---\n/);
  const slides = [];

  // Title slide
  slides.push({
    type: 'title', heading: title, subtext: `📌 ${concept}`,
    icon: SUBJECT_ICONS[subject] || '📚',
    narration: `Welcome to this lesson on ${title}. Today we will explore ${concept} in ${subject}.`,
    animation: 'anim-zoom-in',
    bgImage: null // will be set below
  });

  parts.forEach((part, idx) => {
    // Extract image URL from [Image: URL]
    const imgMatch = part.match(/\[Image:\s*([^\]]+)\]/);
    const imageUrl = imgMatch ? imgMatch[1].trim() : null;

    // Extract text — everything after the [Image: ...] line
    const textPart = part.replace(/^Slide \d+:\s*/, '').replace(/\[Image:[^\]]*\]\s*/g, '').trim();
    if (!textPart) return;

    // Shorten to main point for on-screen display
    let mainPoint = textPart.split(/[.!?]/)[0].trim();
    if (mainPoint.split(' ').length > 12) mainPoint = mainPoint.split(' ').slice(0, 10).join(' ') + '...';

    slides.push({
      type: 'content',
      heading: `Slide ${idx + 1}`,
      text: mainPoint,
      narration: textPart,
      animation: SLIDE_ANIMATIONS[idx % SLIDE_ANIMATIONS.length],
      bgImage: imageUrl  // use teacher's actual image
    });
  });

  slides.push({
    type: 'summary', heading: 'Key Takeaways', subtext: `${title} — ${concept}`,
    narration: `That concludes our lesson on ${title}. Remember the key concepts of ${concept}. Thank you for watching!`,
    animation: 'anim-fade-up',
    bgImage: null // will be set below
  });

  return slides;
};

function splitIntoSlides(content, title, concept, subject) {
  const sentences = content.replace(/([.!?।])\s+/g, '$1|||').split('|||').filter(s => s.trim());
  const slides = [];

  // Title slide — bgImage assigned later in fetchVideo after Wikipedia lookup
  slides.push({
    type: 'title', heading: title, subtext: `📌 ${concept}`,
    icon: SUBJECT_ICONS[subject] || '📚',
    narration: `Welcome to this lesson on ${title}. Today we will explore the concept of ${concept} in ${subject}.`,
    animation: 'anim-zoom-in',
    searchKeywords: concept  // used to look up Wikipedia concept image
  });

  let currentSlide = [];
  let wordCount = 0;

  const determineHeading = (text) => {
    const t = text.toLowerCase();
    if (t.includes('defined as') || t.includes('definition') || t.includes('is known as')) return 'Definition';
    if (t.includes('formula') || t.includes('equation') || t.includes('calculated by')) return 'Formula / Equation';
    if (t.includes('diagram') || t.includes('structure') || t.includes('anatomy')) return 'Diagram Analysis';
    if (t.includes('example') || t.includes('for instance')) return 'Real-world Example';
    if (t.includes('theorem') || t.includes('law of') || t.includes('principle')) return 'Key Principle';
    return 'Concept Breakdown';
  };

  sentences.forEach((sentence) => {
    const words = sentence.trim().split(/\s+/).length;
    currentSlide.push(sentence.trim());
    wordCount += words;

    if (wordCount >= 40) {
      const text = currentSlide.join(' ');
      const idx = slides.length;
      const heading = determineHeading(text);
      
      // The on-screen text should be just the core main point
      let mainPoint = text.split(/[.,!?]/)[0].trim();
      if (mainPoint.split(' ').length > 12) mainPoint = mainPoint.split(' ').slice(0, 10).join(' ') + '...';
      
      const keywords = text.split(' ').filter(w => w.length > 5).slice(0, 3).join(' ');
      
      // searchKeywords = concept + heading — used for Unsplash Source topic-specific image
      slides.push({
        type: 'content', heading, text: mainPoint, narration: text, slideNum: idx,
        animation: SLIDE_ANIMATIONS[idx % SLIDE_ANIMATIONS.length],
        searchKeywords: `${concept} ${heading}`
      });
      currentSlide = [];
      wordCount = 0;
    }
  });

  if (currentSlide.length > 0) {
    const text = currentSlide.join(' ');
    const idx = slides.length;
    const heading = determineHeading(text);
    let mainPoint = text.split(/[.,!?]/)[0].trim();
    if (mainPoint.split(' ').length > 12) mainPoint = mainPoint.split(' ').slice(0, 10).join(' ') + '...';
    slides.push({
      type: 'content', heading, text: mainPoint, narration: text, slideNum: idx,
      animation: SLIDE_ANIMATIONS[idx % SLIDE_ANIMATIONS.length],
      searchKeywords: `${concept} ${heading}`
    });
  }

  slides.push({
    type: 'summary', heading: 'Key Takeaways', subtext: `${title} — ${concept}`,
    narration: `That concludes our lesson on ${title}. Remember the key concepts of ${concept}. Thank you for watching!`,
    animation: 'anim-fade-up',
    searchKeywords: concept  // summary reuses the concept image
  });

  return slides;
}

const getEmbedUrl = (url) => {
  if (!url) return '';
  let embedUrl = url;
  if (url.includes('youtube.com/watch?v=')) {
    const videoId = new URL(url).searchParams.get('v');
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  } else if (url.includes('youtu.be/')) {
    const videoId = url.split('youtu.be/')[1].split('?')[0];
    embedUrl = `https://www.youtube.com/embed/${videoId}?autoplay=1`;
  }
  return embedUrl;
};

export default function VideoPlayer() {
  const { id } = useParams();
  const { user, isStudent } = useAuth();
  const navigate = useNavigate();

  const [video, setVideo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [watchers, setWatchers] = useState([]);

  const [slides, setSlides] = useState([]);
  const [originalSlides, setOriginalSlides] = useState([]);
  const [currentSlide, setCurrentSlide] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [progress, setProgress] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [logged, setLogged] = useState(false);
  const [showTranscript, setShowTranscript] = useState(false);
  const [speechRate, setSpeechRate] = useState(1.0);
  const [topicGif, setTopicGif] = useState(null);

  // Chatbot State
  const [chatMessages, setChatMessages] = useState([
    { role: 'bot', text: "Hi! I'm your AI learning assistant 🤖 Ask me any question about this video!", suggestions: ['Summarize the video', 'Explain it simpler', 'Can you give an example?'] }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const chatEndRef = useRef(null);

  // Quiz State
  const [quizLoading, setQuizLoading] = useState(false);
  const [quizData, setQuizData] = useState(null);
  const [quizAnswers, setQuizAnswers] = useState({});
  const [quizScore, setQuizScore] = useState(null);

  // Flashcards State
  const [flashcardLoading, setFlashcardLoading] = useState(false);
  const [flashcards, setFlashcards] = useState(null);
  const [showFlashcards, setShowFlashcards] = useState(false);

  // Notes State (student only)
  const [noteContent, setNoteContent] = useState('');
  const [noteSaving, setNoteSaving] = useState(false);
  const [noteLastSaved, setNoteLastSaved] = useState(null);

  // Short Notes State
  const [showNotes, setShowNotes] = useState(false);
  const [aiNotes, setAiNotes] = useState(null);
  const [notesLoading, setNotesLoading] = useState(false);

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatMessages]);

  const [currentLang, setCurrentLang] = useState('en');
  const [translating, setTranslating] = useState(false);
  const [translatedContent, setTranslatedContent] = useState({});
  const [animKey, setAnimKey] = useState(0);
  const [audioLoading, setAudioLoading] = useState(false);

  const [ttsSource, setTtsSource] = useState('google');

  const audioRef = useRef(null);
  const timerRef = useRef(null);
  const startTimeRef = useRef(null);
  const pausedAtRef = useRef(0);
  const currentSlideRef = useRef(0);
  const elapsedRef = useRef(0); // always-current elapsed seconds (avoids stale closure)

  // Keep ref in sync
  useEffect(() => { currentSlideRef.current = currentSlide; }, [currentSlide]);

  // Preload voices for Web Speech API — load eagerly and store
  const [availableVoices, setAvailableVoices] = useState([]);

  useEffect(() => {
    if (!('speechSynthesis' in window)) return;

    const loadVoices = () => {
      const voices = window.speechSynthesis.getVoices();
      if (voices.length > 0) {
        setAvailableVoices(voices);
        // Log available Hindi/Telugu voices for debugging
        const hindiVoices = voices.filter(v => v.lang.startsWith('hi'));
        const teluguVoices = voices.filter(v => v.lang.startsWith('te'));
        console.log(`🔊 Available voices — Hindi: ${hindiVoices.length}, Telugu: ${teluguVoices.length}, Total: ${voices.length}`);
        if (hindiVoices.length > 0) console.log('Hindi voices:', hindiVoices.map(v => `${v.name} (${v.lang})`).join(', '));
        if (teluguVoices.length > 0) console.log('Telugu voices:', teluguVoices.map(v => `${v.name} (${v.lang})`).join(', '));
      }
    };

    loadVoices();
    window.speechSynthesis.onvoiceschanged = loadVoices;

    return () => { window.speechSynthesis.onvoiceschanged = null; };
  }, []);

  // Cleanup
  useEffect(() => {
    return () => {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      clearInterval(timerRef.current);
    };
  }, []);

  // Fetch video
  useEffect(() => {
    fetchVideo();
  }, [id]);

  const fetchVideo = async () => {
    try {
      setLoading(true);
      const { data } = await api.get(`/videos/${id}`);
      setVideo(data.video);
      if (data.video.quizData && data.video.quizData.length > 0) {
        setQuizData(data.video.quizData);
      }
      const content = data.video.content;
      const concept  = data.video.concept;
      const subject  = data.video.subject;
      const title    = data.video.title;

      // ── Step 1: Wikipedia concept image for title/summary slides ──────────
      let wikiConceptImage = null;
      try {
        const wikiRes = await fetch(
          `https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(concept)}`,
          { headers: { 'Accept': 'application/json' } }
        );
        if (wikiRes.ok) {
          const wikiData = await wikiRes.json();
          wikiConceptImage = wikiData.originalimage?.source || wikiData.thumbnail?.source || null;
        }
      } catch { /* use fallback */ }

      const fallbackUrl = SUBJECT_FALLBACK[subject] || `https://source.unsplash.com/1280x720/?${encodeURIComponent(concept)}`;

      let populatedSlides;

      // ── Step 2a: Slide Builder content — use teacher's actual images ───────
      if (isBuilderContent(content)) {
        const builderSlides = parseBuilderSlides(content, title, concept, subject);
        // Only use Wikipedia image for title/summary slides (teacher images for content slides)
        populatedSlides = builderSlides.map(slide => ({
          ...slide,
          bgImage: slide.bgImage
            ? slide.bgImage  // teacher's actual image
            : (wikiConceptImage || buildUnsplashUrl(concept, concept, subject)) // fallback for title/summary
        }));
      } else {
        // ── Step 2b: AI Generate / Direct Upload — use Wikipedia/Unsplash ────
        const gen = splitIntoSlides(content, title, concept, subject);
        populatedSlides = gen.map((slide) => {
          let bgImage;
          if (slide.type === 'title' || slide.type === 'summary') {
            bgImage = wikiConceptImage || buildUnsplashUrl(concept, concept, subject);
          } else {
            bgImage = buildUnsplashUrl(concept, slide.heading, subject);
          }
          return { ...slide, bgImage };
        });
      }

      setSlides(populatedSlides);
      setOriginalSlides(populatedSlides);

      // Global thumbnail = Wikipedia concept image or fallback
      const topicGifUrl = wikiConceptImage || fallbackUrl;
      setTopicGif(topicGifUrl);

      // Narration uses the original teacher-written content only.

      // Set default language from video metadata
      const videoLang = data.video.language || 'en';
      if (videoLang !== 'en') {
        setCurrentLang(videoLang);
        // Auto-translate if not English
        setTimeout(() => translateSlides(videoLang), 500);
      }
      if (!isStudent) {
        try { const { data: wd } = await api.get(`/activity/video/${id}`); setWatchers(wd.activities || []); } catch { }
      }
      // Load student's saved note for this video
      if (isStudent) {
        try { const { data: nd } = await api.get(`/progress/note/${id}`); setNoteContent(nd.content || ''); } catch { }
      }
    } catch { setError('Video not found'); }
    finally { setLoading(false); }
  };


  // ─── Intelligent Voice Selection for Hindi / Telugu ───────────────────
  const getBestVoice = useCallback((langCode) => {
    const voices = availableVoices.length > 0 ? availableVoices : window.speechSynthesis.getVoices();
    if (!voices || voices.length === 0) return null;

    const langMap = { en: 'en-US', hi: 'hi-IN', te: 'te-IN' };
    const targetLocale = langMap[langCode] || 'en-US';
    const targetLangPrefix = langCode; // 'hi', 'te', 'en'

    // Score voices by quality — higher is better
    const scoreVoice = (voice) => {
      let score = 0;
      const name = voice.name.toLowerCase();
      const lang = voice.lang;

      // Exact locale match (e.g., hi-IN) — strong preference
      if (lang === targetLocale) score += 100;
      // Partial match (e.g., voice lang starts with 'hi')
      else if (lang.startsWith(targetLangPrefix)) score += 80;
      // No match at all
      else return -1;

      // Prefer Google voices (highest quality for Indian languages)
      if (name.includes('google')) score += 50;
      // Then Microsoft voices (good quality on Windows/Edge)
      else if (name.includes('microsoft') || name.includes('zira') || name.includes('ravi') || name.includes('heera')) score += 40;
      // Then any "natural" or "neural" voices
      else if (name.includes('natural') || name.includes('neural') || name.includes('online')) score += 35;
      // Then any named female/male voices (usually better than generic)
      else if (name.includes('female') || name.includes('male')) score += 20;
      // Default voices
      else score += 10;

      // Slight preference for non-local (network) voices as they tend to be higher quality
      if (!voice.localService) score += 5;

      return score;
    };

    // Score and sort all voices
    const scoredVoices = voices
      .map(v => ({ voice: v, score: scoreVoice(v) }))
      .filter(v => v.score >= 0)
      .sort((a, b) => b.score - a.score);

    if (scoredVoices.length > 0) {
      const best = scoredVoices[0];
      console.log(`🎙️ Selected voice for [${langCode}]: "${best.voice.name}" (${best.voice.lang}) — score: ${best.score}`);
      return best.voice;
    }

    // Absolute fallback: try to find ANY voice with the right language prefix
    const fallback = voices.find(v => v.lang.startsWith(targetLangPrefix));
    if (fallback) {
      console.log(`🎙️ Fallback voice for [${langCode}]: "${fallback.name}" (${fallback.lang})`);
      return fallback;
    }

    console.warn(`⚠️ No voice found for [${langCode}]`);
    return null;
  }, [availableVoices]);

  // ─── Web Speech API Fallback (with smart voice selection) ─────────────
  const speakWithWebSpeech = useCallback((text, langCode, onEnd) => {
    if (!('speechSynthesis' in window)) {
      onEnd?.();
      return;
    }

    window.speechSynthesis.cancel();

    const utterance = new SpeechSynthesisUtterance(text);
    const langMap = { en: 'en-US', hi: 'hi-IN', te: 'te-IN' };
    utterance.lang = langMap[langCode] || 'en-US';

    // Telugu is highly agglutinative and sounds mumbled at default speeds in most TTS engines. 
    // Slowing down slightly improves clarity.
    utterance.rate = langCode === 'te' ? speechRate * 0.85 : speechRate;

    utterance.pitch = 1.0;
    utterance.volume = 1.0;

    // Use our intelligent voice selector
    const bestVoice = getBestVoice(langCode);
    if (bestVoice) {
      utterance.voice = bestVoice;
    }

    // Handle the Chrome bug where long utterances get cut off
    // by chunking text and chaining utterances
    const MAX_CHUNK = 250;
    if (text.length > MAX_CHUNK) {
      // Split into sentence-based chunks
      const sentences = text.split(/(?<=[.!?।])\s+/);
      const chunks = [];
      let current = '';

      for (const sentence of sentences) {
        if ((current + ' ' + sentence).length > MAX_CHUNK && current.length > 0) {
          chunks.push(current.trim());
          current = sentence;
        } else {
          current = current ? current + ' ' + sentence : sentence;
        }
      }
      if (current.trim()) chunks.push(current.trim());

      let chunkIndex = 0;

      const speakNextChunk = () => {
        if (chunkIndex >= chunks.length) {
          onEnd?.();
          return;
        }

        const chunkUtterance = new SpeechSynthesisUtterance(chunks[chunkIndex]);
        chunkUtterance.lang = langMap[langCode] || 'en-US';
        chunkUtterance.rate = langCode === 'te' ? speechRate * 0.85 : speechRate;
        chunkUtterance.pitch = 1.0;
        chunkUtterance.volume = 1.0;
        if (bestVoice) chunkUtterance.voice = bestVoice;

        chunkUtterance.onend = () => {
          chunkIndex++;
          speakNextChunk();
        };
        chunkUtterance.onerror = (e) => {
          console.error('Speech chunk error:', e);
          chunkIndex++;
          speakNextChunk();
        };

        window.speechSynthesis.speak(chunkUtterance);
      };

      speakNextChunk();
      return;
    }

    utterance.onend = () => onEnd?.();
    utterance.onerror = () => onEnd?.();

    window.speechSynthesis.speak(utterance);
  }, [speechRate, getBestVoice]);

  // ─── TTS via Backend Proxy with Web Speech Fallback ──────────────────
  const playSlideAudio = useCallback(async (slideIndex, slidesArray) => {
    const theSlides = slidesArray || slides;
    if (!theSlides[slideIndex]) return;

    // Stop any current audio & speech
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();

    setAudioLoading(true);

    const advanceToNext = () => {
      // Small delay to prevent race conditions with speech synthesis cancel
      setTimeout(() => {
        const nextIdx = currentSlideRef.current + 1;
        if (nextIdx < theSlides.length) {
          setCurrentSlide(nextIdx);
          setAnimKey(prev => prev + 1);
          playSlideAudio(nextIdx, theSlides);
        } else {
          setPlaying(false);
          stopTimer();
          setProgress(100);
          // Always log completion with ref-based elapsed (avoids stale closure)
          if (isStudent) { logActivity(elapsedRef.current, true); setLogged(true); }
        }
      }, 100);
    };

    const narrationText = theSlides[slideIndex].narration;
    if (!narrationText || narrationText.trim().length === 0) {
      console.log(`Slide ${slideIndex} has no narration, advancing...`);
      setAudioLoading(false);
      advanceToNext();
      return;
    }

    // Try backend TTS first, then fall back to Web Speech API
    let usedBackendTTS = false;

    try {
      const token = localStorage.getItem('token');
      const response = await fetch('/api/videos/tts', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          text: narrationText,
          lang: currentLang
        })
      });

      if (response.ok) {
        const blob = await response.blob();
        console.log(`TTS response: ${blob.size} bytes, type: ${blob.type}`);

        if (blob.size > 100) {
          // Detect TTS source from response header
          const source = response.headers.get('X-TTS-Source') || 'google';
          setTtsSource(source);
          console.log(`🔊 Audio source: ${source} for [${currentLang}]`);

          const audioUrl = URL.createObjectURL(blob);
          const audio = new Audio(audioUrl);
          audio.playbackRate = speechRate;
          audioRef.current = audio;

          audio.onended = () => {
            URL.revokeObjectURL(audioUrl);
            advanceToNext();
          };

          audio.onerror = (e) => {
            console.log('Audio playback error:', e, '— falling back to Web Speech API');
            URL.revokeObjectURL(audioUrl);
            audioRef.current = null;
            setTtsSource('webspeech');
            setAudioLoading(false);
            speakWithWebSpeech(narrationText, currentLang, advanceToNext);
          };

          setAudioLoading(false);

          try {
            await audio.play();
            usedBackendTTS = true;
          } catch (playErr) {
            console.log('audio.play() failed (autoplay policy?):', playErr.message);
            URL.revokeObjectURL(audioUrl);
            audioRef.current = null;
            // Fall through to Web Speech API
          }
        }
      }
    } catch (err) {
      console.error('Backend TTS request failed:', err.message);
    }

    // Fallback: Web Speech API
    if (!usedBackendTTS) {
      console.log(`Using Web Speech API for [${currentLang}] slide ${slideIndex}`);
      setAudioLoading(false);
      setTtsSource('webspeech');
      speakWithWebSpeech(narrationText, currentLang, advanceToNext);
    }
  }, [slides, currentLang, speechRate, isStudent, logged, elapsed, speakWithWebSpeech]);

  // ─── Timer ─────────────────────────────────────────────────────────────
  const startTimer = useCallback(() => {
    startTimeRef.current = Date.now() - (pausedAtRef.current * 1000);
    timerRef.current = setInterval(() => {
      const sec = Math.floor((Date.now() - startTimeRef.current) / 1000);
      elapsedRef.current = sec; // keep ref in sync for stale-closure-safe access
      setElapsed(sec);
      if (video) setProgress(Math.min(100, Math.round((sec / video.duration) * 100)));
    }, 500);
  }, [video]);

  const stopTimer = useCallback(() => {
    clearInterval(timerRef.current);
    pausedAtRef.current = elapsedRef.current;
  }, []);

  // ─── Translation ───────────────────────────────────────────────────────
  const translateSlides = useCallback(async (langCode) => {
    if (langCode === 'en') {
      setSlides(originalSlides);
      setCurrentLang('en');
      setAnimKey(prev => prev + 1);
      return;
    }
    if (translatedContent[langCode]) {
      setSlides(translatedContent[langCode]);
      setCurrentLang(langCode);
      setAnimKey(prev => prev + 1);
      return;
    }

    setTranslating(true);
    try {
      // Run all translations concurrently for massive efficiency gain
      const translated = await Promise.all(originalSlides.map(async (slide) => {
        try {
          const transSlide = { ...slide };
          const narrationRes = await api.post('/videos/translate', { text: slide.narration, targetLang: langCode });
          transSlide.narration = narrationRes.data.translatedText;
          transSlide.text = slide.type === 'content' ? narrationRes.data.translatedText : slide.text;

          if (slide.type === 'title' || slide.type === 'summary') {
            const headingRes = await api.post('/videos/translate', { text: slide.heading, targetLang: langCode });
            transSlide.heading = headingRes.data.translatedText;
            if (slide.subtext) {
              const subtextClean = slide.subtext.replace('📌 ', '');
              const subRes = await api.post('/videos/translate', { text: subtextClean, targetLang: langCode });
              transSlide.subtext = slide.type === 'title' ? `📌 ${subRes.data.translatedText}` : subRes.data.translatedText;
            }
          }
          return transSlide;
        } catch (err) {
          console.error('Translation failed for slide:', err);
          return slide; // Fall back to original on failure
        }
      }));

      setTranslatedContent(prev => ({ ...prev, [langCode]: translated }));
      setSlides(translated);
      setCurrentLang(langCode);
      setAnimKey(prev => prev + 1);
    } catch (e) {
      console.error('Batch translation error:', e);
    } finally {
      setTranslating(false);
    }
  }, [originalSlides, translatedContent]);

  const handleLanguageChange = useCallback((langCode) => {
    if (playing) {
      if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
      if ('speechSynthesis' in window) window.speechSynthesis.cancel();
      clearInterval(timerRef.current);
      setPlaying(false);
      pausedAtRef.current = elapsed;
    }
    translateSlides(langCode);
  }, [playing, elapsed, translateSlides]);

  // ─── Controls ──────────────────────────────────────────────────────────
  const handlePlay = useCallback(() => {
    if (!video || slides.length === 0) return;
    if (progress >= 100) {
      setCurrentSlide(0);
      setElapsed(0);
      setProgress(0);
      pausedAtRef.current = 0;
      setAnimKey(prev => prev + 1);
    }
    setPlaying(true);
    // If it's a direct upload, rely on native video player, do not trigger TTS
    if (video.videoUrl === 'speech-synthesis') {
      startTimer();
      playSlideAudio(currentSlide, slides);
    }
  }, [video, slides, progress, currentSlide, startTimer, playSlideAudio]);

  const handlePause = useCallback(() => {
    setPlaying(false);
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    stopTimer();
    // Always log on pause (backend upserts, so safe to call multiple times)
    // Use elapsedRef to avoid stale closure — gets the real current seconds watched
    if (isStudent && elapsedRef.current > 5) logActivity(elapsedRef.current, false);
  }, [stopTimer, isStudent]);

  const handleRestart = useCallback(() => {
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    if ('speechSynthesis' in window) window.speechSynthesis.cancel();
    clearInterval(timerRef.current);
    setPlaying(false);
    setCurrentSlide(0);
    setElapsed(0);
    setProgress(0);
    pausedAtRef.current = 0;
    setAnimKey(prev => prev + 1);
  }, []);

  const goToSlide = useCallback((idx) => {
    if (idx < 0 || idx >= slides.length) return;
    if (audioRef.current) { audioRef.current.pause(); audioRef.current = null; }
    
    setCurrentSlide(idx);
    const newElapsed = Math.floor((idx / slides.length) * (video?.duration || 1));
    setElapsed(newElapsed);
    setProgress(Math.min(100, Math.round((newElapsed / (video?.duration || 1)) * 100)));
    
    if (playing) {
      startTimeRef.current = Date.now() - (newElapsed * 1000);
    } else {
      pausedAtRef.current = newElapsed;
    }
    
    setAnimKey(prev => prev + 1);
    if (playing) playSlideAudio(idx, slides);
  }, [slides, playing, playSlideAudio, video]);

  const logActivity = async (dur, completed) => {
    try { await api.post('/activity/watch', { videoId: id, watchDuration: dur, completed }); } catch { }
  };

  const sendChatMessage = async (text) => {
    const msg = text || chatInput.trim();
    if (!msg) return;
    setChatInput('');
    setChatMessages(p => [...p, { role: 'user', text: msg }]);
    setChatLoading(true);
    try {
      let fullTranscript = slides.map(s => s.narration).join('\n').trim();
      if (!fullTranscript || fullTranscript.length < 10) {
        fullTranscript = video.description || video.concept || video.title || 'General topic context for this video.';
      }

      const { data } = await api.post('/chatbot/message', { 
        message: msg, 
        context: { subject: video.subject, concept: video.concept, videoContent: fullTranscript } 
      });
      setChatMessages(p => [...p, { role: 'bot', text: data.response.message, suggestions: data.response.suggestions }]);
    } catch {
      setChatMessages(p => [...p, { role: 'bot', text: "Sorry, I couldn't process that. Please try again.", suggestions: [] }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Build the richest possible context for AI generation.
  // Filters out useless DB placeholders and falls back to metadata.
  const getVideoContext = () => {
    const PLACEHOLDERS = ['Direct Video Upload', 'Converted from PowerPoint presentation', 'General knowledge'];
    const slideNarration = slides.map(s => s.narration).join(' ').trim();
    const rawContent = video?.content || '';
    const isPlaceholder = PLACEHOLDERS.some(p => rawContent.startsWith(p));
    const content = (!isPlaceholder && rawContent.length > 30) ? rawContent : '';
    return [
      slideNarration,
      content,
      video?.description,
      `${video?.concept} is a topic in ${video?.subject}.`,
      `Title: ${video?.title}.`,
      video?.tags?.length ? `Topics: ${video.tags.join(', ')}.` : ''
    ].filter(Boolean).join(' ').trim()
      || `${video?.title} - ${video?.concept} (${video?.subject})`;
  };

  const handleGenerateQuiz = async () => {
    setQuizLoading(true);
    try {
      let fullTranscript = getVideoContext();

      const { data } = await slowApi.post('/chatbot/generate-quiz', {
        subject: video.subject,
        concept: video.concept,
        content: fullTranscript
      });
      setQuizData(data.quiz);
      setQuizAnswers({});
      setQuizScore(null);
    } catch (e) {
      console.error(e);
      alert('Failed to generate quiz. Please try again.');
    } finally {
      setQuizLoading(false);
    }
  };

  const handleGenerateFlashcards = async () => {
    setFlashcardLoading(true);
    setShowFlashcards(true);
    try {
      const fullTranscript = getVideoContext();

      const { data } = await slowApi.post('/chatbot/flashcards', {
        subject: video.subject,
        concept: video.concept,
        content: fullTranscript
      });
      setFlashcards(data.flashcards);
    } catch (e) {
      console.error(e);
      alert('Failed to generate flashcards.');
    } finally {
      setFlashcardLoading(false);
    }
  };

  const startListening = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert("Your browser doesn't support Voice Input. Please use Chrome.");
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.lang = currentLang || 'en-US';
    recognition.interimResults = false;
    recognition.maxAlternatives = 1;

    recognition.onstart = () => setIsListening(true);
    recognition.onresult = (event) => {
      const transcript = event.results[0][0].transcript;
      setChatInput(transcript);
      sendChatMessage(transcript);
    };
    recognition.onerror = () => setIsListening(false);
    recognition.onend = () => setIsListening(false);
    recognition.start();
  };

  const handleQuizSubmit = async () => {
    let score = 0;
    quizData.forEach((q, i) => {
      if (quizAnswers[i] === q.answer) score++;
    });
    setQuizScore(score);
    // Save quiz score to backend (student only)
    if (isStudent && video?._id) {
      try {
        await api.post('/progress/quiz-score', { videoId: video._id, score, total: quizData.length });
      } catch (e) { console.warn('Quiz score save failed:', e); }
    }
  };

  const saveNote = async () => {
    if (!isStudent || !video?._id) return;
    setNoteSaving(true);
    try {
      await api.put(`/progress/note/${video._id}`, { content: noteContent });
      setNoteLastSaved(new Date());
    } catch (e) { console.warn('Note save failed:', e); }
    setNoteSaving(false);
  };

  const fmtTime = (s) => `${Math.floor(s / 60).toString().padStart(2, '0')}:${(s % 60).toString().padStart(2, '0')}`;

  // ─── Render ────────────────────────────────────────────────────────────
  if (loading) return (
    <div className="page-container"><Navbar />
      <div className="loading-state" style={{ marginTop: 80 }}><div className="spinner" style={{ width: 48, height: 48, borderWidth: 3 }} /><p>Loading video...</p></div>
    </div>
  );

  if (error || !video) return (
    <div className="page-container"><Navbar />
      <div className="error-state"><div className="empty-icon">❌</div><h3>{error || 'Video not found'}</h3>
        <button className="btn btn-primary" onClick={() => navigate(-1)}>← Go Back</button>
      </div>
    </div>
  );

  const color = SUBJECT_COLORS[video.subject] || '#6c63ff';
  const slide = slides[currentSlide];
  const langCfg = LANGUAGES.find(l => l.code === currentLang);

  return (
    <div className="page-container">
      <Navbar />
      <div className="main-content">
        <button className="back-btn" onClick={() => { if (audioRef.current) audioRef.current.pause(); navigate(-1); }}>← Back</button>

        <div className="video-player-layout">
          <div className="player-col">

            {/* Language Bar */}
            {video?.videoUrl === 'speech-synthesis' && (
              <div className="lang-bar">
              <div className="lang-bar-label">🌐 Language</div>
              <div className="lang-buttons">
                {LANGUAGES.map(lang => (
                  <button key={lang.code}
                    className={`lang-btn ${currentLang === lang.code ? 'active' : ''}`}
                    onClick={() => handleLanguageChange(lang.code)}
                    disabled={translating}
                    style={currentLang === lang.code ? { borderColor: color, background: `${color}15`, color } : {}}
                  >
                    <span className="lang-flag">{lang.flag}</span>
                    <span className="lang-name">{lang.label}</span>
                  </button>
                ))}
              </div>
              {translating && (
                <div className="lang-translating">
                  <div className="spinner" style={{ width: 16, height: 16, borderWidth: 2 }} />
                  <span>Translating to {langCfg?.label}...</span>
                </div>
              )}
            </div>
            )}

              {/* Video Screen with Background Image / Animated GIF */}
              <div className="video-screen-v2">
                {video?.videoUrl && video.videoUrl !== 'speech-synthesis' ? (
                  <div className="external-video-wrapper" style={{ width: '100%', height: '100%' }}>
                    {video.videoUrl === 'processing' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16, color: '#94a3b8', background: '#0f172a', borderRadius: 16 }}>
                        <div className="spinner" style={{ width: 56, height: 56, borderWidth: 4, borderColor: 'rgba(108,99,255,0.2)', borderTopColor: '#6c63ff' }} />
                        <h3 style={{ color: '#e2e8f0', margin: 0 }}>🎬 Video is being generated…</h3>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>Your PowerPoint is being converted to an MP4. This usually takes 2–5 minutes.<br/>Refresh this page once it's ready.</p>
                        <button className="btn btn-secondary" onClick={() => window.location.reload()} style={{ marginTop: 8 }}>🔄 Refresh</button>
                      </div>
                    ) : video.videoUrl === 'error' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: 16, color: '#94a3b8', background: '#0f172a', borderRadius: 16 }}>
                        <span style={{ fontSize: '3rem' }}>❌</span>
                        <h3 style={{ color: '#e2e8f0', margin: 0 }}>Conversion Failed</h3>
                        <p style={{ margin: 0, fontSize: '0.9rem' }}>The PPT-to-video conversion encountered an error.<br/>Please try uploading the file again.</p>
                      </div>
                    ) : video.videoUrl.includes('youtube') || video.videoUrl.includes('youtu.be') ? (
                      <iframe 
                        src={getEmbedUrl(video.videoUrl)} 
                        frameBorder="0" 
                        allow="autoplay; encrypted-media" 
                        allowFullScreen 
                        style={{ width: '100%', height: '100%', borderRadius: '16px' }} 
                        onLoad={() => {
                          if (!logged && isStudent) {
                            logActivity(video.duration || 60, true);
                            setLogged(true);
                          }
                        }}
                      />
                    ) : (
                      <video 
                        src={video.videoUrl} 
                        controls 
                        autoPlay 
                        style={{ width: '100%', height: '100%', borderRadius: '16px', objectFit: 'contain', backgroundColor: '#000' }}
                        onEnded={() => {
                          if (!logged && isStudent) {
                            logActivity(video.duration || 60, true);
                            setLogged(true);
                          }
                        }}
                      />
                    )}
                  </div>
                ) : (
                  <>
                    {/* Layer 1: Permanent dark gradient — always visible, never blank */}
                    <div style={{
                      position: 'absolute', inset: 0, zIndex: 0,
                      background: 'linear-gradient(135deg, #1e293b 0%, #0f172a 50%, #1a1a2e 100%)'
                    }} />

                    {/* Layer 2: AI-generated image — fades in once Pollinations serves it */}
                    <div 
                      key={`bg-${currentSlide}-${animKey}`}
                      className={playing ? 'vs-bg-kenburns playing' : 'vs-bg-kenburns'}
                      style={{
                        backgroundImage: slides[currentSlide]?.bgImage
                          ? `url(${slides[currentSlide].bgImage})`
                          : topicGif
                          ? `url(${topicGif})`
                          : 'none'
                      }} 
                    />
                    
                    {/* Soft gradient just at the bottom for subtitle readability */}
                    <div style={{ position: 'absolute', bottom: 0, left: 0, right: 0, height: '40%', background: 'linear-gradient(to top, rgba(0,0,0,0.9) 0%, rgba(0,0,0,0.5) 60%, transparent 100%)' }} />

                    {/* Slide Content - Cinematic Animated Style */}
                    <div className="vs-slide-area" style={{ justifyContent: 'center', paddingBottom: '90px', alignItems: 'flex-end', display: 'flex', height: '100%', width: '100%' }}>
                      {slide?.type === 'title' && (
                        <div className="vs-title-slide anim-zoom-in" key={`${currentSlide}-${animKey}`} style={{ textAlign: 'center', marginBottom: 'auto', marginTop: 'auto', textShadow: '0 4px 12px rgba(0,0,0,0.9)' }}>
                          <h1 className="vs-heading" style={{ fontSize: '4.5rem', color: '#fff', textTransform: 'uppercase', letterSpacing: '4px', fontWeight: 900 }}>{slide.heading}</h1>
                          <p className="vs-subtext" style={{ fontSize: '2.2rem', color: color, marginTop: '16px', fontWeight: 600 }}>{slide.subtext}</p>
                        </div>
                      )}

                      {slide?.type === 'content' && (
                        <div className="vs-cinematic-caption anim-fade-up" key={`${currentSlide}-${animKey}`} style={{ width: '100%', maxWidth: '900px', textAlign: 'center', background: 'rgba(0,0,0,0.5)', padding: '24px 40px', borderBottom: `4px solid ${color}`, borderRadius: '16px', backdropFilter: 'blur(8px)' }}>
                          <p className="vs-caption-text" style={{ fontSize: '2.1rem', color: '#f8fafc', lineHeight: 1.5, fontWeight: 500, margin: 0, textShadow: '0 2px 4px rgba(0,0,0,0.9)' }}>
                            {slide.narration || slide.text}
                          </p>
                        </div>
                      )}

                      {slide?.type === 'summary' && (
                        <div className="vs-summary-slide anim-fade-up" key={`${currentSlide}-${animKey}`} style={{ textAlign: 'center', marginBottom: 'auto', marginTop: 'auto', textShadow: '0 4px 12px rgba(0,0,0,0.9)' }}>
                          <h2 className="vs-heading" style={{ fontSize: '3.5rem', color: '#fff', fontWeight: 900 }}>{slide.heading}</h2>
                          <div className="vs-complete-badge" style={{ background: color, color: '#fff', padding: '16px 40px', borderRadius: '30px', fontSize: '1.6rem', fontWeight: 'bold', border: 'none', marginTop: '24px', display: 'inline-block', boxShadow: `0 0 24px ${color}90` }}>Finished</div>
                        </div>
                      )}
                    </div>


                    {/* Progress */}
                    <div className="vs-progress-overlay">
                      <div className="vp-time">{fmtTime(Math.min(elapsed, video.duration))} / {fmtTime(video.duration)}</div>
                      <div className="vp-bar-track" style={{ cursor: 'pointer', height: '12px' }} onClick={(e) => {
                        const rect = e.currentTarget.getBoundingClientRect();
                        const pct = (e.clientX - rect.left) / rect.width;
                        const newElapsed = Math.floor(video.duration * pct);
                        
                        const targetSlideIndex = Math.min(slides.length - 1, Math.max(0, Math.floor(pct * slides.length)));
                        if (targetSlideIndex !== currentSlide) {
                          // Jump to entirely new section - goToSlide handles timer ref adjustments automatically
                          goToSlide(targetSlideIndex);
                        } else {
                          // Scrubbing within the exact same section
                          setElapsed(newElapsed);
                          setProgress(Math.round(pct * 100));
                          if (playing) {
                            startTimeRef.current = Date.now() - (newElapsed * 1000);
                          } else {
                            pausedAtRef.current = newElapsed;
                          }
                          
                          if (audioRef.current && audioRef.current.duration) {
                            const slideStartPct = targetSlideIndex / slides.length;
                            const slideWidthPct = 1 / slides.length;
                            const pctWithinSlide = Math.max(0, Math.min(1, (pct - slideStartPct) / slideWidthPct));
                            audioRef.current.currentTime = pctWithinSlide * audioRef.current.duration;
                          }
                        }
                      }}>
                        <div className="vp-bar-fill" style={{ width: `${progress}%`, background: color }} />
                      </div>
                    </div>

                    {/* Play overlay */}
                    {!playing && progress < 100 && !translating && (
                      <button className="vs-play-overlay" onClick={handlePlay} style={{ color }}>
                        <div className="vs-play-circle" style={{ borderColor: color, background: `${color}20` }}>▶</div>
                        <span>{elapsed > 0 ? 'Resume' : 'Play Animated Lesson'}</span>
                        <span className="vs-play-lang">{langCfg?.flag} {langCfg?.label} Audio</span>
                      </button>
                    )}

                    {/* Translating overlay */}
                    {translating && (
                      <div className="vs-translating-overlay">
                        <div className="spinner" style={{ width: 40, height: 40, borderWidth: 3, borderColor: `${color}30`, borderTopColor: color }} /><span>Translating content...</span>
                      </div>
                    )}

                    {/* Narration indicator */}
                    {playing && (
                      <div className="vs-narrating" style={{ borderColor: `${color}50` }}>
                        <div className="vs-wave">
                          <span style={{ background: color }} /><span style={{ background: color }} />
                          <span style={{ background: color }} /><span style={{ background: color }} />
                          <span style={{ background: color }} />
                        </div>
                        <span className="vs-narr-label">
                          {audioLoading ? '⏳ Loading audio...' : `${langCfg?.flag} Speaking...`}
                        </span>
                      </div>
                    )}
                  </>
                )}
              </div>

            {/* Controls */}
            {video?.videoUrl === 'speech-synthesis' && (
              <>
                <div className="player-controls">
              <button className="ctrl-btn" onClick={handleRestart} title="Restart">⏮</button>
              <button className="ctrl-btn" onClick={() => {
                if (audioRef.current && audioRef.current.currentTime > 5) {
                  audioRef.current.currentTime -= 5;
                  const newElapsed = Math.max(0, elapsed - 5);
                  setElapsed(newElapsed);
                  setProgress(Math.round((newElapsed / video.duration) * 100));
                  if (playing) startTimeRef.current = Date.now() - (newElapsed * 1000);
                  else pausedAtRef.current = newElapsed;
                } else if (currentSlide > 0) {
                  goToSlide(currentSlide - 1);
                }
              }}>⏪ 5s</button>
              <button className={`ctrl-btn play-btn ${playing ? 'playing' : ''}`}
                onClick={playing ? handlePause : handlePlay}
                style={{ background: color }}
                disabled={translating}>
                {playing ? '⏸' : '▶'}
              </button>
              <button className="ctrl-btn" onClick={() => {
                if (audioRef.current && audioRef.current.duration && audioRef.current.currentTime + 5 < audioRef.current.duration) {
                  audioRef.current.currentTime += 5;
                  const newElapsed = Math.min(video.duration, elapsed + 5);
                  setElapsed(newElapsed);
                  setProgress(Math.round((newElapsed / video.duration) * 100));
                  if (playing) startTimeRef.current = Date.now() - (newElapsed * 1000);
                  else pausedAtRef.current = newElapsed;
                } else if (currentSlide < slides.length - 1) {
                  goToSlide(currentSlide + 1);
                }
              }}>5s ⏩</button>
              <div className="ctrl-spacer" />
              <div className="ctrl-info">
                <span className="ctrl-slide-num">Segment {currentSlide + 1}/{slides.length}</span>
                <span className="vp-pct" style={{ color }}>{progress}%</span>
              </div>
              {progress >= 100 && <span className="completed-label">✅ Completed!</span>}
            </div>

            {/* Speed & Language Info */}
            <div className="player-settings card">
              <div className="settings-row">
                <div className="setting-item">
                  <label>🗣️ Speed</label>
                  <div className="speed-buttons">
                    {[0.7, 1.0, 1.2, 1.5, 2.0, 2.25, 2.50, 2.75, 3.0, 4.0].map(rate => (
                      <button key={rate}
                        className={`speed-btn ${Math.abs(speechRate - rate) < 0.05 ? 'active' : ''}`}
                        onClick={() => setSpeechRate(rate)}
                        style={Math.abs(speechRate - rate) < 0.05 ? { background: color, color: '#fff' } : {}}>
                        {rate}x
                      </button>
                    ))}
                  </div>
                </div>
                <div className="setting-item">
                  <label>🔊 Audio</label>
                  <span className="current-lang-display">{langCfg?.flag} {langCfg?.label} ({ttsSource === 'webspeech' ? 'Web Speech API' : ttsSource === 'cache' ? 'Google TTS (cached)' : 'Google TTS'})</span>
                </div>
              </div>
            </div>
            </>
          )}

            {/* AI Short Notes Panel — Premium Dark Theme */}
            <div style={{ marginTop: '16px', borderRadius: '16px', overflow: 'hidden', border: `1px solid ${color}25`, background: 'linear-gradient(145deg, #0f172a 0%, #1a1f35 100%)', boxShadow: `0 4px 24px rgba(0,0,0,0.3), inset 0 1px 0 rgba(255,255,255,0.05)` }}>
              {/* Header */}
              <button
                onClick={() => {
                  setShowNotes(p => !p);
                  if (!aiNotes && !notesLoading) {
                    setNotesLoading(true);
                    const fullText = getVideoContext();
                    slowApi.post('/chatbot/short-notes', { subject: video?.subject, concept: video?.concept, content: fullText })
                      .then(({ data }) => setAiNotes(data.notes))
                      .catch(() => setAiNotes(null))
                      .finally(() => setNotesLoading(false));
                  }
                }}
                style={{ width: '100%', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '16px 20px', background: 'transparent', border: 'none', cursor: 'pointer', borderBottom: showNotes ? `1px solid ${color}20` : 'none' }}
              >
                <span style={{ fontWeight: 700, fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '10px', color: '#f1f5f9' }}>
                  <span style={{ width: '30px', height: '30px', borderRadius: '8px', background: `linear-gradient(135deg, ${color}, ${color}99)`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem', boxShadow: `0 2px 8px ${color}40` }}>📝</span>
                  Short Notes
                  {aiNotes && <span style={{ fontSize: '0.7rem', background: `${color}20`, color, border: `1px solid ${color}40`, borderRadius: '20px', padding: '2px 8px', fontWeight: 500 }}>AI Generated</span>}
                  {!aiNotes && !notesLoading && !showNotes && <span style={{ fontSize: '0.7rem', color: '#475569', fontWeight: 400 }}>↓ Click to generate</span>}
                </span>
                <span style={{ color: color, fontSize: '0.8rem', fontWeight: 700, background: `${color}15`, border: `1px solid ${color}30`, borderRadius: '6px', padding: '3px 8px' }}>{showNotes ? '▲' : '▼'}</span>
              </button>

              {showNotes && (
                <div style={{ padding: '20px' }}>
                  {/* Loading */}
                  {notesLoading && (
                    <div style={{ textAlign: 'center', padding: '28px 0', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '12px' }}>
                      <div style={{ width: '40px', height: '40px', borderRadius: '50%', border: `3px solid ${color}20`, borderTopColor: color, animation: 'spin 0.8s linear infinite' }} />
                      <p style={{ margin: 0, fontSize: '0.85rem', color: '#64748b' }}>AI is crafting your study notes…</p>
                    </div>
                  )}

                  {/* Notes Content */}
                  {!notesLoading && aiNotes && (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}>

                      {/* Summary pill */}
                      <div style={{ background: `linear-gradient(135deg, ${color}18, ${color}08)`, border: `1px solid ${color}30`, borderLeft: `4px solid ${color}`, borderRadius: '0 12px 12px 0', padding: '14px 16px' }}>
                        <p style={{ margin: 0, fontSize: '0.88rem', color: '#cbd5e1', lineHeight: 1.7, fontStyle: 'italic' }}>"{aiNotes.summary}"</p>
                      </div>

                      {/* Key Points */}
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                          <span style={{ fontSize: '0.75rem', fontWeight: 800, color, textTransform: 'uppercase', letterSpacing: '1px' }}>⭐ Key Points</span>
                          <div style={{ flex: 1, height: '1px', background: `linear-gradient(to right, ${color}40, transparent)` }} />
                        </div>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                          {(aiNotes.keyPoints || []).map((pt, i) => (
                            <div key={i} style={{ display: 'flex', gap: '12px', alignItems: 'flex-start', padding: '10px 12px', background: 'rgba(255,255,255,0.03)', borderRadius: '8px', border: '1px solid rgba(255,255,255,0.06)' }}>
                              <span style={{ minWidth: '22px', height: '22px', borderRadius: '50%', background: `${color}20`, border: `1px solid ${color}40`, color, fontWeight: 800, fontSize: '0.75rem', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: '1px' }}>{i + 1}</span>
                              <span style={{ fontSize: '0.87rem', color: '#e2e8f0', lineHeight: 1.6 }}>{pt}</span>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Definitions */}
                      {aiNotes.definitions?.length > 0 && (
                        <div>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                            <span style={{ fontSize: '0.75rem', fontWeight: 800, color: '#818cf8', textTransform: 'uppercase', letterSpacing: '1px' }}>📖 Definitions</span>
                            <div style={{ flex: 1, height: '1px', background: 'linear-gradient(to right, rgba(129,140,248,0.4), transparent)' }} />
                          </div>
                          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                            {aiNotes.definitions.map((d, i) => (
                              <div key={i} style={{ padding: '10px 14px', background: 'rgba(129,140,248,0.06)', borderRadius: '10px', border: '1px solid rgba(129,140,248,0.15)' }}>
                                <span style={{ color: '#a5b4fc', fontWeight: 700, fontSize: '0.85rem' }}>{d.term} </span>
                                <span style={{ fontSize: '0.84rem', color: '#94a3b8', lineHeight: 1.6 }}>— {d.meaning}</span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}

                      {/* Remember This */}
                      {aiNotes.rememberThis && (
                        <div style={{ background: 'linear-gradient(135deg, rgba(251,191,36,0.08) 0%, rgba(245,158,11,0.04) 100%)', border: '1px solid rgba(251,191,36,0.25)', borderRadius: '12px', padding: '14px 16px', display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                          <span style={{ fontSize: '1.3rem', lineHeight: 1 }}>💡</span>
                          <div>
                            <span style={{ fontSize: '0.7rem', fontWeight: 800, color: '#fbbf24', textTransform: 'uppercase', letterSpacing: '1px', display: 'block', marginBottom: '4px' }}>Remember This</span>
                            <p style={{ margin: 0, fontSize: '0.87rem', color: '#fde68a', fontWeight: 500, lineHeight: 1.6 }}>{aiNotes.rememberThis}</p>
                          </div>
                        </div>
                      )}

                      <button onClick={() => { setAiNotes(null); setNotesLoading(true); const fullText = getVideoContext(); slowApi.post('/chatbot/short-notes', { subject: video?.subject, concept: video?.concept, content: fullText }).then(({ data }) => setAiNotes(data.notes)).catch(() => {}).finally(() => setNotesLoading(false)); }}
                        style={{ alignSelf: 'flex-end', background: 'transparent', border: `1px solid ${color}30`, color: '#64748b', padding: '5px 14px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.75rem', transition: 'all 0.2s' }}
                        onMouseEnter={e => { e.target.style.borderColor = color; e.target.style.color = color; }}
                        onMouseLeave={e => { e.target.style.borderColor = `${color}30`; e.target.style.color = '#64748b'; }}
                      >🔄 Regenerate</button>
                    </div>
                  )}

                  {/* Empty state */}
                  {!notesLoading && !aiNotes && (
                    <div style={{ textAlign: 'center', padding: '20px 0' }}>
                      <div style={{ fontSize: '2rem', marginBottom: '8px' }}>📚</div>
                      <p style={{ fontSize: '0.85rem', color: '#475569', marginBottom: '14px' }}>Get AI-generated study notes for this video.</p>
                      <button onClick={() => { setNotesLoading(true); const fullText = getVideoContext(); slowApi.post('/chatbot/short-notes', { subject: video?.subject, concept: video?.concept, content: fullText }).then(({ data }) => setAiNotes(data.notes)).catch(() => {}).finally(() => setNotesLoading(false)); }}
                        style={{ background: `linear-gradient(135deg, ${color}, ${color}cc)`, color: '#fff', border: 'none', padding: '10px 22px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '0.9rem', boxShadow: `0 4px 14px ${color}40` }}>
                        Generate Notes ✨
                      </button>
                    </div>
                  )}

                  {/* Personal Notes (Students) */}
                  {isStudent && (
                    <div style={{ marginTop: '20px', paddingTop: '18px', borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                      <label style={{ fontSize: '0.75rem', color: '#64748b', fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.8px', marginBottom: '8px', display: 'block' }}>✏️ My Personal Notes</label>
                      <textarea
                        value={noteContent}
                        onChange={e => setNoteContent(e.target.value)}
                        placeholder="Type your own notes here…"
                        rows={3}
                        style={{ width: '100%', background: 'rgba(255,255,255,0.04)', color: '#e2e8f0', border: '1px solid rgba(255,255,255,0.1)', borderRadius: '10px', padding: '12px', fontSize: '0.85rem', resize: 'vertical', boxSizing: 'border-box', outline: 'none', fontFamily: 'inherit', lineHeight: 1.6, transition: 'border-color 0.2s' }}
                        onFocus={e => e.target.style.borderColor = color}
                        onBlur={e => e.target.style.borderColor = 'rgba(255,255,255,0.1)'}
                      />
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '8px' }}>
                        {noteLastSaved && <span style={{ fontSize: '0.72rem', color: '#475569' }}>✅ Saved {noteLastSaved.toLocaleTimeString()}</span>}
                        <button onClick={saveNote} disabled={noteSaving}
                          style={{ marginLeft: 'auto', background: noteSaving ? '#334155' : `linear-gradient(135deg, ${color}, ${color}cc)`, color: '#fff', border: 'none', padding: '7px 16px', borderRadius: '8px', cursor: noteSaving ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '0.8rem', boxShadow: noteSaving ? 'none' : `0 2px 8px ${color}30` }}>
                          {noteSaving ? 'Saving…' : 'Save 💾'}
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Video Info */}
            <div className="video-info-card card">
              <div className="vi-header">
                <span className="vi-subject-badge" style={{ color, background: `${color}18`, borderColor: `${color}30` }}>
                  {SUBJECT_ICONS[video.subject]} {video.subject}
                </span>
                <span className="vi-duration">⏱️ {fmtTime(video.duration)}</span>
                <span className="vi-duration">🎞️ {slides.length} scenes</span>
                <span className="vi-duration">🌐 {langCfg?.label}</span>
                {video.tags?.map(t => <span key={t} className="vi-tag">#{t}</span>)}
              </div>
              <h1 className="vi-title">{video.title}</h1>
              <p className="vi-description">{video.description || 'No description.'}</p>
              <div className="vi-teacher">
                <div className="teacher-avatar">{video.uploadedBy?.name?.charAt(0)}</div>
                <div><div className="teacher-name">{video.uploadedBy?.name}</div><div className="teacher-sub">{video.uploadedBy?.subject}</div></div>
                <div className="vi-date">Uploaded {new Date(video.createdAt).toLocaleDateString()}</div>
              </div>
            </div>

            {/* Transcript */}
            {video?.videoUrl === 'speech-synthesis' && (
              <div className="content-transcript card">
              <button className="transcript-toggle" onClick={() => setShowTranscript(!showTranscript)}>
                <h3>📄 Transcript ({langCfg?.label})</h3>
                <span>{showTranscript ? '▲' : '▼'}</span>
              </button>
              {showTranscript && <div className="transcript-body anim-fade-up"><p>{slides.map(s => s.narration).join('\n\n')}</p></div>}
              </div>
            )}
          </div>

          {/* Side Column */}
          <div className="player-side">
            {!isStudent && watchers.length > 0 && (
              <div className="card watchers-card"><h3>👥 Watched By ({watchers.length})</h3>
                <div className="watchers-list">
                  {watchers.map((w, i) => (
                    <div key={i} className="watcher-item"><div className="student-avatar sm">{w.student?.name?.charAt(0)}</div>
                      <div><div className="watcher-name">{w.student?.name}</div><div className="watcher-time">{new Date(w.watchedAt).toLocaleDateString()}</div></div>
                      <span className={`status-badge ${w.completed ? 'completed' : 'partial'}`}>{w.completed ? '✅' : '⏳'}</span></div>
                  ))}
                </div>
              </div>
            )}
            {isStudent && video?.videoUrl === 'speech-synthesis' && (
              <div className="card study-tips"><h3>💡 Tips</h3>
                <ul>
                  <li>Switch language using the bar above the video</li>
                  <li>Audio plays in your selected language</li>
                  <li>Use the slide navigator to jump to topics</li>
                  <li>Adjust speed for comfortable listening</li>
                </ul>
              </div>
            )}
            
            {/* AI Auto-Generated Quizzes (Visible to all for preview/learning) */}
            {/* HMR Force Refresh Trigger 2 */}
            {((isStudent) || user?.role === 'teacher') && (
              <div className="card quiz-card">
                <h3>📝 Knowledge Check</h3>
                {!quizData && !quizLoading && (
                  <div style={{ textAlign: 'center', padding: '16px 0' }}>
                    <p style={{ fontSize: '14px', color: '#64748b', marginBottom: '12px' }}>Test your understanding with an AI-generated quiz based on this video.</p>
                    <button onClick={handleGenerateQuiz} style={{ background: color, color: '#fff', border: 'none', padding: '8px 16px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Generate Quiz 🧠
                    </button>
                  </div>
                )}
                {quizLoading && (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div className="spinner" style={{ borderColor: `${color}30`, borderTopColor: color, display: 'inline-block' }} />
                    <p style={{ marginTop: '10px', fontSize: '14px', color: '#64748b' }}>AI is analyzing the video to create questions...</p>
                  </div>
                )}
                {quizData && (
                  <div className="quiz-questions" style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginTop: '12px' }}>
                    {quizData.map((q, i) => (
                      <div key={i} className="quiz-question" style={{ background: '#f8fafc', padding: '12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                        <p style={{ margin: '0 0 8px 0', fontWeight: 'bold', fontSize: '14px', color: '#1e293b' }}>{i + 1}. {q.question}</p>
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                          {q.options.map((opt, j) => (
                            <label key={j} style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', cursor: 'pointer', padding: '6px', borderRadius: '4px', background: quizAnswers[i] === opt ? `${color}15` : 'transparent', border: quizAnswers[i] === opt ? `1px solid ${color}` : '1px solid transparent' }}>
                              <input type="radio" name={`question-${i}`} value={opt} checked={quizAnswers[i] === opt} onChange={() => setQuizAnswers(p => ({ ...p, [i]: opt }))} disabled={quizScore !== null} />
                              {opt}
                            </label>
                          ))}
                        </div>
                        {quizScore !== null && (
                          <div style={{ marginTop: '8px', padding: '6px', fontSize: '12px', borderRadius: '4px', background: quizAnswers[i] === q.answer ? '#dcfce7' : '#fee2e2', color: quizAnswers[i] === q.answer ? '#166534' : '#991b1b' }}>
                            {quizAnswers[i] === q.answer ? '✅ Correct!' : `❌ Incorrect. The correct answer is: ${q.answer}`}
                          </div>
                        )}
                      </div>
                    ))}
                    {quizScore === null ? (
                      <button onClick={handleQuizSubmit} disabled={Object.keys(quizAnswers).length < quizData.length} style={{ background: Object.keys(quizAnswers).length < quizData.length ? '#cbd5e1' : color, color: '#fff', border: 'none', padding: '10px', borderRadius: '8px', cursor: Object.keys(quizAnswers).length < quizData.length ? 'not-allowed' : 'pointer', fontWeight: 'bold', marginTop: '8px' }}>
                        Submit Answers
                      </button>
                    ) : (
                      <div style={{ textAlign: 'center', padding: '12px', borderRadius: '8px', background: `${color}15`, border: `1px solid ${color}30` }}>
                        <h4 style={{ margin: '0 0 4px 0', color: color }}>Your Score: {quizScore} / {quizData.length}</h4>
                        <button onClick={handleGenerateQuiz} style={{ background: 'transparent', border: 'none', color: color, textDecoration: 'underline', cursor: 'pointer', fontSize: '13px' }}>Try another quiz</button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            
            {/* Flashcards Toggle Section */}
            {((isStudent) || user?.role === 'teacher') && (
              <div className="card flashcard-card" style={{ marginTop: '16px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <h3 style={{ margin: 0 }}>📇 Study Flashcards</h3>
                  {!showFlashcards && (
                    <button onClick={handleGenerateFlashcards} style={{ background: '#f8fafc', color: color, border: `1px solid ${color}`, padding: '6px 12px', borderRadius: '8px', cursor: 'pointer', fontWeight: 'bold' }}>
                      Generate Notes
                    </button>
                  )}
                </div>
                
                {showFlashcards && flashcardLoading && (
                  <div style={{ textAlign: 'center', padding: '20px 0' }}>
                    <div className="spinner" style={{ borderColor: `${color}30`, borderTopColor: color, display: 'inline-block' }} />
                    <p style={{ marginTop: '10px', fontSize: '14px', color: '#64748b' }}>AI is summarizing key concepts into flashcards...</p>
                  </div>
                )}

                {showFlashcards && flashcards && (
                  <div className="flashcards-container" style={{ marginTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {flashcards.map((fc, i) => (
                      <div key={i} className="flashcard" onClick={(e) => {
                        e.currentTarget.classList.toggle('flipped');
                      }} style={{ perspective: '1000px', height: '120px', cursor: 'pointer' }}>
                        <div className="flashcard-inner" style={{ position: 'relative', width: '100%', height: '100%', transition: 'transform 0.6s', transformStyle: 'preserve-3d' }}>
                          <div className="flashcard-front" style={{ position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', background: '#fff', border: `2px solid ${color}40`, borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', textAlign: 'center', fontWeight: 'bold', color: '#1e293b', boxShadow: '0 4px 6px rgba(0,0,0,0.05)' }}>
                            {fc.term}
                          </div>
                          <div className="flashcard-back" style={{ position: 'absolute', width: '100%', height: '100%', backfaceVisibility: 'hidden', background: color, color: '#fff', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '16px', textAlign: 'center', transform: 'rotateY(180deg)', boxShadow: '0 4px 6px rgba(0,0,0,0.1)', fontSize: '14px' }}>
                            {fc.definition}
                          </div>
                        </div>
                      </div>
                    ))}
                    <p style={{ fontSize: '12px', color: '#64748b', textAlign: 'center', marginTop: '8px' }}>Click on a card to flip it!</p>
                  </div>
                )}
              </div>
            )}
            

          </div>
        </div>
      </div>
    </div>
  );
}
