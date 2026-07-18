const express = require('express');
const router = express.Router();
const { google } = require('googleapis');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

// ─── Helper: Get Google Auth Client ────────────────────────────────────────────
function getGoogleAuth() {
  const credPath = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH || path.join(__dirname, '..', 'google-credentials.json');

  if (!fs.existsSync(credPath)) {
    throw new Error('Google Service Account credentials file not found. Place google-credentials.json in backend/ or set GOOGLE_SERVICE_ACCOUNT_KEY_PATH env var.');
  }

  const auth = new google.auth.GoogleAuth({
    keyFile: credPath,
    scopes: [
      'https://www.googleapis.com/auth/presentations',
      'https://www.googleapis.com/auth/drive',
    ],
  });
  return auth;
}

// ─── Helper: Fetch Image URL from Unsplash/Pexels ────────────────────────────
async function fetchImageUrl(query) {
  // Try Unsplash first
  const unsplashKey = process.env.UNSPLASH_ACCESS_KEY;
  if (unsplashKey) {
    try {
      const url = `https://api.unsplash.com/search/photos?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`;
      const res = await fetch(url, {
        headers: { Authorization: `Client-ID ${unsplashKey}` }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.results && data.results.length > 0) {
          return data.results[0].urls.regular;
        }
      }
    } catch (e) {
      console.warn('Unsplash fetch failed:', e.message);
    }
  }

  // Fallback: Pexels
  const pexelsKey = process.env.PEXELS_API_KEY;
  if (pexelsKey) {
    try {
      const url = `https://api.pexels.com/v1/search?query=${encodeURIComponent(query)}&per_page=1&orientation=landscape`;
      const res = await fetch(url, {
        headers: { Authorization: pexelsKey }
      });
      if (res.ok) {
        const data = await res.json();
        if (data.photos && data.photos.length > 0) {
          return data.photos[0].src.large;
        }
      }
    } catch (e) {
      console.warn('Pexels fetch failed:', e.message);
    }
  }

  // Final fallback: Pollinations AI
  try {
    const safeQuery = encodeURIComponent(query + ' educational clean design');
    return `https://image.pollinations.ai/prompt/${safeQuery}?width=800&height=450&nologo=true`;
  } catch {
    return null;
  }
}

// ─── Helper: Generate Content via Gemini API ──────────────────────────────────
async function generateSlideContent(topic) {
  const geminiKey = process.env.GEMINI_API_KEY;
  if (!geminiKey) throw new Error('GEMINI_API_KEY is not configured');

  const { GoogleGenerativeAI } = require('@google/generative-ai');
  const genAI = new GoogleGenerativeAI(geminiKey);
  const model = genAI.getGenerativeModel({ model: 'gemini-3.1-pro-preview' });

  const prompt = `You are an expert presentation designer. Given the following topic, generate a structured presentation with 10-15 slides. 

For each slide, provide:
- "slide": slide number (integer starting at 1)
- "title": a concise, compelling slide title
- "subtitle": a one-line subtitle or tagline (optional, only for slide 1)
- "bullets": an array of 3-5 bullet points (concise, each max 15 words)
- "notes": detailed speaker notes (50-100 words for narration)
- "image_query": a short 2-4 word search query for finding a relevant stock photo (e.g. "solar energy panels", "DNA structure")
- "layout": one of "TITLE", "TITLE_AND_BODY", "SECTION_HEADER", "TWO_COLUMN" (use TITLE for slide 1, SECTION_HEADER for section dividers, TITLE_AND_BODY for most content)

Return ONLY a valid JSON array. NO markdown, NO backticks, ONLY raw JSON.

Topic: "${topic}"`;

  const result = await model.generateContent(prompt);
  let text = result.response.text().trim();

  // Clean markdown wrapping if present
  text = text.replace(/```json\s*/g, '').replace(/```\s*/g, '').trim();

  return JSON.parse(text);
}

// ─── Helper: Color palette for beautiful slides ──────────────────────────────
const THEME_COLORS = {
  primary: { red: 0.247, green: 0.318, blue: 0.710 },       // #3F51B5 Indigo
  primaryDark: { red: 0.118, green: 0.169, blue: 0.510 },    // #1E2B82
  accent: { red: 0.961, green: 0.651, blue: 0.137 },         // #F5A623 Amber
  white: { red: 1, green: 1, blue: 1 },
  offWhite: { red: 0.976, green: 0.976, blue: 0.988 },       // #F9F9FC
  lightGray: { red: 0.933, green: 0.937, blue: 0.957 },      // #EEEFF4
  darkText: { red: 0.129, green: 0.141, blue: 0.204 },       // #212334
  bodyText: { red: 0.306, green: 0.325, blue: 0.408 },       // #4E5368
  subtleText: { red: 0.557, green: 0.569, blue: 0.643 },     // #8E91A4
  gradient1: { red: 0.282, green: 0.204, blue: 0.710 },      // #4834B5
  gradient2: { red: 0.361, green: 0.565, blue: 0.949 },      // #5C90F2
};

