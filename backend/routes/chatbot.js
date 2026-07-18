const express = require('express');
const { protect } = require('../middleware/auth');
const { GoogleGenerativeAI } = require('@google/generative-ai');

const router = express.Router();

// Helper: get Gemini model
const getGeminiModel = () => {
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  return genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
};

// Helper: strip all markdown special characters for plain text display
const stripMarkdown = (text) => {
  return text
    .replace(/#{1,6}\s*/g, '')           // Remove headings (#, ##, ###, etc.)
    .replace(/\*\*(.+?)\*\*/g, '$1')     // Remove bold (**text**)
    .replace(/\*(.+?)\*/g, '$1')         // Remove italic (*text*)
    .replace(/`{1,3}[^`]*`{1,3}/g, '')  // Remove inline code and code blocks
    .replace(/^\s*[-*•|]\s+/gm, '')      // Remove bullet points and table pipes at line start
    .replace(/\|/g, '')                  // Remove all remaining table pipes
    .replace(/^[-=]{3,}\s*$/gm, '')      // Remove horizontal rules
    .replace(/>\s*/g, '')                // Remove blockquotes
    .replace(/_{1,2}(.+?)_{1,2}/g, '$1')// Remove underline/italic (__text__)
    .replace(/~~(.+?)~~/g, '$1')         // Remove strikethrough
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1') // Remove links, keep text
    .replace(/\n{3,}/g, '\n\n')          // Collapse excess blank lines
    .trim();
};

// Simple rule-based chatbot for teacher content assistance
const getChatbotResponse = async (message, context) => {
  let roleInstruction = '';
  const isTeacher = context?.role === 'teacher';

  if (context?.source === 'simulation') {
    roleInstruction = `You are an AI Virtual Lab Assistant. You are currently helping a user who is performing a science/math simulation about: "${context.concept}". 
Answer their doubts, explain the scientific principles, or guide them through the experimental procedure. Do NOT give advice on creating videos or pedagogical tips. Provide direct, factual, and helpful educational answers. 
CRITICAL RULE: Keep all answers extremely concise. Your responses must be strictly limited to a maximum of 2 to 3 short lines. Do not write long paragraphs. Do NOT use any markdown formatting, asterisks, hashtags, bullet points, or special characters.`;
  } else {
    roleInstruction = isTeacher
      ? 'You are an AI Educational Assistant helping a Teacher create and structure micro-video learning content. Be helpful, give pedagogical advice, and write in plain text only. Do NOT use any markdown formatting, asterisks, hashtags, bullet points, tables, or special characters.'
      : 'You are an AI Educational Assistant helping a Student learn. Answer their questions clearly, intuitively, and use real-world examples. Be encouraging. CRITICAL RULE: Keep your answers very concise, restricted to 2 to 3 lines maximum. Do NOT use any markdown formatting or special characters.';

    if (!isTeacher && context?.videoContent) {
      roleInstruction += `\n\nThe student is watching a video about ${context.subject} - ${context.concept}. Use this transcript as context:\n"""\n${context.videoContent}\n"""`;
    }
  }

  // ── Strategy 1: Gemini (primary — fast and reliable) ─────────────────
  try {
    const model = getGeminiModel();
    const result = await model.generateContent(`${roleInstruction}\n\nUser: ${message}`);
    const gptText = stripMarkdown(result.response.text().trim());
    const suggestions = isTeacher
      ? ["How do I explain this simply?", "What's a good hook for this?", "Example quiz questions?"]
      : ["Can you give an example?", "Why is this important?", "Explain it simpler."];
    return { message: gptText, suggestions };
  } catch (geminiErr) {
    console.warn('Gemini chatbot failed, trying Pollinations:', geminiErr.message);
  }

  // ── Strategy 2: Pollinations (fallback) ───────────────────────────────
  try {
    const payload = {
      messages: [
        { role: 'system', content: roleInstruction },
        { role: 'user', content: message }
      ]
    };
    const aiRes = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (aiRes.ok) {
      let gptText = await aiRes.text();
      // Strip any leaked JSON/reasoning_content blobs, then strip markdown
      gptText = gptText.replace(/\{"role".*?\}$/s, '').replace(/"reasoning_content":.*$/s, '').trim();
      gptText = stripMarkdown(gptText);
      const suggestions = isTeacher
        ? ["How do I explain this simply?", "What's a good hook for this?", "Example quiz questions?"]
        : ["Can you give an example?", "Why is this important?", "Explain it simpler."];
      return { message: gptText, suggestions };
    }
  } catch (err) {
    console.error('Pollinations chatbot also failed:', err.message);
  }

  // Absolute fallback
  return {
    message: "I'm having trouble connecting to my AI brain right now! Please try again in a moment.",
    suggestions: []
  };
};


// POST /api/chatbot/message
router.post('/message', protect, async (req, res) => {
  try {
    const { message, context } = req.body;

    if (!message || !message.trim()) {
      return res.status(400).json({ success: false, message: 'Message is required' });
    }

    // Call the newly async AI handler
    const response = await getChatbotResponse(message, { ...context, role: req.user?.role });

    res.json({
      success: true,
      response: {
        message: response.message,
        suggestions: response.suggestions,
        timestamp: new Date().toISOString()
      }
    });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// GET /api/chatbot/suggestions - get context-based quick suggestions
router.get('/suggestions', protect, async (req, res) => {
  try {
    const { subject } = req.query;

    const subjectSuggestions = {
      Mathematics: [
        'How to explain quadratic equations clearly?',
        'Tips for geometry visualization',
        'Making statistics relatable to students',
        'How long should a math concept video be?'
      ],
      'Physical Science': [
        'How to explain Newton\'s laws simply?',
        'Tips for chemistry reaction videos',
        'Making physics formulas less scary',
        'How to structure a lab explanation?'
      ],
      'Biological Science': [
        'How to explain cell division step by step?',
        'Tips for anatomy content',
        'Making evolution concepts accessible',
        'How to structure an ecosystem explanation?'
      ],
      'Social Studies': [
        'How to make history more engaging?',
        'Tips for geography content creation',
        'Making civics relevant to students',
        'How to structure a historical event explanation?'
      ]
    };

    const suggestions = subject && subjectSuggestions[subject]
      ? subjectSuggestions[subject]
      : [
          'How to structure educational content?',
          'Tips for making videos engaging',
          'How long should concept videos be?',
          'Best practices for micro-learning'
        ];

    res.json({ success: true, suggestions });
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chatbot/generate-quiz
router.post('/generate-quiz', protect, async (req, res) => {
  try {
    const { subject, concept, content } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required for quiz generation' });
    }

    const prompt = `You are an AI Educational Assistant. Generate exactly 5 multiple-choice questions based on the text below.
Return ONLY a valid JSON array of objects. Each object must have:
- "question": the question string
- "options": array of exactly 4 strings
- "answer": one of the options strings (exactly matching)
NO markdown, NO backticks, ONLY raw JSON.

Subject: ${subject}
Concept: ${concept}
Text:
${content}`;

    // ── Strategy 1: Gemini (primary) ─────────────────────────────────────
    try {
      const model = getGeminiModel();
      const result = await model.generateContent(prompt);
      const raw = result.response.text().trim();
      const quizData = JSON.parse(raw.replace(/```json/gi, '').replace(/```/g, '').trim());
      console.log(`✅ Quiz generated via Gemini (${quizData.length} questions)`);
      return res.json({ success: true, quiz: quizData });
    } catch (geminiErr) {
      console.warn('Gemini quiz failed, trying Pollinations:', geminiErr.message);
    }

    // ── Strategy 2: Pollinations (fallback) ───────────────────────────────
    const payload = {
      messages: [
        { role: 'system', content: 'You are an AI Educational Assistant. Generate exactly 5 multiple-choice questions. Return ONLY a valid JSON array. Each object must have "question", "options" (array of 4 strings), and "answer" (exactly matching one option). NO markdown, NO backticks, ONLY raw JSON.' },
        { role: 'user', content: `Subject: ${subject}\nConcept: ${concept}\nText:\n${content}` }
      ]
    };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    let aiRes;
    try {
      aiRes = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
    } finally {
      clearTimeout(timer);
    }

    if (aiRes.ok) {
      const gptText = ((await aiRes.text()) || '').trim();
      const quizData = JSON.parse(gptText.replace(/```json/gi, '').replace(/```/g, '').trim());
      return res.json({ success: true, quiz: quizData });
    }
    throw new Error(`All AI strategies failed for quiz generation`);
  } catch (err) {
    console.error('Quiz generation error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chatbot/analyze-image
router.post('/analyze-image', protect, async (req, res) => {
  try {
    const { imageUrl, base64Data: reqBase64, mimeType: reqMime, title, subject, concept } = req.body;
    
    let base64Data = reqBase64;
    let mimeType = reqMime;

    if (!base64Data) {
      if (!imageUrl) {
        return res.status(400).json({ success: false, message: 'Image URL or file is required' });
      }

      try {
        // Fetch the image to get base64
        const imageResp = await fetch(imageUrl, {
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
        if (!imageResp.ok) throw new Error(`HTTP ${imageResp.status}`);
        
        const arrayBuffer = await imageResp.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        base64Data = buffer.toString('base64');
        mimeType = imageResp.headers.get('content-type') || 'image/jpeg';
      } catch (fetchErr) {
        throw new Error('Could not download image from URL. Try uploading the image file directly from your computer instead.');
      }
    }

    const prompt = `You are an AI Educational Assistant helping a teacher build a presentation slide.
Analyze the provided image and generate the textual matter (script/content) for this single slide.
The content should be highly educational, engaging, and directly explain what is seen in the image.
Context:
Subject: ${subject}
Topic: ${concept}
Title: ${title}

Provide ONLY the educational text for the slide. Be concise but comprehensive (about 50-80 words). Do not include any markdown formatting or introductory filler.`;

    try {
      const model = getGeminiModel();
      const result = await model.generateContent([
        prompt,
        {
          inlineData: {
            data: base64Data,
            mimeType
          }
        }
      ]);
      const text = result.response.text().trim();
      return res.json({ success: true, text });
    } catch (geminiErr) {
      console.warn('Gemini image analysis failed:', geminiErr.message);
      
      // Fallback: Pollinations.ai (TEXT ONLY) - since we have no free vision API fallback
      const fallbackPrompt = `You are an AI Educational Assistant helping a teacher build a presentation slide.
Generate the textual matter (script/content) for a single slide about:
Subject: ${subject}
Topic: ${concept}
Title: ${title}

Provide ONLY the educational text for the slide. Be concise but comprehensive (about 50-80 words). Do not include any markdown formatting.`;

      try {
        const payload = {
          messages: [
            { role: 'system', content: 'You are an Educational Assistant.' },
            { role: 'user', content: fallbackPrompt }
          ]
        };
        const aiRes = await fetch('https://text.pollinations.ai/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload)
        });
        if (aiRes.ok) {
          let fallbackText = await aiRes.text();
          fallbackText = fallbackText.replace(/\{"role".*?\}$/s, '').replace(/"reasoning_content":.*$/s, '').trim();
          console.log('✅ Used Pollinations fallback for slide text generation');
          return res.json({ success: true, text: fallbackText });
        }
      } catch (fallbackErr) {
        console.error('Fallback failed:', fallbackErr.message);
      }

      throw geminiErr; // If fallback fails, throw original gemini quota error
    }
  } catch (err) {
    console.error('Image analysis error:', err.message);
    res.status(500).json({ success: false, message: 'Failed to analyze image: ' + err.message });
  }
});

// POST /api/chatbot/flashcards
router.post('/flashcards', protect, async (req, res) => {
  try {
    const { subject, concept, content } = req.body;

    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required for flashcard generation' });
    }

    const prompt = `You are an AI Educational Assistant. Generate exactly 6 study flashcards based on the text below.
Return ONLY a valid JSON array of objects. Each object must have:
- "term": a short key concept or word
- "definition": a clear, concise explanation of the term
NO markdown, NO backticks, ONLY raw JSON.

Subject: ${subject}
Concept: ${concept}
Text:
${content}`;

    // ── Strategy 1: Gemini (primary) ─────────────────────────────────────
    try {
      const model = getGeminiModel();
      const result = await model.generateContent(prompt);
      const raw = result.response.text().trim();
      const flashcards = JSON.parse(raw.replace(/```json/gi, '').replace(/```/g, '').trim());
      console.log(`✅ Flashcards generated via Gemini (${flashcards.length} cards)`);
      return res.json({ success: true, flashcards });
    } catch (geminiErr) {
      console.warn('Gemini flashcards failed, trying Pollinations:', geminiErr.message);
    }

    // ── Strategy 2: Pollinations (fallback) ───────────────────────────────
    const payload = {
      messages: [
        { role: 'system', content: 'You are an AI Educational Assistant. Generate exactly 6 study flashcards. Return ONLY a valid JSON array. Each object must have "term" (short key concept) and "definition" (concise explanation). NO markdown, NO backticks, ONLY raw JSON.' },
        { role: 'user', content: `Subject: ${subject}\nConcept: ${concept}\nText:\n${content}` }
      ]
    };
    const ctrl2 = new AbortController();
    const timer2 = setTimeout(() => ctrl2.abort(), 60000);
    let aiRes;
    try {
      aiRes = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl2.signal
      });
    } finally {
      clearTimeout(timer2);
    }

    if (aiRes.ok) {
      const gptText = ((await aiRes.text()) || '').trim();
      const flashcards = JSON.parse(gptText.replace(/```json/gi, '').replace(/```/g, '').trim());
      return res.json({ success: true, flashcards });
    }
    throw new Error(`All AI strategies failed for flashcard generation`);
  } catch (err) {
    console.error('Flashcard generation error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chatbot/short-notes
router.post('/short-notes', protect, async (req, res) => {
  try {
    const { subject, concept, content } = req.body;
    if (!content) {
      return res.status(400).json({ success: false, message: 'Content is required' });
    }

    const prompt = `You are an expert educational content creator. Generate concise, well-structured short study notes for a student.
Return ONLY a valid JSON object with the following structure:
{
  "title": "Short Notes: [Concept Name]",
  "summary": "One sentence overview of the topic.",
  "keyPoints": ["Key point 1", "Key point 2", "Key point 3", "Key point 4", "Key point 5"],
  "definitions": [{"term": "Term", "meaning": "Definition"}],
  "rememberThis": "One most important takeaway in one sentence."
}
NO markdown, NO backticks, ONLY raw JSON.

Subject: ${subject}
Concept: ${concept}
Content:
${content.substring(0, 3000)}`;

    // Strategy 1: Gemini
    try {
      const model = getGeminiModel();
      const result = await model.generateContent(prompt);
      const raw = result.response.text().trim();
      const notes = JSON.parse(raw.replace(/```json/gi, '').replace(/```/g, '').trim());
      console.log('✅ Short notes generated via Gemini');
      return res.json({ success: true, notes });
    } catch (geminiErr) {
      console.warn('Gemini short-notes failed, trying Pollinations:', geminiErr.message);
    }

    // Strategy 2: Pollinations fallback
    const payload = {
      messages: [
        { role: 'system', content: 'You are an expert educational content creator. Return ONLY a raw JSON object with keys: title, summary, keyPoints (array of 5 strings), definitions (array of {term, meaning} objects), rememberThis (string). No markdown.' },
        { role: 'user', content: `Subject: ${subject}\nConcept: ${concept}\nContent:\n${content.substring(0, 2000)}` }
      ]
    };
    const ctrl = new AbortController();
    const timer = setTimeout(() => ctrl.abort(), 60000);
    let aiRes;
    try {
      aiRes = await fetch('https://text.pollinations.ai/', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
        signal: ctrl.signal
      });
    } finally { clearTimeout(timer); }

    if (aiRes.ok) {
      const gptText = ((await aiRes.text()) || '').trim();
      const notes = JSON.parse(gptText.replace(/```json/gi, '').replace(/```/g, '').trim());
      return res.json({ success: true, notes });
    }
    throw new Error('All AI strategies failed for short notes generation');
  } catch (err) {
    console.error('Short notes generation error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chatbot/generate-assignment
router.post('/generate-assignment', protect, async (req, res) => {
  try {
    const { title, subject } = req.body;

    if (!title || !subject) {
      return res.status(400).json({ success: false, message: 'Title and subject are required' });
    }

    const prompt = `You are an AI Educational Assistant helping a teacher build an assignment.
Generate exactly 10 thoughtful, descriptive assignment questions for students to research and complete.
Each question MUST carry 10 marks (totaling 100 marks).
Format each question as "Q[X] (10 Marks): [Question text]".
Output ONLY the plain text of the questions. No JSON, no markdown.

Subject: ${subject}
Assignment Topic/Title: ${title}`;

    // ── Strategy 1: Gemini (primary) ─────────────────────────────────────
    try {
      const model = getGeminiModel();
      const result = await model.generateContent(prompt);
      const description = result.response.text().trim();
      console.log('✅ Assignment questions generated via Gemini');
      return res.json({ success: true, description });
    } catch (geminiErr) {
      console.warn('Gemini assignment failed, trying Pollinations:', geminiErr.message);
    }

    // ── Strategy 2: Pollinations (fallback) ───────────────────────────────
    const payload = {
      messages: [
        { role: 'system', content: 'You are an AI Educational Assistant. Generate exactly 10 assignment questions, each worth 10 marks. Format as "Q[X] (10 Marks): [Question]". Output ONLY plain text, no JSON, no markdown.' },
        { role: 'user', content: `Subject: ${subject}\nAssignment Topic/Title: ${title}\n\nGenerate the 10 questions.` }
      ]
    };
    const aiRes = await fetch('https://text.pollinations.ai/', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload)
    });
    if (aiRes.ok) {
      const description = ((await aiRes.text()) || '').trim();
      return res.json({ success: true, description });
    }
    throw new Error('All AI strategies failed for assignment generation');
  } catch (err) {
    console.error('Assignment generation error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

// POST /api/chatbot/generate-content  (dedicated long-form content generator)
router.post('/generate-content', protect, async (req, res) => {
  try {
    const { title, concept, subject, type } = req.body; // type: 'content' | 'description'

    if (!title && !concept) {
      return res.status(400).json({ success: false, message: 'Title or concept is required' });
    }

    let prompt;
    if (type === 'description') {
      prompt = `Write a short, engaging 1-2 sentence description (under 120 characters) for an educational video.\nTitle: "${title}". Topic: "${concept}". Subject: ${subject || 'General'}.\nBe concise and student-friendly. Return ONLY the plain description text, nothing else.`;
    } else {
      prompt = `You are an expert educational scriptwriter generating content for a voice narration video. Write a detailed, engaging educational lesson of approximately 1000 words.\n\nSubject: ${subject || 'General'}\nTopic: ${concept || title}\nLesson Title: ${title}\n\nStructure:\n1. Introduction\n2. Core Concepts and Explanation\n3. Real-World Examples\n4. Key Points Summary\n5. Practice Questions\n\nCRITICAL RULE: Write in a conversational, spoken-word tone. ABSOLUTELY NO MARKDOWN FORMATTING. Do NOT use asterisks (*), hashtags (#), or bullet points, because a Text-to-Speech engine will read those out loud. Use only plain letters and basic punctuation. Aim for 950-1050 words.`;
    }

    const cleanText = (raw) => raw
      .replace(/^```[\w]*\n?/gm, '').replace(/```$/gm, '')
      .replace(/\{"role":[\s\S]*$/m, '').replace(/"reasoning_content":[\s\S]*$/m, '')
      .replace(/[*#~_`]/g, '')
      .trim();

    // ── Try Gemini models in cascade ─────────────────────────────────────
    const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
    for (const modelName of ['gemini-1.5-flash', 'gemini-1.5-pro']) {
      try {
        console.log(`[generate-content] trying ${modelName}...`);
        const model = genAI.getGenerativeModel({ model: modelName });
        const result = await model.generateContent(prompt);
        const text = cleanText(result.response.text());
        console.log(`✅ [generate-content] success via ${modelName}`);
        return res.json({ success: true, text });
      } catch (err) {
        console.warn(`[generate-content] ${modelName} failed: ${err.message?.slice(0, 100)}`);
        if (!err.message?.includes('429') && !err.message?.includes('quota') && !err.message?.includes('not found')) break;
      }
    }

    // ── Pollinations fallback with strict cleaning ────────────────────────
    try {
      console.log('[generate-content] falling back to Pollinations...');
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 45000);
      let aiRes;
      try {
        aiRes = await fetch('https://text.pollinations.ai/', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            model: 'openai',
            messages: [
              { role: 'system', content: 'You are an expert educational content writer. Respond ONLY with the requested plain text content. Do NOT include JSON, code blocks, or reasoning.' },
              { role: 'user', content: prompt }
            ]
          }),
          signal: ctrl.signal
        });
      } finally { clearTimeout(timer); }

      if (aiRes.ok) {
        const raw = await aiRes.text();
        const text = cleanText(raw);
        if (text.startsWith('{') || text.startsWith('[') || text.includes('"reasoning_content"')) {
          throw new Error('Pollinations returned JSON instead of text');
        }
        console.log('✅ [generate-content] success via Pollinations');
        return res.json({ success: true, text });
      }
    } catch (polErr) {
      console.error('[generate-content] Pollinations failed:', polErr.message);
    }

    return res.status(503).json({
      success: false,
      message: 'AI is rate-limited right now. Please wait 1 minute and try again, or type your content manually.'
    });
  } catch (err) {
    console.error('generate-content error:', err.message);
    res.status(500).json({ success: false, message: err.message });
  }
});

module.exports = router;
