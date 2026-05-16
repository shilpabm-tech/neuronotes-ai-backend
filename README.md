<<<<<<< HEAD
This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
=======
# 📓 Notebook LLM AI — Backend

FastAPI backend for the **Notebook LLM AI** hackathon project.  
Frontend lives on Vercel → this backend lives on Render.

---

## 📁 Folder Structure

```
notebook-llm-backend/
├── main.py                      # App entry point, CORS, route registration
├── requirements.txt             # Python dependencies
├── render.yaml                  # One-click Render deployment config
├── data/
│   └── notes.json               # JSON "database" (auto-created)
└── app/
    ├── routes/
    │   ├── notes.py             # CRUD: create / edit / delete / search
    │   └── ai_features.py       # AI: summarize / query / graph / decision / simulator / debate
    └── services/
        ├── storage.py           # Load/save notes.json helpers
        └── mock_ai.py           # Mock AI responses (swap with Gemini/OpenAI here)
```

---

## ⚡ Run Locally (5 minutes)

### 1. Clone & enter the folder
```bash
git clone <your-repo-url>
cd notebook-llm-backend
```

### 2. Create a virtual environment
```bash
python -m venv venv

# Mac / Linux
source venv/bin/activate

# Windows
venv\Scripts\activate
```

### 3. Install dependencies
```bash
pip install -r requirements.txt
```

### 4. Start the server
```bash
uvicorn main:app --reload --port 8000
```

### 5. Open the interactive docs
```
http://localhost:8000/docs
```
Every route is documented with example request/response bodies — you can test them directly in the browser.

---

## 🚀 Deploy to Render (free tier)

### Option A — render.yaml (recommended)
1. Push this repo to GitHub.
2. Go to [render.com](https://render.com) → **New → Blueprint**.
3. Connect your GitHub repo — Render will detect `render.yaml` and auto-configure everything.
4. Click **Apply** → your API is live in ~2 minutes.

### Option B — Manual
1. Render dashboard → **New → Web Service**.
2. Connect repo, set:
   - **Build Command:** `pip install -r requirements.txt`
   - **Start Command:** `uvicorn main:app --host 0.0.0.0 --port $PORT`
   - **Runtime:** Python 3

Your Render URL will look like: `https://notebook-llm-backend.onrender.com`

---

## 🌐 Connect Frontend (Vercel) to Backend (Render)

In your frontend HTML/JS, replace the base URL:

```javascript
// At the top of your script section (or in a config file)
const API_BASE = "https://notebook-llm-backend.onrender.com";
// For local development:
// const API_BASE = "http://localhost:8000";
```

Then update your frontend functions to call the backend instead of using localStorage:

### Create Note
```javascript
async function createNote() {
  const res = await fetch(`${API_BASE}/notes/create`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ title: "New Note", content: "" })
  });
  const data = await res.json();
  console.log(data.note);  // { id, title, content, createdAt, updatedAt }
}
```

### Edit Note
```javascript
async function saveNote(id, title, content) {
  await fetch(`${API_BASE}/notes/edit`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id, title, content })
  });
}
```

### Delete Note
```javascript
async function deleteNote(id) {
  await fetch(`${API_BASE}/notes/delete`, {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ id })
  });
}
```

### Search Notes
```javascript
async function searchNotes(query) {
  const res = await fetch(`${API_BASE}/notes/search?q=${encodeURIComponent(query)}`);
  const data = await res.json();
  return data.results;  // array of matching notes
}
```

### Summarize Note
```javascript
async function summarizeNote(noteId) {
  const res = await fetch(`${API_BASE}/summarize`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ note_id: noteId })
  });
  const data = await res.json();
  return data.bullets;  // ["bullet 1", "bullet 2", ...]
}
```

### Query (AI Chat)
```javascript
async function sendChatMessage(question) {
  const res = await fetch(`${API_BASE}/query`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ question })
  });
  const data = await res.json();
  return data.answer;  // string
}
```

### Idea Graph
```javascript
async function loadIdeaGraph() {
  const res = await fetch(`${API_BASE}/idea-graph`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({})
  });
  const data = await res.json();
  // data.nodes  → [{ id, label, size, color }, ...]
  // data.edges  → [{ source, target, strength }, ...]
}
```

### Decision Mode
```javascript
async function runDecision(optionA, optionB) {
  const res = await fetch(`${API_BASE}/decision-mode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ option_a: optionA, option_b: optionB, context: "" })
  });
  return await res.json();
  // { option_a: {name, score, pros, cons}, option_b: {...}, winner, analysis }
}
```

### Future Simulator
```javascript
async function runSimulator(goal) {
  const res = await fetch(`${API_BASE}/future-simulator`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ goal })
  });
  const data = await res.json();
  return data.timeline;  // [{ period, title, description, milestones, growth }, ...]
}
```

### Debate Mode
```javascript
async function runDebate(topic) {
  const res = await fetch(`${API_BASE}/debate-mode`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ topic })
  });
  return await res.json();
  // { topic, for: {side, points}, against: {side, points}, conclusion }
}
```

---

## 🤖 Adding Real AI (Gemini / OpenAI)

All mock logic lives in **`app/services/mock_ai.py`**.  
Every function has a comment block showing the exact replacement code.

### Gemini (Google)
```bash
pip install google-generativeai
```
```python
import google.generativeai as genai
import os

