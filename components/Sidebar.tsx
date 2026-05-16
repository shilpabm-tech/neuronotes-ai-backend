"use client";

import { useAppContext } from "@/context/AppContext";
import { timeAgo, PanelId } from "@/lib/utils";

export function Sidebar() {
  const { 
    sidebarOpen, 
    activePanel, setActivePanel,
    notes, activeNoteId, openNote, deleteNote,
    theme, toggleTheme
  } = useAppContext();

  const handleNavClick = (panel: PanelId) => {
    setActivePanel(panel);
  };

  const navItems: { id: PanelId; icon: string; label: string }[] = [
    { id: 'notes', icon: 'fas fa-file-alt', label: 'Notes' },
    { id: 'chat', icon: 'fas fa-comments', label: 'AI Chat' },
    { id: 'graph', icon: 'fas fa-project-diagram', label: 'Idea Graph' },
    { id: 'decision', icon: 'fas fa-balance-scale', label: 'Decision Mode' },
    { id: 'simulator', icon: 'fas fa-rocket', label: 'Future Sim' },
    { id: 'debate', icon: 'fas fa-gavel', label: 'Debate Mode' },
    { id: 'analytics', icon: 'fas fa-chart-line', label: 'Analytics' },
  ];

  return (
    <>
      {/* Mobile Sidebar Toggle handled globally or partially here, we'll use Topbar or App wrapper for the toggle button. 
          But the sidebar itself needs the 'open' class conditionally. */}
      <aside id="sidebar" className={sidebarOpen ? 'open' : ''}>
        <div className="sidebar-header" style={{ padding: 16, borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 10 }}>
          <div className="logo-mark" style={{ width: 32, height: 32, borderRadius: 8, background: 'linear-gradient(135deg, #3b82f6, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, boxShadow: '0 0 16px rgba(59,130,246,0.4)', flexShrink: 0 }}>✦</div>
          <div className="logo-text">Notebook LLM AI</div>
        </div>
        
        <div className="sidebar-search" style={{ padding: '12px 16px', borderBottom: '1px solid var(--border)' }}>
          <div className="search-input-wrap" style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 8, padding: '7px 10px', transition: 'var(--transition)' }}>
            <i className="fas fa-search" style={{ color: 'var(--text-muted)', fontSize: 12 }}></i>
            <input 
              type="text" 
              placeholder="Search notes… ⌘K" 
              id="note-search"
              style={{ background: 'none', border: 'none', outline: 'none', color: 'var(--text-primary)', fontSize: 13, width: '100%' }}
            />
          </div>
        </div>

        <nav className="sidebar-nav" style={{ padding: 8, borderBottom: '1px solid var(--border)' }}>
          {navItems.map(item => (
            <div 
              key={item.id}
              className={`nav-item ${activePanel === item.id ? 'active' : ''}`}
              onClick={() => handleNavClick(item.id)}
            >
              <i className={item.icon} style={{ width: 16, fontSize: 13, flexShrink: 0 }}></i> {item.label}
              {item.id === 'notes' && <span className="nav-badge">{notes.length}</span>}
            </div>
          ))}
        </nav>

        <div className="notes-label" style={{ fontSize: 10, fontWeight: 600, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--text-muted)', padding: '8px 10px 4px' }}>
          MY NOTES
        </div>
        
        <div className="sidebar-notes" style={{ flex: 1, overflowY: 'auto', padding: 8 }}>
          {notes.length === 0 ? (
            <div style={{ padding: '12px 10px', fontSize: 12, color: 'var(--text-muted)' }}>No notes yet.</div>
          ) : (
            notes.map(note => (
              <div 
                key={note.id} 
                className={`note-item ${note.id === activeNoteId ? 'active' : ''}`}
                onClick={() => openNote(note.id)}
              >
                <div style={{ fontSize: 13, fontWeight: 500, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', marginBottom: 2 }}>
                  {note.title || 'Untitled Note'}
                </div>
                <div style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                  {note.content.replace(/<br>/g, ' ').slice(0, 60) || 'Empty note…'}
                </div>
                <div style={{ fontSize: 10, color: 'var(--text-muted)', marginTop: 3, fontFamily: 'var(--font-mono)' }}>
                  {timeAgo(note.updatedAt)}
                </div>
                <button 
                  className="delete-note-btn"
                  onClick={(e) => { e.stopPropagation(); deleteNote(note.id); }}
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            ))
          )}
        </div>

        <div className="sidebar-footer" style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div className="user-chip" style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <div className="user-avatar" style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #a855f7)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, fontWeight: 700, fontFamily: 'var(--font-syne)' }}>U</div>
            <div className="user-name" style={{ fontSize: 12, fontWeight: 500 }}>You</div>
          </div>
          <button 
            className="theme-toggle" 
            onClick={toggleTheme}
            title="Toggle theme"
            style={{ width: 28, height: 28, borderRadius: 8, background: 'var(--bg-glass)', border: '1px solid var(--border)', color: 'var(--text-secondary)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 12, transition: 'var(--transition)' }}
          >
            <i className={`fas ${theme === 'light' ? 'fa-moon' : 'fa-sun'}`}></i>
          </button>
        </div>
      </aside>
    </>
  );
}
