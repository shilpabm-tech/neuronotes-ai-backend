"use client";

// ─── Backend base URL ────────────────────────────────────────────────────────
const API_BASE = "https://neuronotes-ai-backend.onrender.com";

import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
  ReactNode,
} from "react";
import {
  Note,
  ActivityEntry,
  Toast,
  PanelId,
  SAMPLE_NOTES,
  generateId,
} from "@/lib/utils";

// ─── Context shape (unchanged — no UI contract broken) ───────────────────────
interface AppContextProps {
  notes: Note[];
  activeNoteId: string | null;
  activePanel: PanelId;
  queryCount: number;
  activityLog: ActivityEntry[];
  theme: "dark" | "light";
  sidebarOpen: boolean;
  toasts: Toast[];
  isLoading: boolean; // NEW: lets UI show a loading skeleton on first paint

  setActivePanel: (panel: PanelId) => void;
  setSidebarOpen: (open: boolean) => void;
  toggleTheme: () => void;
  addToast: (msg: string, type?: "success" | "info" | "error") => void;
  removeToast: (id: string) => void;

  createNote: () => void;
  openNote: (id: string) => void;
  updateNote: (id: string, title: string, content: string) => void;
  deleteNote: (id: string) => void;

  addActivity: (text: string) => void;
  incrementQuery: () => void;
}

const AppContext = createContext<AppContextProps | undefined>(undefined);

// ─── Small typed helper so every fetch goes through one place ────────────────
async function apiFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { "Content-Type": "application/json" },
    ...options,
  });
  if (!res.ok) {
    const text = await res.text().catch(() => res.statusText);
    throw new Error(`API ${path} → ${res.status}: ${text}`);
  }
  return res.json() as Promise<T>;
}

// ─── Response shapes from the FastAPI backend ────────────────────────────────
interface BackendNote {
  id: string;
  title: string;
  content: string;
  createdAt: string;
  updatedAt: string;
}

