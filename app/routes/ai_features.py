"""
app/routes/ai_features.py
=========================
All AI-powered feature routes.

Each function currently returns rich, structured mock responses that
look realistic in the UI.  The comment block above every route explains
exactly how to swap in Gemini / OpenAI — just replace the call to
the mock service with a real LLM call.

Routes
------
POST /summarize          → bullet-point summary of a note
POST /query              → ask a question against notes
POST /idea-graph         → extract keywords + graph edges from notes
POST /decision-mode      → compare two options with scores / pros / cons
POST /future-simulator   → simulate 1m / 6m / 1y outcomes for a goal
POST /debate-mode        → for / against / conclusion for a topic
"""

import random
from typing import Optional, List

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.storage import load_notes
from app.services import mock_ai

router = APIRouter()


# ===========================================================================
# Pydantic schemas
# ===========================================================================

class SummarizeRequest(BaseModel):
    note_id: Optional[str] = None   # summarise by id …
    text: Optional[str] = None      # … or pass raw text directly

    class Config:
        json_schema_extra = {
            "example": {"note_id": "abc123"}
        }


class QueryRequest(BaseModel):
    question: str
    note_ids: Optional[List[str]] = None  # if None, search all notes

    class Config:
        json_schema_extra = {
            "example": {
                "question": "What are the key AI trends in my notes?",
                "note_ids": None
            }
        }


class IdeaGraphRequest(BaseModel):
    note_ids: Optional[List[str]] = None  # None = use all notes

    class Config:
        json_schema_extra = {"example": {"note_ids": None}}


class DecisionRequest(BaseModel):
    option_a: str
    option_b: str
    context: Optional[str] = ""

    class Config:
        json_schema_extra = {
            "example": {
                "option_a": "Launch a startup",
                "option_b": "Join a big tech company",
                "context": "I have 2 years of runway savings"
            }
        }


class SimulatorRequest(BaseModel):
    goal: str
    context: Optional[str] = ""

    class Config:
        json_schema_extra = {
            "example": {
                "goal": "Learn machine learning",
                "context": "I have 1 hour per day to study"
            }
        }


class DebateRequest(BaseModel):
    topic: str
    context: Optional[str] = ""

    class Config:
        json_schema_extra = {
            "example": {
                "topic": "Remote Work vs Office Work",
                "context": "Software engineering teams"
            }
        }


# ===========================================================================
# /summarize
# ===========================================================================

@router.post("/summarize")
def summarize(body: SummarizeRequest):
    """
    Summarise a note into bullet points + smart insights.

    Pass either `note_id` (to look up from storage) or raw `text`.

    ── To add Gemini / OpenAI ──────────────────────────────────────────────
    Replace the `mock_ai.summarize(text)` call below with:

        import google.generativeai as genai
        model = genai.GenerativeModel("gemini-pro")
        resp  = model.generate_content(f"Summarise this note in 5 bullets:\n\n{text}")
        bullets = resp.text.splitlines()

    ────────────────────────────────────────────────────────────────────────

    Response:
        {
          "bullets": ["...", "..."],
          "insights": ["...", "..."],
          "word_count": 120
        }
    """
    text = body.text or ""

    if body.note_id and not text:
        notes = load_notes()
        note = next((n for n in notes if n["id"] == body.note_id), None)
        if not note:
            raise HTTPException(status_code=404, detail="Note not found")
        text = f"{note['title']}\n\n{note['content']}"

    if not text.strip():
        raise HTTPException(status_code=400, detail="Provide note_id or text")

    result = mock_ai.summarize(text)
    return result


# ===========================================================================
# /query
# ===========================================================================

@router.post("/query")
def query_notes(body: QueryRequest):
    """
    Answer a question based on the user's notes.

    ── To add Gemini / OpenAI ──────────────────────────────────────────────
    Build a context string from the notes, then call:

        prompt = f"Here are my notes:\n{context}\n\nQuestion: {question}"
        resp   = openai.chat.completions.create(model="gpt-4o", messages=[...])

    ────────────────────────────────────────────────────────────────────────

    Response:
        {
          "answer": "...",
          "referenced_notes": 3,
          "confidence": "high"
        }
    """
    notes = load_notes()

    # Filter to requested note IDs if given
    if body.note_ids:
        notes = [n for n in notes if n["id"] in body.note_ids]

    if not notes:
        context = "No notes available."
    else:
        context = "\n\n".join(f"[{n['title']}]\n{n['content']}" for n in notes)

    result = mock_ai.query(body.question, context, len(notes))
    return result


# ===========================================================================
# /idea-graph
# ===========================================================================

@router.post("/idea-graph")
def idea_graph(body: IdeaGraphRequest):
    """
    Extract keywords from notes and build a graph of connected ideas.

    Response:
        {
          "nodes": [{ "id": 0, "label": "AI", "size": 28, "color": "#3b82f6" }, ...],
          "edges": [{ "source": 0, "target": 3, "strength": 0.7 }, ...]
        }

    The frontend uses the nodes + edges arrays to render its Canvas graph.
    """
    notes = load_notes()

    if body.note_ids:
        notes = [n for n in notes if n["id"] in body.note_ids]

    all_text = " ".join(f"{n['title']} {n['content']}" for n in notes)
    result = mock_ai.idea_graph(all_text)
    return result


# ===========================================================================
# /decision-mode
# ===========================================================================

@router.post("/decision-mode")
def decision_mode(body: DecisionRequest):
    """
    Compare two options and return scores, pros/cons, and a recommendation.

    ── To add Gemini / OpenAI ──────────────────────────────────────────────
    prompt = f"Compare '{option_a}' vs '{option_b}'. Return JSON with
               scores (0-100), pros, cons, and recommendation."

    ────────────────────────────────────────────────────────────────────────

    Response:
        {
          "option_a": { "name": "...", "score": 72, "pros": [...], "cons": [...], "metrics": {...} },
          "option_b": { "name": "...", "score": 68, "pros": [...], "cons": [...], "metrics": {...} },
          "winner": "Launch a startup",
          "analysis": "..."
        }
    """
    result = mock_ai.decision_mode(body.option_a, body.option_b, body.context)
    return result


# ===========================================================================
# /future-simulator
# ===========================================================================

@router.post("/future-simulator")
def future_simulator(body: SimulatorRequest):
    """
    Simulate outcomes at 1 month, 6 months, and 1 year for a given goal.

    Response:
        {
          "goal": "Learn ML",
          "timeline": [
            { "period": "1 Month",  "title": "...", "description": "...", "milestones": [...], "growth": 25 },
            { "period": "6 Months", ... },
            { "period": "1 Year",   ... }
          ]
        }
    """
    result = mock_ai.future_simulator(body.goal, body.context)
    return result


# ===========================================================================
# /debate-mode
# ===========================================================================

@router.post("/debate-mode")
def debate_mode(body: DebateRequest):
    """
    Generate balanced for / against arguments and a conclusion for a topic.

    Response:
        {
          "topic": "Remote Work vs Office Work",
          "for": { "side": "Remote Work", "points": [...] },
          "against": { "side": "Office Work", "points": [...] },
          "conclusion": "..."
        }
    """
    result = mock_ai.debate_mode(body.topic, body.context)
    return result
