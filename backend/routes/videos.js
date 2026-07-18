const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const { v4: uuidv4 } = require('uuid');
const { spawn } = require('child_process');
const Video = require('../models/Video');
const { protect, teacherOnly } = require('../middleware/auth');

const router = express.Router();

// Setup multer for file uploads
const uploadDir = path.join(__dirname, '../uploads');
if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname);
    cb(null, `${uuidv4()}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    const allowed = /\.(jpeg|jpg|png|gif|pdf|mp4|webm|pptx)$/;
    if (allowed.test(ext)) cb(null, true);
    else cb(new Error('Only images, PDFs, videos, and PPTX files are allowed'));
  }
});

// Dedicated multer for PPTX only
const pptUpload = multer({
  storage,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB for large decks
  fileFilter: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    if (ext === '.pptx') cb(null, true);
    else cb(new Error('Only .pptx files are allowed for this endpoint'));
  }
});

// Generate video metadata — actual playback uses Web Speech API on frontend
const simulateVideoGeneration = (content, title) => {
  const wordCount = content.split(/\s+/).length;
  // Target 5-8 minutes: ~130 words per minute narration speed
  // Minimum 300s (5 min), maximum 480s (8 min)
  const estimatedDuration = Math.min(480, Math.max(300, Math.round(wordCount / 130 * 60)));
  return {
    videoUrl: 'speech-synthesis',  // signals frontend to use Web Speech API
    duration: estimatedDuration,
    isProcessed: true
  };
};

// ─── Routes ───────────────────────────────────────────────────────────────────

// ─── PPT to Video (must be before /:id) ──────────────────────────────────────
// POST /api/videos/ppt - upload a .pptx and convert it to a video
router.post('/ppt', protect, teacherOnly, pptUpload.single('pptFile'), async (req, res) => {
  try {
    const { title, subject, concept, description, tags, language } = req.body;

    if (!title || !subject || !concept) {
      return res.status(400).json({ success: false, message: 'Title, subject, and concept are required' });
    }
    
    // Enforce that teacher can only upload to their own subject
    if (req.user.subject && subject !== req.user.subject) {
      return res.status(403).json({ success: false, message: `Unauthorized: You can only upload content for your assigned subject (${req.user.subject}).` });
    }
    if (!req.file) {
      return res.status(400).json({ success: false, message: 'A .pptx file is required' });
    }

    const pptPath = req.file.path;
    const outputFilename = `${uuidv4()}.mp4`;
    const outputPath = path.join(uploadDir, outputFilename);

    // Resolve the python interpreter inside the project venv (fallback to system python)
    const projectRoot = path.join(__dirname, '../../');
    const venvPython = path.join(projectRoot, 'venv', 'Scripts', 'python.exe');
    const pythonExe = fs.existsSync(venvPython) ? venvPython : 'python';
    const scriptPath = path.join(__dirname, '../scripts/convert_ppt_to_video.py');

    console.log(`🎬 Starting PPT→Video conversion: ${req.file.originalname}`);

    // Create a placeholder DB record so the teacher can see progress
    const video = await require('../models/Video').create({
      title,
      description: description || '',
      subject,
      concept,
      content: `This is an educational video about ${concept} in ${subject}. Title: ${title}. ${description ? 'Description: ' + description : ''} ${tags ? 'Topics covered: ' + tags : ''}`.trim(),
      language: language || 'en',
      videoUrl: 'processing',
      duration: 0,
      isProcessed: false,
      uploadedBy: req.user.id,
      tags: tags ? tags.split(',').map(t => t.trim()) : [],
      targetClasses: req.body.targetClasses ? JSON.parse(req.body.targetClasses) : []
    });

    // Return immediately so UI isn't blocked
    res.status(202).json({
      success: true,
      message: '✅ PPT uploaded! Video is being generated in the background. Check your dashboard in a few minutes.',
      videoId: video._id
    });

    const pptLanguage = language || 'en';

    // Run Python converter in background
    // PYTHONIOENCODING + PYTHONUTF8 prevent cp1252 crashes on Windows when printing unicode
    const py = spawn(pythonExe, [scriptPath, pptPath, outputPath, pptLanguage], {
      cwd: projectRoot,
      env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' }
    });

    py.stdout.on('data', d => process.stdout.write(`[PPT] ${d}`));
    py.stderr.on('data', d => process.stderr.write(`[PPT ERR] ${d}`));

    py.on('close', async (code) => {
      if (code === 0 && fs.existsSync(outputPath)) {
        const stat = fs.statSync(outputPath);
        const durationSec = Math.round(stat.size / 150000) || 300; // rough estimate
        await require('../models/Video').findByIdAndUpdate(video._id, {
          videoUrl: `/uploads/${outputFilename}`,
          duration: durationSec,
          isProcessed: true
        });
        console.log(`✅ PPT→Video done: /uploads/${outputFilename}`);
      } else {
        await require('../models/Video').findByIdAndUpdate(video._id, {
          videoUrl: 'error',
          isProcessed: false
        });
        console.error(`❌ PPT conversion failed (exit code ${code})`);
      }
      // Clean up source PPTX
      try { fs.unlinkSync(pptPath); } catch (_) {}
    });

  } catch (err) {
    console.error('PPT upload error:', err);
    res.status(500).json({ success: false, message: err.message });
  }
});

// ─── Translation (must be before /:id) ────────────────────────────────────────
// Simple in-memory cache for translations
const translationCache = new Map();

// POST /api/videos/translate - translate text to target language
router.post('/translate', protect, async (req, res) => {
  try {
    const { text, targetLang } = req.body;

    if (!text || !targetLang) {
      return res.status(400).json({ success: false, message: 'text and targetLang are required' });
    }

    const langMap = { 'en': 'en', 'hi': 'hi', 'te': 'te' };
    const target = langMap[targetLang];
    if (!target) {
      return res.status(400).json({ success: false, message: 'Unsupported language. Use: en, hi, te' });
    }

    if (target === 'en') {
      return res.json({ success: true, translatedText: text, language: 'en' });
    }

    // Check cache
    const cacheKey = `${target}:${text.slice(0, 100)}`;
    if (translationCache.has(cacheKey)) {
      return res.json({ success: true, translatedText: translationCache.get(cacheKey), language: target, cached: true });
    }

    // Split text into chunks of ~450 chars (MyMemory limit is 500)
    const chunks = [];
    const sentences = text.split(/(?<=[.!?।])\s+/);
    let current = '';

    for (const sentence of sentences) {
      if ((current + ' ' + sentence).length > 450 && current.length > 0) {
        chunks.push(current.trim());
        current = sentence;
      } else {
        current = current ? current + ' ' + sentence : sentence;
      }
    }
    if (current.trim()) chunks.push(current.trim());

    // Translate each chunk using robust Google Translate internal API to prevent rate limits from skipping chunks
    const translatedChunks = [];
    for (const chunk of chunks) {
      if (!chunk.trim()) continue;
      
      const url = `https://translate.googleapis.com/translate_a/single?client=gtx&sl=en&tl=${target}&dt=t&q=${encodeURIComponent(chunk)}`;
      try {
        const response = await fetch(url);
        if (response.ok) {
          const data = await response.json();
          // The response is an array of arrays where data[0] contains all the sentence translations
          if (data && data[0]) {
            const translatedStr = data[0].map(item => item[0]).join('');
            translatedChunks.push(translatedStr);
          } else {
            translatedChunks.push(chunk);
          }
        } else {
          translatedChunks.push(chunk);
        }
      } catch (err) {
        console.warn('Chunk translation failed, falling back to original:', err.message);
        translatedChunks.push(chunk);
      }
    }

    const translatedText = translatedChunks.join(' ');
    translationCache.set(cacheKey, translatedText);

    res.json({ success: true, translatedText, language: target });
  } catch (err) {
    console.error('Translation error:', err.message);
    res.status(500).json({ success: false, message: 'Translation failed', error: err.message });
  }
});