function rgbToGoogleColor(color) {
  return { red: color.red, green: color.green, blue: color.blue };
}

// ─── Helper: Build Google Slides batch requests ──────────────────────────────
function buildSlideRequests(slides, presentationId) {
  const requests = [];
  const slideObjectIds = [];

  for (const slide of slides) {
    const slideId = `slide_${slide.slide}_${crypto.randomBytes(4).toString('hex')}`;
    const titleId = `title_${slide.slide}_${crypto.randomBytes(4).toString('hex')}`;
    const bodyId = `body_${slide.slide}_${crypto.randomBytes(4).toString('hex')}`;
    const subtitleId = `subtitle_${slide.slide}_${crypto.randomBytes(4).toString('hex')}`;

    slideObjectIds.push({ slideId, titleId, bodyId, subtitleId, slideData: slide });

    // Determine layout
    let layoutType = 'TITLE_AND_BODY';
    if (slide.layout === 'TITLE') layoutType = 'TITLE';
    else if (slide.layout === 'SECTION_HEADER') layoutType = 'SECTION_HEADER';
    else if (slide.layout === 'TWO_COLUMN') layoutType = 'TWO_COLUMNS';

    // Create the slide
    requests.push({
      createSlide: {
        objectId: slideId,
        slideLayoutReference: { predefinedLayout: layoutType },
        placeholderIdMappings: layoutType === 'TITLE'
          ? [
              { layoutPlaceholder: { type: 'CENTERED_TITLE' }, objectId: titleId },
              { layoutPlaceholder: { type: 'SUBTITLE' }, objectId: subtitleId },
            ]
          : layoutType === 'SECTION_HEADER'
          ? [
              { layoutPlaceholder: { type: 'TITLE' }, objectId: titleId },
              { layoutPlaceholder: { type: 'SUBTITLE' }, objectId: subtitleId },
            ]
          : [
              { layoutPlaceholder: { type: 'TITLE' }, objectId: titleId },
              { layoutPlaceholder: { type: 'BODY' }, objectId: bodyId },
            ],
      },
    });
  }

  return { requests, slideObjectIds };
}