genai.configure(api_key=os.environ["GEMINI_API_KEY"])
model = genai.GenerativeModel("gemini-pro")
response = model.generate_content("Your prompt here")
print(response.text)
```

### OpenAI / GPT-4o
```bash
pip install openai
```
```python
from openai import OpenAI
import os

client = OpenAI(api_key=os.environ["OPENAI_API_KEY"])
resp = client.chat.completions.create(
    model="gpt-4o",
    messages=[{"role": "user", "content": "Your prompt here"}]
)
print(resp.choices[0].message.content)
```

Set your API key in Render's dashboard under **Environment → Add Environment Variable**.

---

## 📋 All API Routes

| Method | Route | Description |
|--------|-------|-------------|
| GET  | `/` | Health check |
| POST | `/notes/create` | Create a new note |
| PUT  | `/notes/edit` | Edit note title/content |
| DELETE | `/notes/delete` | Delete a note |
| GET  | `/notes/search?q=keyword` | Search notes |
| GET  | `/notes/list` | List all notes |
| POST | `/summarize` | AI bullet-point summary |
| POST | `/query` | AI question answering from notes |
| POST | `/idea-graph` | Keyword graph nodes + edges |
| POST | `/decision-mode` | Compare two options |
| POST | `/future-simulator` | Simulate future outcomes |
| POST | `/debate-mode` | For / against / conclusion |

Full interactive docs: `http://localhost:8000/docs`

---

## 💾 Data Storage

Notes are stored in `data/notes.json`.  
On Render's free tier the filesystem resets on each deploy — notes will be cleared.

**For persistence, two easy options:**
1. Use [Render's persistent disk](https://render.com/docs/disks) (paid feature).
2. Replace `storage.py` with a free [Supabase](https://supabase.com) PostgreSQL call (5 min setup).

For a hackathon demo the JSON file is perfectly fine — judges won't restart your server mid-demo!

---

## 🏆 Hackathon Tips

- The Swagger UI at `/docs` is your best friend — use it to demo every route live.
- Render free tier **spins down after 15 minutes of inactivity** — make a request before your demo to wake it up (takes ~30 seconds).
- Keep `"*"` in CORS origins during the hackathon, lock it down after.
- The mock AI responses are seeded with `random` — each call returns slightly different output, making demos feel alive.
>>>>>>> f42a7f6e9e98913671b0074524e276fd7687ba9a