// ─── TTS Proxy (must be before /:id) ──────────────────────────────────────────
// Uses google-tts-api for reliable Telugu and Hindi audio
const googleTTS = require('google-tts-api');

// In-memory TTS audio cache to avoid redundant API calls
const ttsCache = new Map();

router.post('/tts', protect, async (req, res) => {
  try {
    const { text, lang } = req.body;

    if (!text || !lang) {
      return res.status(400).json({ success: false, message: 'text and lang required' });
    }

    // Proper language codes for best quality
    const langMap = { en: 'en', hi: 'hi', te: 'te' };
    const ttsLang = langMap[lang] || 'en';

    // Check cache first
    const cacheKey = `tts:${ttsLang}:${text.slice(0, 100)}`;
    if (ttsCache.has(cacheKey)) {
      const cachedBuffer = ttsCache.get(cacheKey);
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': cachedBuffer.length,
        'Cache-Control': 'public, max-age=86400',
        'X-TTS-Source': 'cache'
      });
      return res.send(cachedBuffer);
    }

    // ─── Edge-TTS Strategy (Most Reliable & High Quality) ─────────────────
    try {
      const { spawn } = require('child_process');
      const os = require('os');
      const tempId = uuidv4();
      const tempAudioPath = path.join(os.tmpdir(), `tts_${tempId}.mp3`);
      
      const projectRoot = path.join(__dirname, '../../');
      const venvEdgeTts = path.join(projectRoot, 'venv', 'Scripts', 'edge-tts.exe');
      const edgeTtsCmd = fs.existsSync(venvEdgeTts) ? venvEdgeTts : 'edge-tts';
      
      const edgeVoices = {
        'en': 'en-US-AriaNeural',
        'hi': 'hi-IN-SwaraNeural',
        'te': 'te-IN-ShrutiNeural'
      };
      const voice = edgeVoices[ttsLang] || 'en-US-AriaNeural';

      await new Promise((resolve, reject) => {
        const edge = spawn(edgeTtsCmd, [
          '--text', text,
          '--voice', voice,
          '--write-media', tempAudioPath
        ], { env: { ...process.env, PYTHONIOENCODING: 'utf-8', PYTHONUTF8: '1' } });
        
        edge.on('close', code => {
          if (code === 0 && fs.existsSync(tempAudioPath)) resolve();
          else reject(new Error(`edge-tts failed with code ${code}`));
        });
        edge.on('error', reject);
      });

      const audioBuffer = fs.readFileSync(tempAudioPath);
      ttsCache.set(cacheKey, audioBuffer);
      setTimeout(() => ttsCache.delete(cacheKey), 3600000);
      
      try { fs.unlinkSync(tempAudioPath); } catch (_) {}

      console.log(`✅ TTS success via edge-tts [${ttsLang}]`);
      res.set({
        'Content-Type': 'audio/mpeg',
        'Content-Length': audioBuffer.length,
        'Cache-Control': 'public, max-age=86400',
        'X-TTS-Source': 'edge-tts'
      });
      return res.send(audioBuffer);
      
    } catch (e) {
      console.error('edge-tts strategy failed:', e.message);
    }



    // ─── Strategy 3: Signal frontend to use Web Speech API ─────────────────
    console.log(`⚠️ All backend TTS strategies failed for [${ttsLang}], signaling frontend fallback`);
    return res.status(503).json({ success: false, message: 'TTS_UNAVAILABLE', useFallback: true });

  } catch (err) {
    console.error('TTS error:', err.message);
    res.status(503).json({ success: false, message: 'TTS_UNAVAILABLE', useFallback: true });
  }
});