function buildContentRequests(slideObjectIds) {
  const requests = [];

  for (const { slideId, titleId, bodyId, subtitleId, slideData } of slideObjectIds) {
    const isTitle = slideData.layout === 'TITLE';
    const isSectionHeader = slideData.layout === 'SECTION_HEADER';

    // ── Set title text ──
    requests.push({
      insertText: {
        objectId: titleId,
        text: slideData.title || '',
        insertionIndex: 0,
      },
    });

    // Style the title
    requests.push({
      updateTextStyle: {
        objectId: titleId,
        style: {
          fontFamily: 'Montserrat',
          fontSize: { magnitude: isTitle ? 44 : isSectionHeader ? 36 : 28, unit: 'PT' },
          bold: true,
          foregroundColor: {
            opaqueColor: { rgbColor: isTitle ? THEME_COLORS.white : THEME_COLORS.darkText },
          },
        },
        textRange: { type: 'ALL' },
        fields: 'fontFamily,fontSize,bold,foregroundColor',
      },
    });

    // ── Title / Section Header: set subtitle ──
    if (isTitle || isSectionHeader) {
      const subText = slideData.subtitle || (slideData.bullets ? slideData.bullets.join(' • ') : '');
      if (subText) {
        requests.push({
          insertText: {
            objectId: subtitleId,
            text: subText,
            insertionIndex: 0,
          },
        });
        requests.push({
          updateTextStyle: {
            objectId: subtitleId,
            style: {
              fontFamily: 'Open Sans',
              fontSize: { magnitude: isTitle ? 20 : 18, unit: 'PT' },
              foregroundColor: {
                opaqueColor: { rgbColor: isTitle ? THEME_COLORS.offWhite : THEME_COLORS.subtleText },
              },
            },
            textRange: { type: 'ALL' },
            fields: 'fontFamily,fontSize,foregroundColor',
          },
        });
      }
    }

    // ── Content slides: set bullet points ──
    if (!isTitle && !isSectionHeader && slideData.bullets && slideData.bullets.length > 0) {
      const bulletText = slideData.bullets.join('\n');
      requests.push({
        insertText: {
          objectId: bodyId,
          text: bulletText,
          insertionIndex: 0,
        },
      });
      requests.push({
        updateTextStyle: {
          objectId: bodyId,
          style: {
            fontFamily: 'Open Sans',
            fontSize: { magnitude: 16, unit: 'PT' },
            foregroundColor: {
              opaqueColor: { rgbColor: THEME_COLORS.bodyText },
            },
          },
          textRange: { type: 'ALL' },
          fields: 'fontFamily,fontSize,foregroundColor',
        },
      });
    }

    // ── Set slide background ──
    if (isTitle) {
      // Gradient-like solid background for title slide (deep indigo)
      requests.push({
        updatePageProperties: {
          objectId: slideId,
          pageProperties: {
            pageBackgroundFill: {
              solidFill: {
                color: { rgbColor: THEME_COLORS.primary },
              },
            },
          },
          fields: 'pageBackgroundFill.solidFill.color',
        },
      });
    } else if (isSectionHeader) {
      requests.push({
        updatePageProperties: {
          objectId: slideId,
          pageProperties: {
            pageBackgroundFill: {
              solidFill: {
                color: { rgbColor: THEME_COLORS.lightGray },
              },
            },
          },
          fields: 'pageBackgroundFill.solidFill.color',
        },
      });
    } else {
      requests.push({
        updatePageProperties: {
          objectId: slideId,
          pageProperties: {
            pageBackgroundFill: {
              solidFill: {
                color: { rgbColor: THEME_COLORS.offWhite },
              },
            },
          },
          fields: 'pageBackgroundFill.solidFill.color',
        },
      });
    }

    // ── Speaker notes ──
    if (slideData.notes) {
      requests.push({
        insertText: {
          objectId: `${slideId}_notes`,
          text: slideData.notes,
          insertionIndex: 0,
        },
      });
    }
  }

  return requests;
}

// ─── Helper: Insert images into slides ──────────────────────────────────────
async function buildImageRequests(slideObjectIds) {
  const requests = [];

  for (const { slideId, slideData } of slideObjectIds) {
    if (slideData.layout === 'TITLE' || slideData.layout === 'SECTION_HEADER') continue;

    const query = slideData.image_query || slideData.title;
    if (!query) continue;

    try {
      const imageUrl = await fetchImageUrl(query);
      if (!imageUrl) continue;

      const imageId = `image_${slideData.slide}_${crypto.randomBytes(4).toString('hex')}`;

      requests.push({
        createImage: {
          objectId: imageId,
          url: imageUrl,
          elementProperties: {
            pageObjectId: slideId,
            size: {
              width: { magnitude: 3200000, unit: 'EMU' },   // ~3.3 inches
              height: { magnitude: 2200000, unit: 'EMU' },   // ~2.3 inches
            },
            transform: {
              scaleX: 1,
              scaleY: 1,
              translateX: 5800000,  // Right side of slide
              translateY: 1600000,  // Vertically centered-ish
              unit: 'EMU',
            },
          },
        },
      });
    } catch (err) {
      console.warn(`Image fetch failed for slide ${slideData.slide}:`, err.message);
    }
  }

  return requests;
}

// ─── Helper: Export Google Slides as PPTX ────────────────────────────────────
async function exportAsPptx(auth, presentationId) {
  const drive = google.drive({ version: 'v3', auth });

  const response = await drive.files.export(
    {
      fileId: presentationId,
      mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    },
    { responseType: 'arraybuffer' }
  );

  const tmpName = `google_slides_export_${crypto.randomBytes(6).toString('hex')}.pptx`;
  const outputPath = path.join(__dirname, '..', 'uploads', tmpName);
  fs.writeFileSync(outputPath, Buffer.from(response.data));

  return { filePath: outputPath, fileName: tmpName };
}

// ─── Helper: Make presentation publicly viewable ─────────────────────────────
async function makePublic(auth, presentationId) {
  const drive = google.drive({ version: 'v3', auth });
  try {
    await drive.permissions.create({
      fileId: presentationId,
      requestBody: {
        role: 'reader',
        type: 'anyone',
      },
    });
  } catch (err) {
    console.warn('Could not make presentation public:', err.message);
  }
}

