"""
app/services/storage.py
========================
Simple JSON-based persistence layer.

All notes are stored in data/notes.json as a plain list.
This is perfect for a hackathon — zero database setup required.

To switch to a real DB later, only this file needs to change.
"""

import json
import os
from pathlib import Path

# Path to the data file (relative to project root)
DATA_DIR  = Path(__file__).resolve().parent.parent.parent / "data"
NOTES_FILE = DATA_DIR / "notes.json"


def _ensure_data_dir():
    """Create the data directory if it doesn't exist yet."""
    DATA_DIR.mkdir(parents=True, exist_ok=True)


def load_notes() -> list[dict]:
    """
    Load all notes from the JSON file.
    Returns an empty list if the file doesn't exist or is malformed.
    """
    _ensure_data_dir()
    if not NOTES_FILE.exists():
        return []
    try:
        with open(NOTES_FILE, "r", encoding="utf-8") as f:
            return json.load(f)
    except (json.JSONDecodeError, OSError):
        return []


def save_notes(notes: list[dict]) -> None:
    """
    Persist the full notes list to disk.
    Uses indent=2 so the file is human-readable — great for debugging.
    """
    _ensure_data_dir()
    with open(NOTES_FILE, "w", encoding="utf-8") as f:
        json.dump(notes, f, indent=2, ensure_ascii=False)
