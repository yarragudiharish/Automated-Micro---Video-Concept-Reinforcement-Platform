const express = require('express');
const router = express.Router();
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');
const crypto = require('crypto');
const multer = require('multer');
const storage = multer.diskStorage({
  destination: 'uploads/',
  filename: (req, file, cb) => {
    cb(null, `${crypto.randomBytes(8).toString('hex')}${path.extname(file.originalname)}`);
  }
});
const upload = multer({ storage });
const officeParser = require('officeparser');

// ─── API: Extract Text from PPT/PDF/Word ─────────────────────────────────────
router.post('/extract-text', upload.single('file'), async (req, res) => {
  try {
    if (!req.file) return res.status(400).json({ success: false, message: 'No file uploaded' });
    // Parse the uploaded file to extract text
    const text = await officeParser.parseOffice(req.file.path);
    
    // Clean up temporary file
    if (fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    
    res.json({ success: true, text });
  } catch (error) {
    console.error('Text extraction error:', error);
    if (req.file && fs.existsSync(req.file.path)) fs.unlinkSync(req.file.path);
    res.status(500).json({ success: false, message: 'Failed to extract text from the uploaded file' });
  }
});

// ─── API: Generate Script from Topic/Lesson Plan ─────────────────────────────
router.post('/generate-script', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic) return res.status(400).json({ success: false, message: 'Topic is required' });

    const systemPrompt = `You are NotebookLM, an AI grounded strictly in user-provided sources. Your task is to analyze the provided source material and generate a structured presentation script with 15 to 20 slides based ONLY on the source. To ensure the final video is detailed, the "narration" for each slide must be a clear-cut, in-depth voiceover explanation of the slide's content and explicitly explain any diagrams, charts, or visual elements present on the slide (at least 60-80 words per slide) synthesizing the source text. Return ONLY a valid JSON array of objects. Each object must have "slide" (integer starting at 1), "title" (string), "content" (the FULL detailed text/paragraph to be displayed on the slide, do NOT summarize into short bullet points, provide the complete detailed explanation), "narration" (a detailed, clear-cut voiceover explanation string including diagram explanations), and "image_prompt" (a highly descriptive visual prompt for an AI image generator representing the slide graphically). NO markdown formatting, NO backticks, ONLY raw JSON.`;
    const userPrompt = `Source Material:\n"""\n${topic}\n"""\n\nPlease deeply analyze the source material above and generate the presentation JSON grounded entirely in these notes. Ensure the "content" field contains the full detailed text, and the "narration" provides a clear, detailed voiceover explaining both the text and any visual diagrams.`;

    let gptText = '';

    // Primary: Google Gemini API (NotebookLM Engine)
    if (process.env.GEMINI_API_KEY) {
      try {
        const { GoogleGenerativeAI } = require('@google/generative-ai');
        const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
        // Using gemini-3.1-pro-preview to serve as the NotebookLM backend engine
        const model = genAI.getGenerativeModel({ model: "gemini-3.1-pro-preview" });
        
        const result = await model.generateContent(`${systemPrompt}\n\n${userPrompt}`);
        gptText = result.response.text();
      } catch (geminiErr) {
        console.error('Gemini NotebookLM API failed, falling back...', geminiErr);
      }
    }

    // Fallback: text.pollinations.ai
    if (!gptText) {
      const payload = {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      };

      const aiRes = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload)
      });

      if (!aiRes.ok) throw new Error(`Fallback AI API failed with status: ${aiRes.status}`);
      gptText = ((await aiRes.text()) || '').trim();
    }

    let scriptData = [];
    try {
      scriptData = JSON.parse(gptText.replace(/```json/g, '').replace(/```/g, '').trim());
    } catch (e) {
      console.error('Script parsing error:', gptText);
      throw new Error('Failed to parse AI response as JSON');
    }

    res.json({ success: true, script: scriptData });
  } catch (error) {
    console.error('Error generating script:', error);
    res.status(500).json({ success: false, message: 'Error generating script' });
  }
});

// ─── API: Generate PPT from JSON Script ────────────────────────────────────────
router.post('/generate-ppt', async (req, res) => {
  try {
    const { script } = req.body;
    if (!script || !Array.isArray(script)) {
      return res.status(400).json({ success: false, message: 'Valid script array is required' });
    }

    const tmpId = crypto.randomBytes(8).toString('hex');
    const inputJsonPath = path.join(__dirname, '..', 'uploads', `script_${tmpId}.tmp`);
    const outputPptxName = `presentation_${tmpId}.pptx`;
    const outputPptxPath = path.join(__dirname, '..', 'uploads', outputPptxName);

    // Save script JSON to file so python can read it
    fs.writeFileSync(inputJsonPath, JSON.stringify(script, null, 2));

    // Determine the python executable based on OS and workspace setup
    // Using the venv python if available:
    const venvPythonPath = path.join(__dirname, '..', '..', 'venv', 'Scripts', 'python');
    const pyScriptPath = path.join(__dirname, '..', 'scripts', 'make_ppt.py');

    const pyExe = fs.existsSync(venvPythonPath + '.exe') ? venvPythonPath : 'python';

    const pyProcess = spawn(pyExe, [pyScriptPath, inputJsonPath, outputPptxPath]);

    let pyOutput = '';
    let pyError = '';

    pyProcess.stdout.on('data', (data) => {
      pyOutput += data.toString();
    });

    pyProcess.stderr.on('data', (data) => {
      pyError += data.toString();
    });

    pyProcess.on('close', (code) => {
      // Clean up the input JSON
      if (fs.existsSync(inputJsonPath)) fs.unlinkSync(inputJsonPath);

      if (code !== 0) {
        console.error('Python PPT generation failed:', pyError);
        return res.status(500).json({ success: false, message: 'Failed to generate PPT presentation' });
      }

      res.json({ success: true, fileUrl: `/uploads/${outputPptxName}` });
    });
  } catch (error) {
    console.error('Error triggering PPT generation:', error);
    res.status(500).json({ success: false, message: 'Error generating presentation' });
  }
});