// ═══════════════════════════════════════════════════════════════════════════════
// ─── MAIN ROUTE: Generate Google Slides Presentation ────────────────────────
// ═══════════════════════════════════════════════════════════════════════════════
router.post('/generate', async (req, res) => {
  try {
    const { topic } = req.body;
    if (!topic || !topic.trim()) {
      return res.status(400).json({ success: false, message: 'Topic is required' });
    }

    // Step 1: Generate slide content via Gemini API
    console.log('📝 Step 1: Generating slide content via Gemini API...');
    const slides = await generateSlideContent(topic);
    console.log(`   ✅ Generated ${slides.length} slides`);

    // Step 2: Authenticate with Google APIs
    console.log('🔑 Step 2: Authenticating with Google Slides API...');
    const auth = getGoogleAuth();
    const authClient = await auth.getClient();
    const slidesApi = google.slides({ version: 'v1', auth: authClient });

    // Step 3: Create a new blank presentation
    console.log('📊 Step 3: Creating Google Slides presentation...');
    const presentation = await slidesApi.presentations.create({
      requestBody: {
        title: `${topic.substring(0, 80)} — AI Generated Presentation`,
      },
    });
    const presentationId = presentation.data.presentationId;
    console.log(`   ✅ Presentation created: ${presentationId}`);

    // Step 4: Delete the default blank slide
    const existingSlides = presentation.data.slides;
    if (existingSlides && existingSlides.length > 0) {
      await slidesApi.presentations.batchUpdate({
        presentationId,
        requestBody: {
          requests: existingSlides.map(s => ({ deleteObject: { objectId: s.objectId } })),
        },
      });
    }

    // Step 5: Build slide structure and insert text content
    console.log('🏗️  Step 5: Building slide structure...');
    const { requests: createRequests, slideObjectIds } = buildSlideRequests(slides, presentationId);

    await slidesApi.presentations.batchUpdate({
      presentationId,
      requestBody: { requests: createRequests },
    });
    console.log(`   ✅ ${slides.length} slides created`);

    // Step 6: Insert text content, styling, and backgrounds
    console.log('✏️  Step 6: Inserting content and styling...');
    const contentRequests = buildContentRequests(slideObjectIds);
    
    // Filter out speaker notes requests (they use auto-generated IDs we can't predict)
    const validContentRequests = contentRequests.filter(r => {
      if (r.insertText && r.insertText.objectId && r.insertText.objectId.endsWith('_notes')) {
        return false; // Skip notes for now — we'd need to fetch the actual notes objectId
      }
      return true;
    });

    if (validContentRequests.length > 0) {
      await slidesApi.presentations.batchUpdate({
        presentationId,
        requestBody: { requests: validContentRequests },
      });
    }
    console.log('   ✅ Content and styling applied');

    // Step 7: Add images from Unsplash/Pexels
    console.log('🖼️  Step 7: Adding images from Unsplash/Pexels...');
    const imageRequests = await buildImageRequests(slideObjectIds);
    if (imageRequests.length > 0) {
      try {
        await slidesApi.presentations.batchUpdate({
          presentationId,
          requestBody: { requests: imageRequests },
        });
        console.log(`   ✅ ${imageRequests.length} images inserted`);
      } catch (imgErr) {
        console.warn('   ⚠️  Some images could not be inserted:', imgErr.message);
      }
    }

    // Step 8: Make presentation publicly viewable
    console.log('🌐 Step 8: Making presentation public...');
    await makePublic(authClient, presentationId);

    // Step 9: Export as PPTX
    console.log('📥 Step 9: Exporting as PPTX...');
    let pptxExport = null;
    try {
      pptxExport = await exportAsPptx(authClient, presentationId);
      console.log(`   ✅ PPTX exported: ${pptxExport.fileName}`);
    } catch (exportErr) {
      console.warn('   ⚠️  PPTX export failed:', exportErr.message);
    }

    // Step 10: Return result
    const presentationUrl = `https://docs.google.com/presentation/d/${presentationId}/edit`;

    res.json({
      success: true,
      presentationId,
      presentationUrl,
      slidesCount: slides.length,
      pptxDownloadUrl: pptxExport ? `/uploads/${pptxExport.fileName}` : null,
      slides: slides.map(s => ({ slide: s.slide, title: s.title, layout: s.layout })),
      message: 'Google Slides presentation created successfully!'
    });

    console.log('🎉 Done! Presentation URL:', presentationUrl);

  } catch (error) {
    console.error('Google Slides generation error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate Google Slides presentation',
    });
  }
});

