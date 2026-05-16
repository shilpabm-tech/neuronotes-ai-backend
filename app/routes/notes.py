"""
app/routes/notes.py
===================
CRUD routes for Notes.

Storage: a single JSON file (data/notes.json) acts as a lightweight
database — perfect for a hackathon. Swap for SQLite / PostgreSQL later
by changing only the helper functions at the top of this file.

Routes
------
POST   /notes/create   → create a new note
PUT    /notes/edit     → edit title / content of an existing note
DELETE /notes/delete   → delete a note by id
GET    /notes/search   → search notes by keyword (title + content)
GET    /notes/list     → list all notes (bonus, used by idea-graph etc.)
"""

import uuid
from datetime import datetime, timezone
from typing import Optional

from fastapi import APIRouter, HTTPException
from pydantic import BaseModel

from app.services.storage import load_notes, save_notes

router = APIRouter()


# ---------------------------------------------------------------------------
# Pydantic schemas  (request bodies and response shapes)
# ---------------------------------------------------------------------------

class NoteCreate(BaseModel):
    title: str = "Untitled Note"
    content: str = ""

    class Config:
        json_schema_extra = {
            "example": {
                "title": "AI & The Future of Work",
                "content": "Artificial intelligence is rapidly transforming industries..."
            }
        }


class NoteEdit(BaseModel):
    id: str
    title: Optional[str] = None
    content: Optional[str] = None

    class Config:
        json_schema_extra = {
            "example": {
                "id": "abc123",
                "title": "Updated Title",
                "content": "Updated content goes here..."
            }
        }


class NoteDelete(BaseModel):
    id: str

    class Config:
        json_schema_extra = {"example": {"id": "abc123"}}


# ---------------------------------------------------------------------------
# Helper: build a fresh note dict
# ---------------------------------------------------------------------------

def _new_note(title: str, content: str) -> dict:
    now = datetime.now(timezone.utc).isoformat()
    return {
        "id": str(uuid.uuid4())[:8],   # short id, readable in the UI
        "title": title,
        "content": content,
        "createdAt": now,
        "updatedAt": now,
    }


# ---------------------------------------------------------------------------
# Routes
# ---------------------------------------------------------------------------

@router.post("/create")
def create_note(body: NoteCreate):
    """
    Create a new note.

    Request body:
        { "title": "My Note", "content": "Note body text..." }

    Response:
        { "success": true, "note": { id, title, content, createdAt, updatedAt } }
    """
    notes = load_notes()
    note = _new_note(body.title, body.content)
    notes.insert(0, note)          # newest first, mirrors frontend behaviour
    save_notes(notes)
    return {"success": True, "note": note}


@router.put("/edit")
def edit_note(body: NoteEdit):
    """
    Edit an existing note's title and/or content.

    Request body:
        { "id": "abc123", "title": "New Title", "content": "New content" }

    Response:
        { "success": true, "note": { ...updated note... } }
    """
    notes = load_notes()
    note = next((n for n in notes if n["id"] == body.id), None)
    if not note:
        raise HTTPException(status_code=404, detail="Note not found")

    if body.title is not None:
        note["title"] = body.title
    if body.content is not None:
        note["content"] = body.content
    note["updatedAt"] = datetime.now(timezone.utc).isoformat()

    save_notes(notes)
    return {"success": True, "note": note}


@router.delete("/delete")
def delete_note(body: NoteDelete):
    """
    Delete a note by its id.

    Request body:
        { "id": "abc123" }

    Response:
        { "success": true, "deleted_id": "abc123" }
    """
    notes = load_notes()
    original_len = len(notes)
    notes = [n for n in notes if n["id"] != body.id]
    if len(notes) == original_len:
        raise HTTPException(status_code=404, detail="Note not found")
    save_notes(notes)
    return {"success": True, "deleted_id": body.id}


@router.get("/search")
def search_notes(q: str = ""):
    """
    Search notes by keyword (matches title and content, case-insensitive).

    Query param: ?q=keyword

    Response:
        { "results": [ ...matching notes... ], "count": N }

    Sample: GET /notes/search?q=AI
    """
    notes = load_notes()
    if not q.strip():
        return {"results": notes, "count": len(notes)}

    q_lower = q.lower()
    results = [
        n for n in notes
        if q_lower in n["title"].lower() or q_lower in n["content"].lower()
    ]
    return {"results": results, "count": len(results)}


@router.get("/list")
def list_notes():
    """
    Return all notes (used by idea-graph, analytics, etc.).

    Response:
        { "notes": [ ...all notes... ], "count": N }
    """
    notes = load_notes()
    return {"notes": notes, "count": len(notes)}
