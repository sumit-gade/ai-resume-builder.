// ============================================================
//  ResumeAI — Node.js Backend
//  Features:
//    - Save resume data, return a short ID
//    - Retrieve resume by ID
//    - Proxy Anthropic API (keep API key server-side!)
//    - CORS enabled for frontend
// ============================================================

const express  = require('express');
const cors     = require('cors');
const crypto   = require('crypto');
const fetch    = (...a) => import('node-fetch').then(({default: f}) => f(...a));
require('dotenv').config();

const app  = express();
const PORT = process.env.PORT || 3001;

// ── Middleware ──────────────────────────────────────────────
app.use(cors({ origin: '*' }));          // Allow all origins (restrict in production)
app.use(express.json({ limit: '50kb' })); // Parse JSON bodies
app.use(express.static('public'));        // Serve frontend from /public folder

// ── In-memory store (swap with MongoDB/Supabase in production) ──
//    Map: shortId -> { resumeData, createdAt }
const resumeStore = new Map();

// ── Helper: generate a short random ID ──
function generateId(len = 8) {
  return crypto.randomBytes(len).toString('hex').slice(0, len);
}

// ============================================================
//  ROUTE: POST /api/save
//  Body: { resumeData: { name, email, skills, ... } }
//  Returns: { id: "abc12345", url: "http://..." }
// ============================================================
app.post('/api/save', (req, res) => {
  try {
    const { resumeData } = req.body;

    // Basic validation
    if (!resumeData || !resumeData['inp-name']) {
      return res.status(400).json({ error: 'Missing resume data' });
    }

    // Strip the API key before saving — never store it!
    const safeData = { ...resumeData };
    delete safeData['inp-apikey'];

    // Generate unique ID and save
    let id;
    do { id = generateId(); } while (resumeStore.has(id)); // ensure uniqueness

    resumeStore.set(id, {
      resumeData: safeData,
      createdAt: new Date().toISOString(),
      views: 0
    });

    // Auto-cleanup after 30 days
    setTimeout(() => resumeStore.delete(id), 30 * 24 * 60 * 60 * 1000);

    const shareUrl = `${req.protocol}://${req.get('host')}?id=${id}`;

    console.log(`[SAVE] Resume saved: ${id} — ${resumeData['inp-name']}`);

    res.json({ success: true, id, url: shareUrl });

  } catch (err) {
    console.error('[SAVE ERROR]', err);
    res.status(500).json({ error: 'Failed to save resume' });
  }
});

// ============================================================
//  ROUTE: GET /api/resume/:id
//  Returns: { resumeData, createdAt, views }
// ============================================================
app.get('/api/resume/:id', (req, res) => {
  const { id } = req.params;
  const entry  = resumeStore.get(id);

  if (!entry) {
    return res.status(404).json({ error: 'Resume not found or expired' });
  }

  // Increment view count
  entry.views++;

  res.json({
    success: true,
    resumeData: entry.resumeData,
    createdAt: entry.createdAt,
    views: entry.views
  });
});

// ============================================================
//  ROUTE: POST /api/ai-summary  (Secure API Proxy)
//  Body: { name, degree, skills, jobrole, projects[] }
//  Keeps your Anthropic API key safely on the server!
// ============================================================
app.post('/api/ai-summary', async (req, res) => {
  const ANTHROPIC_API_KEY = process.env.ANTHROPIC_API_KEY;

  if (!ANTHROPIC_API_KEY) {
    return res.status(500).json({ error: 'Server AI not configured. Use client-side key instead.' });
  }

  const { name, degree, skills, jobrole, projects } = req.body;

  const prompt = `Write a professional 2-3 sentence resume summary for:
Name: ${name || 'a student'}
${degree  ? 'Degree: ' + degree       : ''}
${jobrole ? 'Target Role: ' + jobrole : ''}
${skills  ? 'Skills: ' + skills       : ''}
${projects?.length ? 'Projects: ' + projects.join(', ') : ''}

Requirements:
- Sound professional and confident
- Highlight passion and key skills
- Mention target role if provided
- Keep it under 60 words
- Do NOT include any prefix like "Summary:" or quotes
- Write in first person`;

  try {
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': ANTHROPIC_API_KEY,
        'anthropic-version': '2023-06-01'
      },
      body: JSON.stringify({
        model: 'claude-haiku-4-5-20251001',
        max_tokens: 200,
        messages: [{ role: 'user', content: prompt }]
      })
    });

    if (!response.ok) {
      const err = await response.json();
      throw new Error(err.error?.message || 'Anthropic API error');
    }

    const data    = await response.json();
    const summary = data.content?.[0]?.text?.trim() || '';

    res.json({ success: true, summary });

  } catch (err) {
    console.error('[AI ERROR]', err.message);
    res.status(500).json({ error: err.message });
  }
});

// ============================================================
//  ROUTE: GET /api/stats  (Dashboard for admin/demo)
// ============================================================
app.get('/api/stats', (req, res) => {
  res.json({
    totalResumes: resumeStore.size,
    uptime: process.uptime().toFixed(0) + 's'
  });
});

// ============================================================
//  START SERVER
// ============================================================
app.listen(PORT, () => {
  console.log(`
  ┌─────────────────────────────────────┐
  │  🚀 ResumeAI Backend Running        │
  │  http://localhost:${PORT}              │
  │                                     │
  │  Routes:                            │
  │    POST /api/save                   │
  │    GET  /api/resume/:id             │
  │    POST /api/ai-summary             │
  │    GET  /api/stats                  │
  └─────────────────────────────────────┘
  `);
});

module.exports = app; // Export for testing
