"""
Notebook LLM AI — FastAPI Backend
==================================
Main entrypoint. Registers all routes and configures CORS so the
Vercel-hosted frontend can talk to this Render-hosted backend.

Run locally:
    uvicorn main:app --reload --port 8000

Then open:  http://localhost:8000/docs  (auto-generated Swagger UI)
"""

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.routes import notes, ai_features

# ---------------------------------------------------------------------------
# App setup
# ---------------------------------------------------------------------------
app = FastAPI(
    title="Notebook LLM AI",
    description="Backend API for the Notebook LLM AI hackathon project",
    version="1.0.0",
)

# ---------------------------------------------------------------------------
# CORS — allow the Vercel frontend (and localhost for dev)
# Update the origins list with your real Vercel URL before deploying.
# ---------------------------------------------------------------------------
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",       # local React / Vite dev server
        "http://localhost:5173",       # Vite default
        "http://127.0.0.1:5500",      # VS Code Live Server
        "*",                           # ← Remove this in production and list your Vercel URL instead
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ---------------------------------------------------------------------------
# Register route modules
# ---------------------------------------------------------------------------
app.include_router(notes.router,       prefix="/notes",     tags=["Notes"])
app.include_router(ai_features.router,                      tags=["AI Features"])


# ---------------------------------------------------------------------------
# Health-check — Render uses this to confirm the service is alive
# ---------------------------------------------------------------------------
@app.get("/", tags=["Health"])
def root():
    return {"status": "ok", "message": "Notebook LLM AI backend is running 🚀"}
