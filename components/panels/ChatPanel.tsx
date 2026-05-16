"use client";

import { useState, useRef, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";

interface ChatMessage {
  id: string;
  role: 'user' | 'ai';
  text: string;
  ref?: string;
  isTyping?: boolean;
}

const aiResponses = [
  (q: string) => `Based on your notes, I can see a clear pattern here. The concept you're asking about — "${q.slice(0, 30)}…" — connects deeply with themes of structured thinking and iterative refinement.`,
  () => `Excellent question! Analyzing your knowledge base, I identify three key angles: (1) the foundational principles, (2) the practical applications, and (3) the edge cases worth considering.`,
  () => `Your question touches on something important. Cross-referencing with your existing notes, the answer involves understanding the interplay between systems thinking and execution speed.`,
  (q: string) => `Interesting framing! From a strategic perspective, the question of "${q.slice(0, 25)}…" often boils down to resource allocation and timing.`,
  () => `Great question. The research and best practices suggest a nuanced answer here. The short version: it depends on your constraints, goals, and time horizon.`,
  () => `This is where things get fascinating. The intersection of your question with concepts in your notes reveals an emergent pattern — one where small consistent actions compound.`,
];

export function ChatPanel() {
  const { activePanel, notes, addActivity, incrementQuery } = useAppContext();
  const [messages, setMessages] = useState<ChatMessage[]>([{
    id: 'init',
    role: 'ai',
    text: "Hello! I'm your Notebook LLM AI assistant. I can answer questions, analyze your notes, generate ideas, and help you think through complex topics. What's on your mind?",
    ref: "Ready to assist"
  }]);
  const [inputMsg, setInputMsg] = useState("");
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, activePanel]);

  if (activePanel !== 'chat') return null;

  const handleSend = () => {
    if (!inputMsg.trim()) return;
    const q = inputMsg.trim();
    setInputMsg("");

    const newMsg: ChatMessage = { id: Date.now().toString(), role: 'user', text: q };
    setMessages(prev => [...prev, newMsg]);
    
    incrementQuery();

    const typingId = 'typing-' + Date.now();
    setMessages(prev => [...prev, { id: typingId, role: 'ai', text: '', isTyping: true }]);

    const delay = 1000 + Math.random() * 1000;
    setTimeout(() => {
      setMessages(prev => prev.filter(m => m.id !== typingId));
      const responseIdx = Math.floor(Math.random() * aiResponses.length);
      const response = aiResponses[responseIdx](q);
      const refText = notes.length > 0 ? `Referenced ${notes.length} note${notes.length !== 1 ? 's' : ''}` : undefined;
      
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'ai', text: response, ref: refText }]);
      addActivity(`Answered: "${q.slice(0, 30)}${q.length > 30 ? '…' : ''}"`);
    }, delay);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="panel active" id="panel-chat">
      <div className="chat-container">
        <div className="section-header">
          <div className="section-title">AI Chat Interface</div>
          <div className="section-sub">Ask anything about your notes or ideas</div>
        </div>
        
        <div className="chat-messages" id="chat-messages" style={{ flex: 1, overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: 16, paddingBottom: 8 }}>
          {messages.map(m => (
            <div key={m.id} className={`chat-msg ${m.role} fade-in`}>
              <div className={`msg-avatar ${m.role}`}>{m.role === 'ai' ? '✦' : 'U'}</div>
              <div>
                <div className="msg-bubble">
                  {m.isTyping ? (
                    <div className="typing-dots"><div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div></div>
                  ) : (
                    m.text
                  )}
                </div>
                {m.ref && (
                  <div style={{ fontSize: 11, marginTop: 6, color: 'var(--cyan)', display: 'flex', alignItems: 'center', gap: 4 }}>
                    <i className="fas fa-circle" style={{ fontSize: 6, color: 'var(--green)' }}></i> {m.ref}
                  </div>
                )}
              </div>
            </div>
          ))}
          <div ref={messagesEndRef} />
        </div>
        
        <div className="chat-input-area" style={{ padding: '16px 0', borderTop: '1px solid var(--border)', marginTop: 16 }}>
          <div className="chat-input-wrap" style={{ display: 'flex', gap: 10, alignItems: 'flex-end', background: 'var(--bg-glass)', border: '1px solid var(--border)', borderRadius: 14, padding: '10px 14px', transition: 'var(--transition)' }}>
            <textarea 
              className="chat-input" 
              placeholder="Ask me anything… (Enter to send)" 
              rows={1}
              value={inputMsg}
              onChange={(e) => setInputMsg(e.target.value)}
              onKeyDown={handleKeyDown}
            ></textarea>
            <button className="send-btn" onClick={handleSend}><i className="fas fa-paper-plane"></i></button>
          </div>
        </div>
      </div>
    </div>
  );
}
