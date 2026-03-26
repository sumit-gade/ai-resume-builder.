# 🚀 ResumeAI v2 — AI-Powered Resume Builder

A full-stack resume builder with AI summary generation, ATS scoring, localStorage auto-save, and shareable links.

---

## 📁 Folder Structure

```
resume-builder-v2/
├── index.html          ← Frontend (all-in-one: HTML + CSS + JS)
├── server.js           ← Node.js backend (save resumes, AI proxy)
├── package.json        ← Node dependencies
├── .env.example        ← Environment variable template
└── README.md           ← This file
```

---

## ✨ New Features (v2)

| Feature | How it works |
|---|---|
| **AI Summary Generator** | Calls Anthropic Claude API to write your professional summary |
| **localStorage Auto-Save** | Saves every field automatically — reload and your data is still there |
| **ATS Score Checker** | Keyword analysis + 8-point checklist, scored 0–100% |
| **Shareable Links** | Encodes resume data in URL hash — share with anyone, no login |
| **Node.js Backend** | Save resumes server-side, get a short link like `/resume/abc12345` |

---

## ▶️ Option A — Run Frontend Only (No backend needed)

```bash
# Just open index.html in your browser!
open index.html
```

The shareable links use URL hash encoding — they work without a backend.  
For AI summary, enter your Anthropic API key in the form.

---

## ▶️ Option B — Run With Node.js Backend

### Step 1: Install dependencies
```bash
npm install
```

### Step 2: Set up environment variables
```bash
cp .env.example .env
# Edit .env and add your Anthropic API key
```

### Step 3: Start the server
```bash
npm run dev        # Development (auto-restart on changes)
# OR
npm start          # Production
```

### Step 4: Open the app
```
http://localhost:3001
```

> **Note:** Put `index.html` in a `/public` folder so `express.static('public')` serves it.  
> Or update `server.js` line: `app.use(express.static('public'))` → `app.use(express.static('.'))` for root folder.

---

## 🌐 Deployment

### Deploy Frontend — Netlify (Free, recommended)
1. Go to [netlify.com](https://netlify.com)
2. Drag & drop the folder (or connect GitHub repo)
3. Done! Get a URL like `https://resumeai-yourname.netlify.app`

### Deploy Backend — Railway.app (Free tier)
```bash
# Install Railway CLI
npm install -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```
Set `ANTHROPIC_API_KEY` in Railway's environment variables dashboard.

### Deploy Backend — Render.com (Free tier)
1. Push code to GitHub
2. Create new Web Service on [render.com](https://render.com)
3. Build command: `npm install`
4. Start command: `node server.js`
5. Add `ANTHROPIC_API_KEY` in Environment tab

---

## 🔌 API Reference (Backend)

### Save a Resume
```
POST /api/save
Content-Type: application/json

Body: { "resumeData": { "inp-name": "Rahul", "inp-skills": "React, Node", ... } }

Response: { "success": true, "id": "abc12345", "url": "https://yourapp.com?id=abc12345" }
```

### Get a Resume by ID
```
GET /api/resume/:id

Response: { "success": true, "resumeData": {...}, "createdAt": "...", "views": 3 }
```

### Generate AI Summary (Secure Proxy)
```
POST /api/ai-summary
Content-Type: application/json

Body: { "name": "Rahul", "degree": "B.Tech CS", "skills": "React, Python", "jobrole": "Developer" }

Response: { "success": true, "summary": "Motivated CS student..." }
```

---

## 💰 Monetization

- Connect **Razorpay** to the "Pay ₹49" button (Indian payments)
- Use **Gumroad** to sell the source code for ₹299–₹999
- Add **Google AdSense** on the hero section
- Offer **custom branding** to college placement offices

---

## 🛠 Tech Stack

| Layer | Tech |
|---|---|
| Frontend | HTML5, CSS3, Vanilla JS |
| PDF Export | jsPDF + html2canvas |
| AI | Anthropic Claude Haiku |
| Backend | Node.js + Express |
| Storage | In-memory (swap with MongoDB/Supabase) |
| Deploy | Netlify (frontend) + Railway (backend) |

---

## 🔒 Security Notes

- **Never commit `.env`** to GitHub — add it to `.gitignore`
- The frontend allows users to enter their own API key (client-side) — this is fine for personal use
- For production, route all AI calls through `/api/ai-summary` to keep your key server-side
- The `inp-apikey` field is **never** included in shareable links or saved to the server

---

Made with ♥ — ResumeAI v2