// ─── Provider ────────────────────────────────────────────────────────────────
export function AppProvider({ children }: { children: ReactNode }) {
  const [notes, setNotes] = useState<Note[]>([]);
  const [activeNoteId, setActiveNoteId] = useState<string | null>(null);
  const [activePanel, setActivePanel] = useState<PanelId>("notes");
  const [queryCount, setQueryCount] = useState<number>(0);
  const [activityLog, setActivityLog] = useState<ActivityEntry[]>([]);
  const [theme, setTheme] = useState<"dark" | "light">("dark");
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [toasts, setToasts] = useState<Toast[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Debounce timer ref for updateNote — avoids spamming /notes/edit on every
  // keystroke while the user is typing in the editor.
  const saveTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // ────────────────────────────────────────────────────────────────────────────
  // Toast helpers
  // ────────────────────────────────────────────────────────────────────────────
  const addToast = (
    msg: string,
    type: "success" | "info" | "error" = "info"
  ) => {
    const id = generateId();
    setToasts((prev) => [...prev, { id, msg, type }]);
  };

  const removeToast = (id: string) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // ── 1. On mount: load notes from backend (replaces localStorage read) ──────
  useEffect(() => {
    (async () => {
      try {
        const data = await apiFetch<{ notes: BackendNote[]; count: number }>(
          "/notes/list"
        );

        if (data.notes.length > 0) {
          // Backend already has notes — use them
          setNotes(data.notes);
        } else {
          // First-time user: seed the backend with SAMPLE_NOTES so the UI
          // doesn't open to an empty state (mirrors the old localStorage branch)
          const created = await Promise.all(
            SAMPLE_NOTES.map((s) =>
              apiFetch<{ success: boolean; note: BackendNote }>("/notes/create", {
                method: "POST",
                body: JSON.stringify({ title: s.title, content: s.content }),
              }).then((r) => r.note)
            )
          );
          setNotes(created);
        }
      } catch (err) {
        console.error("[AppContext] Failed to load notes from backend:", err);
        addToast("Could not reach backend — working offline", "error");
        // Graceful degradation: keep an empty notes array, don't crash
      } finally {
        setIsLoading(false);
      }

      // queryCount and activityLog are UI-only counters; keep them in
      // localStorage so they survive page refreshes without a backend round-trip
      const savedCount = localStorage.getItem("nlm_queries");
      if (savedCount) setQueryCount(parseInt(savedCount, 10));

      const savedActivity = localStorage.getItem("nlm_activity");
      if (savedActivity) {
        try {
          setActivityLog(JSON.parse(savedActivity));
        } catch {
          /* ignore corrupt data */
        }
      }
    })();
  }, []);

  // ── 2. Persist UI-only counters to localStorage (no backend needed) ─────────
  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("nlm_queries", queryCount.toString());
    }
  }, [queryCount, isLoading]);

  useEffect(() => {
    if (!isLoading) {
      localStorage.setItem("nlm_activity", JSON.stringify(activityLog));
    }
  }, [activityLog, isLoading]);

  // ── 3. Theme (DOM side-effect only) ─────────────────────────────────────────
  useEffect(() => {
    if (theme === "light") {
      document.body.classList.add("light-mode");
    } else {
      document.body.classList.remove("light-mode");
    }
  }, [theme]);

  // ────────────────────────────────────────────────────────────────────────────
  // Theme toggle (unchanged)
  // ────────────────────────────────────────────────────────────────────────────
  const toggleTheme = () => {
    const newTheme = theme === "light" ? "dark" : "light";
    setTheme(newTheme);
    addToast(`${newTheme === "light" ? "Light" : "Dark"} mode on`, "info");
  };

  // ────────────────────────────────────────────────────────────────────────────
  // createNote  →  POST /notes/create
  // ────────────────────────────────────────────────────────────────────────────
  const createNote = async () => {
    // Optimistic: insert a temporary note immediately so the UI feels instant
    const tempId = generateId();
    const tempNote: Note = {
      id: tempId,
      title: "",
      content: "",
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    setNotes((prev) => [tempNote, ...prev]);
    setActiveNoteId(tempId);
    setActivePanel("notes");
    addToast("New note created", "success");
    addActivity("Created new note");

    try {
      const data = await apiFetch<{ success: boolean; note: BackendNote }>(
        "/notes/create",
        {
          method: "POST",
          body: JSON.stringify({ title: "", content: "" }),
        }
      );
      // Replace the temp note with the real backend note (real id + timestamps)
      setNotes((prev) =>
        prev.map((n) => (n.id === tempId ? data.note : n))
      );
      // Keep active note tracking in sync with the real id
      setActiveNoteId(data.note.id);
    } catch (err) {
      console.error("[createNote] backend error:", err);
      addToast("Failed to save new note to backend", "error");
      // Roll back the optimistic insert
      setNotes((prev) => prev.filter((n) => n.id !== tempId));
      setActiveNoteId(null);
    }
  };

  // ────────────────────────────────────────────────────────────────────────────
  // openNote  (local state only — no API call needed)
  // ────────────────────────────────────────────────────────────────────────────
  const openNote = (id: string) => {
    setActiveNoteId(id);
    if (window.innerWidth < 900) setSidebarOpen(false);
  };

  // ────────────────────────────────────────────────────────────────────────────
  // updateNote  →  PUT /notes/edit  (debounced — fires 800 ms after last keystroke)
  // ────────────────────────────────────────────────────────────────────────────
  const updateNote = (id: string, title: string, content: string) => {
    // Always update local state immediately so the editor stays responsive
    setNotes((prev) =>
      prev.map((n) =>
        n.id === id
          ? { ...n, title, content, updatedAt: new Date().toISOString() }
          : n
      )
    );

    // Debounce the network call
    if (saveTimerRef.current) clearTimeout(saveTimerRef.current);
    saveTimerRef.current = setTimeout(async () => {
      try {
        await apiFetch("/notes/edit", {
          method: "PUT",
          body: JSON.stringify({ id, title, content }),
        });
      } catch (err) {
        console.error("[updateNote] backend error:", err);
        addToast("Auto-save failed — changes may be lost", "error");
      }
    }, 800);
  };

  // ────────────────────────────────────────────────────────────────────────────
  // deleteNote  →  DELETE /notes/delete
  // ────────────────────────────────────────────────────────────────────────────
  const deleteNote = async (id: string) => {
    // Optimistic: remove from UI straight away
    setNotes((prev) => prev.filter((n) => n.id !== id));
    if (activeNoteId === id) setActiveNoteId(null);
    addToast("Note deleted", "info");

    try {
      await apiFetch("/notes/delete", {
        method: "DELETE",
        body: JSON.stringify({ id }),
      });
    } catch (err) {
      console.error("[deleteNote] backend error:", err);
      addToast("Failed to delete note on backend", "error");
      // Roll back: reload the full list from the backend
      try {
        const data = await apiFetch<{ notes: BackendNote[] }>("/notes/list");
        setNotes(data.notes);
      } catch {
        /* if list also fails, just leave the optimistic state */
      }
    }
  };

  // ────────────────────────────────────────────────────────────────────────────
  // Activity log (UI-only, persisted in localStorage)
  // ────────────────────────────────────────────────────────────────────────────
  const addActivity = (text: string) => {
    const newEntry: ActivityEntry = {
      text,
      time: new Date().toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
    };
    setActivityLog((prev) => {
      const newLog = [newEntry, ...prev];
      return newLog.length > 50 ? newLog.slice(0, 50) : newLog;
    });
  };

  const incrementQuery = () => setQueryCount((prev) => prev + 1);

  // ────────────────────────────────────────────────────────────────────────────
  // Provider value
  // ────────────────────────────────────────────────────────────────────────────
  return (
    <AppContext.Provider
      value={{
        notes,
        activeNoteId,
        activePanel,
        queryCount,
        activityLog,
        theme,
        sidebarOpen,
        toasts,
        isLoading,
        setActivePanel: (p) => {
          setActivePanel(p);
          if (window.innerWidth < 900) setSidebarOpen(false);
        },
        setSidebarOpen,
        toggleTheme,
        addToast,
        removeToast,
        createNote,
        openNote,
        updateNote,
        deleteNote,
        addActivity,
        incrementQuery,
      }}
    >
      {children}
    </AppContext.Provider>
  );
}

// ─── Hook ────────────────────────────────────────────────────────────────────
export function useAppContext() {
  const context = useContext(AppContext);
  if (context === undefined) {
    throw new Error("useAppContext must be used within an AppProvider");
  }
  return context;
}
