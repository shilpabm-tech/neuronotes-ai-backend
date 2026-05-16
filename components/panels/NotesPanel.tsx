"use client";

import { useState, useEffect, useRef } from "react";
import { useAppContext } from "@/context/AppContext";
import { wordCount, readTime } from "@/lib/utils";

const summaryTemplates = [
  ['The note introduces a multi-faceted topic with concrete examples and structured thinking.',
   'Key concepts are organized into actionable points with clear progression.',
   'The author demonstrates awareness of trends and implications.',
   'Ideas connect logically, forming a coherent intellectual framework.',
   'The content suggests strong domain knowledge and original perspective.'],
  ['This note captures a brainstorming session with high creative density.',
   'Multiple viable directions are explored with pros and cons considered.',
   'There is strong emphasis on practical execution and real-world validation.',
   'Resource allocation and prioritization are central themes.',
   'The overall signal: high potential for follow-through and impact.'],
  ['The material reflects structured learning intent with clear milestones.',
   'Progress indicators suggest accountability and self-discipline.',
   'Key references point to authoritative sources — high signal quality.',
   'The learning path is well-sequenced from fundamentals to advanced topics.',
   'Estimated time-to-mastery: 3–6 months with consistent effort.']
];

export function NotesPanel() {
  const { notes, activeNoteId, updateNote, createNote, addActivity, incrementQuery, addToast, activePanel } = useAppContext();
  
  const [saveStatus, setSaveStatus] = useState('Saved ✓');
  const [summaryState, setSummaryState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [summaryData, setSummaryData] = useState<string[]>([]);
  const editorRef = useRef<HTMLDivElement>(null);
  
  const activeNote = notes.find(n => n.id === activeNoteId);
  const words = activeNote ? wordCount(activeNote.content) : 0;
  const mins = readTime(words);

  // Sync content on note switch
  useEffect(() => {
    if (editorRef.current && activeNote) {
      if (editorRef.current.innerHTML !== activeNote.content) {
         editorRef.current.innerHTML = activeNote.content;
      }
      setSummaryState('idle');
      setSummaryData([]);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activeNoteId]); // Only when ID changes

  if (activePanel !== 'notes') return null;

  if (!activeNote) {
    return (
      <div className="panel active" id="panel-notes">
        <div id="notes-panel" style={{ display: 'flex', gap: 20, height: '100%' }}>
          <div className="editor-area" style={{ flex: 1, display: 'flex', flexDirection: 'column' }}>
            <div className="empty-state">
              <div className="empty-icon">📓</div>
              <div className="empty-title">No Note Selected</div>
              <div className="empty-desc">Create a new note or select one from the sidebar to start writing.</div>
              <button className="btn btn-primary" onClick={createNote}><i className="fas fa-plus"></i> Create Note</button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSaveStatus('Saving…');
    updateNote(activeNote.id, e.target.value, activeNote.content);
    setTimeout(() => setSaveStatus('Saved ✓'), 800);
  };

  const handleEditorInput = () => {
    if (editorRef.current) {
      setSaveStatus('Saving…');
      updateNote(activeNote.id, activeNote.title, editorRef.current.innerHTML);
      setTimeout(() => setSaveStatus('Saved ✓'), 800);
    }
  };

  const handleEditorKey = (e: React.KeyboardEvent) => {
    if ((e.ctrlKey || e.metaKey) && e.key === 's') {
      e.preventDefault();
      setSaveStatus('Saved ✓');
      addToast('Auto-saved', 'success');
    }
  };

  const formatText = (cmd: string) => {
    if (editorRef.current) {
      editorRef.current.focus();
      document.execCommand(cmd, false, undefined);
      handleEditorInput(); // Trigger save
    }
  };

  const summarizeNote = () => {
    setSummaryState('loading');
    addActivity('AI Summarized current note');
    incrementQuery();

    setTimeout(() => {
      const template = summaryTemplates[Math.floor(Math.random() * summaryTemplates.length)];
      setSummaryData(template);
      setSummaryState('done');
      addToast('AI summary generated', 'success');
    }, 1800);
  };

  const insightPoints = [
    '🎯 Strong strategic clarity',
    '💡 High idea density per paragraph',
    '🔗 Good concept connectivity',
    '📈 Actionable with clear next steps'
  ];

  return (
    <div className="panel active" id="panel-notes">
      <div id="notes-panel" style={{ display: 'flex', gap: 20, height: '100%', flexWrap: window.innerWidth < 900 ? 'wrap' : 'nowrap' }}>
        
        <div className="editor-area">
          <div className="editor-meta" style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '0 4px', marginBottom: 16 }}>
            <span className="stat-chip">{words} words</span>
            <span className="stat-chip">{mins} min read</span>
            <span className="stat-chip" style={{ marginLeft: 'auto' }}>{saveStatus}</span>
          </div>
          
          <input 
            type="text" 
            className="note-title-input" 
            placeholder="Untitled Note…" 
            value={activeNote.title}
            onChange={handleTitleChange}
            style={{ marginBottom: 16 }}
          />
          
          <div className="editor-toolbar" style={{ display: 'flex', gap: 4, padding: '8px 12px', background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 10, flexWrap: 'wrap', marginBottom: 16 }}>
            <button className="toolbar-btn" title="Bold" onClick={() => formatText('bold')}><i className="fas fa-bold"></i></button>
            <button className="toolbar-btn" title="Italic" onClick={() => formatText('italic')}><i className="fas fa-italic"></i></button>
            <button className="toolbar-btn" title="Underline" onClick={() => formatText('underline')}><i className="fas fa-underline"></i></button>
            <div style={{ width: 1, background: 'var(--border)', margin: '0 4px', alignSelf: 'stretch' }}></div>
            <button className="toolbar-btn" title="Bullet List" onClick={() => formatText('insertUnorderedList')}><i className="fas fa-list-ul"></i></button>
            <button className="toolbar-btn" title="Numbered List" onClick={() => formatText('insertOrderedList')}><i className="fas fa-list-ol"></i></button>
            <div style={{ width: 1, background: 'var(--border)', margin: '0 4px', alignSelf: 'stretch' }}></div>
            <button className="toolbar-btn" title="Align Left" onClick={() => formatText('justifyLeft')}><i className="fas fa-align-left"></i></button>
            <button className="toolbar-btn" title="Align Center" onClick={() => formatText('justifyCenter')}><i className="fas fa-align-center"></i></button>
            <div style={{ width: 1, background: 'var(--border)', margin: '0 4px', alignSelf: 'stretch' }}></div>
            <span style={{ fontSize: 11, color: 'var(--text-muted)', alignSelf: 'center', marginLeft: 4 }}><kbd className="kbd">Ctrl+S</kbd> Auto-save</span>
          </div>
          
          <div 
            className="note-editor" 
            contentEditable={true} 
            ref={editorRef}
            onInput={handleEditorInput}
            onKeyDown={handleEditorKey}
            data-placeholder="Start writing your thoughts… ✦"
            suppressContentEditableWarning={true}
          ></div>
        </div>

        <div className="ai-sidebar-panel" style={{ width: 320, flexShrink: 0, display: 'flex', flexDirection: 'column', gap: 14 }}>
          <div className="ai-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div className="ai-icon ai-icon-blue"><i className="fas fa-magic"></i></div>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>AI Summarize</div>
              <button className="btn btn-ghost btn-sm" style={{ marginLeft: 'auto' }} onClick={summarizeNote}>
                <i className="fas fa-play"></i>
              </button>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {summaryState === 'idle' && <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Click ▶ to generate AI summary.</div>}
              {summaryState === 'loading' && <div className="typing-dots"><div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div></div>}
              {summaryState === 'done' && summaryData.map((t, i) => (
                <div key={i} className="summary-bullet" style={{ animationDelay: `${i * 0.1}s` }}>
                  <i className="fas fa-check-circle" style={{ color: 'var(--blue-bright)', fontSize: 10, marginTop: 3, flexShrink: 0 }}></i>
                  <span>{t}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="ai-card">
            <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
              <div className="ai-icon ai-icon-purple"><i className="fas fa-brain"></i></div>
              <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>Key Insights</div>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {summaryState === 'idle' || summaryState === 'loading' ? (
                <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>Insights appear after summarizing.</div>
              ) : (
                insightPoints.map((p, i) => (
                  <div key={i} style={{ fontSize: 12, padding: '5px 8px', background: 'rgba(168,85,247,0.06)', borderRadius: 8, borderLeft: '2px solid var(--purple)', color: 'var(--text-secondary)', animation: `slide-in 0.3s ease ${i * 0.08}s both` }}>
                    {p}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