// ─── ROUTE: Check if Google Slides API is configured ─────────────────────────
router.get('/status', (req, res) => {
  const credPath = process.env.GOOGLE_SERVICE_ACCOUNT_KEY_PATH || path.join(__dirname, '..', 'google-credentials.json');
  const hasCredentials = fs.existsSync(credPath);
  const hasGemini = !!process.env.GEMINI_API_KEY;
  const hasUnsplash = !!process.env.UNSPLASH_ACCESS_KEY;
  const hasPexels = !!process.env.PEXELS_API_KEY;

  res.json({
    success: true,
    configured: hasCredentials && hasGemini,
    details: {
      googleCredentials: hasCredentials,
      geminiApi: hasGemini,
      unsplashApi: hasUnsplash,
      pexelsApi: hasPexels,
      imageSource: hasUnsplash ? 'Unsplash' : hasPexels ? 'Pexels' : 'Pollinations AI (fallback)',
    },
  });
});

// ─── ROUTE: Generate with pre-built script (skip Gemini generation) ─────────
router.post('/generate-from-script', async (req, res) => {
  try {
    const { script, title } = req.body;
    if (!script || !Array.isArray(script)) {
      return res.status(400).json({ success: false, message: 'Valid script array is required' });
    }

    // Transform the existing script format to our slide format
    const slides = script.map((item, idx) => ({
      slide: item.slide || idx + 1,
      title: item.title || `Slide ${idx + 1}`,
      subtitle: idx === 0 ? (item.caption || '') : undefined,
      bullets: typeof item.content === 'string' 
        ? item.content.split('\n').filter(l => l.trim()).slice(0, 5)
        : Array.isArray(item.content) ? item.content.slice(0, 5) : [],
      notes: item.narration || '',
      image_query: item.image_prompt || item.title,
      layout: idx === 0 ? 'TITLE' : 'TITLE_AND_BODY',
    }));

    // Authenticate
    const auth = getGoogleAuth();
    const authClient = await auth.getClient();
    const slidesApi = google.slides({ version: 'v1', auth: authClient });

    // Create presentation
    const presentation = await slidesApi.presentations.create({
      requestBody: {
        title: title || `AI Generated Presentation — ${new Date().toLocaleDateString()}`,
      },
    });
    const presentationId = presentation.data.presentationId;

    // Delete default slide
    const existingSlides = presentation.data.slides;
    if (existingSlides && existingSlides.length > 0) {
      await slidesApi.presentations.batchUpdate({
        presentationId,
        requestBody: {
          requests: existingSlides.map(s => ({ deleteObject: { objectId: s.objectId } })),
        },
      });
    }

    // Build + insert slides
    const { requests: createRequests, slideObjectIds } = buildSlideRequests(slides, presentationId);
    await slidesApi.presentations.batchUpdate({
      presentationId,
      requestBody: { requests: createRequests },
    });

    // Insert content
    const contentRequests = buildContentRequests(slideObjectIds);
    const validContentRequests = contentRequests.filter(r => {
      if (r.insertText && r.insertText.objectId && r.insertText.objectId.endsWith('_notes')) {
        return false;
      }
      return true;
    });
    if (validContentRequests.length > 0) {
      await slidesApi.presentations.batchUpdate({
        presentationId,
        requestBody: { requests: validContentRequests },
      });
    }

    // Add images
    const imageRequests = await buildImageRequests(slideObjectIds);
    if (imageRequests.length > 0) {
      try {
        await slidesApi.presentations.batchUpdate({
          presentationId,
          requestBody: { requests: imageRequests },
        });
      } catch (imgErr) {
        console.warn('Image insertion error:', imgErr.message);
      }
    }

    // Make public
    await makePublic(authClient, presentationId);

    // Export PPTX
    let pptxExport = null;
    try {
      pptxExport = await exportAsPptx(authClient, presentationId);
    } catch (e) {
      console.warn('PPTX export failed:', e.message);
    }

    const presentationUrl = `https://docs.google.com/presentation/d/${presentationId}/edit`;

    res.json({
      success: true,
      presentationId,
      presentationUrl,
      slidesCount: slides.length,
      pptxDownloadUrl: pptxExport ? `/uploads/${pptxExport.fileName}` : null,
      message: 'Google Slides presentation created from script!'
    });

  } catch (error) {
    console.error('Generate from script error:', error);
    res.status(500).json({
      success: false,
      message: error.message || 'Failed to generate Google Slides from script',
    });
  }
});

module.exports = router;