// ─── API: Generate Video from JSON Script ────────────────────────────────────────
router.post('/generate-video', async (req, res) => {
  try {
    const { script } = req.body;
    if (!script || !Array.isArray(script)) {
      return res.status(400).json({ success: false, message: 'Valid script array is required' });
    }

    const tmpId = crypto.randomBytes(8).toString('hex');
    const inputJsonPath = path.join(__dirname, '..', 'uploads', `script_${tmpId}.tmp`);
    const outputVideoName = `lesson_video_${tmpId}.mp4`;
    const outputVideoPath = path.join(__dirname, '..', 'uploads', outputVideoName);

    fs.writeFileSync(inputJsonPath, JSON.stringify(script, null, 2));

    const venvPythonPath = path.join(__dirname, '..', '..', 'venv', 'Scripts', 'python');
    const pyScriptPath = path.join(__dirname, '..', 'scripts', 'make_video.py');
    const pyExe = fs.existsSync(venvPythonPath + '.exe') ? venvPythonPath : 'python';

    const pyProcess = spawn(pyExe, [pyScriptPath, inputJsonPath, outputVideoPath]);

    let pyOutput = '';
    let pyError = '';

    pyProcess.stdout.on('data', (data) => {
      pyOutput += data.toString();
    });

    pyProcess.stderr.on('data', (data) => {
      pyError += data.toString();
    });

    pyProcess.on('close', (code) => {
      if (fs.existsSync(inputJsonPath)) fs.unlinkSync(inputJsonPath);

      if (code !== 0) {
        console.error('Python Video generation failed:', pyError);
        return res.status(500).json({ success: false, message: 'Failed to generate Video' });
      }

      res.json({ success: true, fileUrl: `/uploads/${outputVideoName}` });
    });
  } catch (error) {
    console.error('Error triggering Video generation:', error);
    res.status(500).json({ success: false, message: 'Error generating video presentation' });
  }
});
// ─── API: Generate Gamma Presentation (Async) ──────────────────────────────────
router.post('/generate-gamma-presentation', async (req, res) => {
  try {
    const { topic, textMode = 'generate', exportAs = 'pptx' } = req.body;
    
    if (!topic) {
      return res.status(400).json({ success: false, message: 'Topic/Input Text is required' });
    }

    const apiKey = process.env.GAMMA_API_KEY;
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'GAMMA_API_KEY is not configured in the server' });
    }

    const payload = {
      inputText: topic,
      textMode: textMode,
      exportAs: exportAs
    };

    const response = await fetch('https://public-api.gamma.app/v1.0/generations', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'X-API-KEY': apiKey
      },
      body: JSON.stringify(payload)
    });

    if (!response.ok) {
      const errorText = await response.text();
      console.error('Gamma API Error:', errorText);
      return res.status(response.status).json({ success: false, message: 'Gamma API generation failed', error: errorText });
    }

    const data = await response.json();
    res.json({ success: true, generationId: data.generationId || data.id, message: 'Generation started' });
  } catch (error) {
    console.error('Error starting Gamma presentation:', error);
    res.status(500).json({ success: false, message: 'Failed to trigger Gamma generation' });
  }
});

// ─── API: Check Gamma Generation Status ────────────────────────────────────────
router.get('/gamma-status/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const apiKey = process.env.GAMMA_API_KEY;
    
    if (!apiKey) {
      return res.status(500).json({ success: false, message: 'GAMMA_API_KEY is not configured' });
    }

    const response = await fetch(`https://public-api.gamma.app/v1.0/generations/${id}`, {
      method: 'GET',
      headers: {
        'X-API-KEY': apiKey
      }
    });

    if (!response.ok) {
      const errorText = await response.text();
      return res.status(response.status).json({ success: false, message: 'Failed to fetch Gamma status', error: errorText });
    }

    const data = await response.json();
    res.json({ success: true, data });
  } catch (error) {
    console.error('Error checking Gamma status:', error);
    res.status(500).json({ success: false, message: 'Failed to check generation status' });
  }
});

module.exports = router;