// GET /api/videos  - get all videos (students & teachers)
router.get('/', protect, async (req, res) => {
  try {
    const filter = {};
    const { subject } = req.query;
    if (subject) filter.subject = subject;

    // Teachers see only their own videos (including drafts)
    if (req.user.role === 'teacher') {
      filter.uploadedBy = req.user.id;
    } else {
      // Students see only published videos
      filter.isPublished = true;
      // Class-based access: if video has targetClasses set, student must match
      const studentGrade = req.user.grade || '';
      if (studentGrade) {
        filter.$or = [
          { targetClasses: { $size: 0 } },          // video open to all
          { targetClasses: { $exists: false } },     // legacy videos
          { targetClasses: studentGrade }            // student's class is listed
        ];
      }
    }

    const videos = await Video.find(filter)
      .populate('uploadedBy', 'name subject email')
      .sort({ createdAt: -1 });

    res.json({ success: true, videos });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/videos/by-subject - get videos grouped by subject (students)
router.get('/by-subject', protect, async (req, res) => {
  try {
    const subjects = ['Mathematics', 'Physical Science', 'Biological Science', 'Social Studies'];
    const result = {};
    const studentGrade = req.user.grade || '';

    for (const subject of subjects) {
      const classFilter = studentGrade
        ? { subject, isPublished: true, $or: [
            { targetClasses: { $size: 0 } },
            { targetClasses: { $exists: false } },
            { targetClasses: studentGrade }
          ]}
        : { subject, isPublished: true };

      result[subject] = await Video.find(classFilter)
        .populate('uploadedBy', 'name subject')
        .sort({ createdAt: -1 });
    }

    res.json({ success: true, data: result });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/videos/:id - get single video
router.get('/:id', protect, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id).populate('uploadedBy', 'name subject email');
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });
    res.json({ success: true, video });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/videos - upload new content (teacher only)
router.post('/', protect, teacherOnly, upload.array('files', 10), async (req, res) => {
  try {
    const { title, description, subject, concept, content, tags, language, videoUrl: reqVideoUrl, targetClasses: rawTargetClasses } = req.body;
    const targetClasses = rawTargetClasses ? JSON.parse(rawTargetClasses) : [];
    
    if (!title || !subject || !concept) {
      return res.status(400).json({ success: false, message: 'Title, subject, and concept are required' });
    }

    if (req.user.subject && subject !== req.user.subject) {
      return res.status(403).json({ success: false, message: `Unauthorized: You can only upload content for your assigned subject (${req.user.subject}).` });
    }

    const hasFiles = req.files && req.files.length > 0;
    if (!content && !reqVideoUrl && !hasFiles) {
      return res.status(400).json({ success: false, message: 'Educational content or direct video uploads are required' });
    }

    // 🚀 Instant AI Quiz Generation (Processing synchronously before creating doc)
    let quizData = [];
    if (content) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

        const prompt = `Generate 3 multiple-choice questions based on the text.
Return ONLY a valid JSON array of objects with "question", "options" (array of 4 strings), and "answer" (exactly matching one of the options).
NO markdown formatting.
Subject: ${subject}
Concept: ${concept}
Text:
${content}`;

        const result = await model.generateContent(prompt);
        const gptText = result.response.text().trim();
        quizData = JSON.parse(gptText.replace(/```json/g, '').replace(/```/g, '').trim());
      } catch (e) {
        console.warn('Silent failure on Instant AI Quiz Generation during upload', e.message);
      }
    }

    // 🚀 Multi-Lingual Auto Dubbing Pre-Processing (Background task)
    if (content) {
      setTimeout(() => {
        ['hi', 'te'].forEach(targetLang => {
           fetch(`http://localhost:${process.env.PORT || 5000}/api/videos/translate`, {
             method: 'POST', headers: { 'Content-Type': 'application/json', 'Authorization': req.headers.authorization },
             body: JSON.stringify({ text: content, targetLang })
           }).catch(err => console.error(`Background dubbing error for ${targetLang}:`, err.message));
        });
      }, 1000);
    }

    const createdVideos = [];

    // If uploading actual files, map over each file to create separate video records
    if (hasFiles) {
      for (let i = 0; i < req.files.length; i++) {
        const file = req.files[i];
        const isVideoFile = file.mimetype.startsWith('video/');
        const finalUrl = isVideoFile ? `/uploads/${file.filename}` : 'speech-synthesis';
        const finalTitle = req.files.length > 1 ? `${title} (Part ${i + 1})` : title;

        const video = await Video.create({
          title: finalTitle,
          description: description || '',
          subject, concept,
          content: content || `This is an educational video about ${concept} in ${subject}. Title: ${finalTitle}. ${description ? 'Description: ' + description : ''} ${tags ? 'Topics covered: ' + tags : ''}`.trim(),
          language: language || 'en',
          videoUrl: reqVideoUrl || finalUrl,
          duration: 300,
          isProcessed: true,
          quizData,
          uploadedBy: req.user.id,
          tags: tags ? tags.split(',').map(t => t.trim()) : [],
          thumbnailUrl: !isVideoFile ? `/uploads/${file.filename}` : '',
          targetClasses
        });
        createdVideos.push(video);
      }
    } else {
      // Logic for URL or AI Generation (No Files)
      let duration = 0;
      let finalVideoUrl = 'speech-synthesis';

      if (reqVideoUrl && reqVideoUrl.trim() !== '') {
        finalVideoUrl = reqVideoUrl;
        duration = 300;
      } else {
        const videoData = simulateVideoGeneration(content || '', title);
        finalVideoUrl = videoData.videoUrl;
        duration = videoData.duration;
      }

      const video = await Video.create({
        title,
        description: description || '',
        subject, concept,
        content: content || 'Direct Video Upload',
        language: language || 'en',
        videoUrl: finalVideoUrl,
        duration,
        isProcessed: true,
        quizData,
        uploadedBy: req.user.id,
        tags: tags ? tags.split(',').map(t => t.trim()) : [],
        thumbnailUrl: '',
        targetClasses
      });
      createdVideos.push(video);
    }

    // Populate uploadedBy for the first video to return cleanly
    if (createdVideos.length > 0) {
      await createdVideos[0].populate('uploadedBy', 'name subject email');
    }

    res.status(201).json({ success: true, message: 'Content bulk uploaded successfully!', count: createdVideos.length, video: createdVideos[0] });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// PUT /api/videos/:id - update video (teacher only, own videos)
router.put('/:id', protect, teacherOnly, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    if (video.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to edit this video' });
    }

    const { title, description, concept, content, tags, isPublished } = req.body;
    if (title) video.title = title;
    if (description !== undefined) video.description = description;
    if (concept) video.concept = concept;
    if (isPublished !== undefined) video.isPublished = isPublished;
    if (content) {
      video.content = content;
      const videoData = simulateVideoGeneration(content, video.title);
      video.duration = videoData.duration;
    }
    if (tags) video.tags = tags.split(',').map(t => t.trim());

    await video.save();
    await video.populate('uploadedBy', 'name subject email');

    res.json({ success: true, message: 'Video updated successfully', video });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// DELETE /api/videos/:id - delete video (teacher only, own videos)
router.delete('/:id', protect, teacherOnly, async (req, res) => {
  try {
    const video = await Video.findById(req.params.id);
    if (!video) return res.status(404).json({ success: false, message: 'Video not found' });

    if (video.uploadedBy.toString() !== req.user.id) {
      return res.status(403).json({ success: false, message: 'Not authorized to delete this video' });
    }

    await video.deleteOne();
    res.json({ success: true, message: 'Video deleted successfully' });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});
module.exports = router;
