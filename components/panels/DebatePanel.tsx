"use client";

import { useState } from "react";
import { useAppContext } from "@/context/AppContext";

const debateTemplates = {
  for: [
    'Enables greater work-life balance and personal autonomy',
    'Eliminates unproductive commute time — avg 52 min/day reclaimed',
    'Access to global talent pool without geographic restrictions',
    'Research shows 13% productivity increase in focused work',
    'Reduces office overhead costs significantly for companies',
    'Environmental impact: fewer cars = lower carbon footprint'
  ],
  against: [
    'Collaboration and creative friction happen best in-person',
    'Junior employees lose mentorship and osmotic learning',
    'Home environments create blurred work-life psychological boundaries',
    'Harder to build trust and company culture virtually',
    'Surveillance and accountability gaps create management challenges',
    'Social isolation increases reported loneliness by 29%'
  ]
};

interface DebateResult {
  forPts: string[];
  agPts: string[];
  target: string;
}

export function DebatePanel() {
  const { activePanel, addActivity, incrementQuery, addToast } = useAppContext();
  
  const [topic, setTopic] = useState("Remote Work vs Office Work");
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [result, setResult] = useState<DebateResult | null>(null);

  if (activePanel !== 'debate') return null;

  const runDebate = () => {
    setState('loading');
    const target = topic || 'Remote Work vs Office Work';
    addActivity(`Debate started: "${target}"`);
    incrementQuery();

    setTimeout(() => {
      const forPts = [...debateTemplates.for].sort(() => Math.random() - 0.5).slice(0, 4);
      const agPts = [...debateTemplates.against].sort(() => Math.random() - 0.5).slice(0, 4);
      setResult({ forPts, agPts, target });
      setState('done');
      addToast('Debate generated', 'success');
    }, 2000);
  };

  return (
    <div className="panel active" id="panel-debate">
      <div className="section-header">
        <div className="section-title">Debate Mode</div>
        <div className="section-sub">AI generates both sides of any argument</div>
      </div>
      
      <div className="decision-inputs" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 600 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Debate Topic</div>
          <input className="input-field" placeholder="e.g. Remote Work vs Office Work" value={topic} onChange={e => setTopic(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={runDebate} style={{ alignSelf: 'flex-start' }}>
          <i className="fas fa-gavel"></i> Start Debate
        </button>
      </div>

      <div id="debate-output" style={{ marginTop: 20 }}>
        {state === 'loading' && <div className="typing-dots" style={{ padding: '20px 0' }}><div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div></div>}
        
        {state === 'done' && result && (
          <>
            <div className="debate-split fade-in">
              <div className="debate-card for-card">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12, color: 'var(--green)' }}>
                  <i className="fas fa-thumbs-up"></i> FOR
                </div>
                <div style={{ fontFamily: 'var(--font-syne)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{result.target.split(' vs ')[0] || result.target}</div>
                {result.forPts.map((p: string, i: number) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8 }}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1, background: 'rgba(16,185,129,0.15)', color: 'var(--green)' }}>{i + 1}</div>
                    <div>{p}</div>
                  </div>
                ))}
              </div>
              <div className="debate-card against-card">
                <div style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontSize: 11, fontWeight: 700, letterSpacing: '0.08em', textTransform: 'uppercase', marginBottom: 12, color: '#ef4444' }}>
                  <i className="fas fa-thumbs-down"></i> AGAINST
                </div>
                <div style={{ fontFamily: 'var(--font-syne)', fontSize: 14, fontWeight: 700, marginBottom: 14 }}>{result.target.split(' vs ')[1] || 'Opposition'}</div>
                {result.agPts.map((p: string, i: number) => (
                  <div key={i} style={{ display: 'flex', gap: 8, alignItems: 'flex-start', fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.5, marginBottom: 8 }}>
                    <div style={{ width: 18, height: 18, borderRadius: '50%', fontSize: 10, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0, marginTop: 1, background: 'rgba(239,68,68,0.15)', color: '#ef4444' }}>{i + 1}</div>
                    <div>{p}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="conclusion-card fade-in" style={{ animationDelay: '0.3s' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div className="ai-icon ai-icon-purple"><i className="fas fa-balance-scale"></i></div>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>Balanced Conclusion</div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                The debate around <strong style={{ color: 'var(--text-primary)' }}>&quot;{result.target}&quot;</strong> reveals a classic 
                tension between individual optimization and collective coordination. Neither extreme is universally correct — 
                the optimal solution is context-dependent and likely a hybrid. High-trust, high-skill teams may thrive 
                in distributed models. Teams in early formation or complex creative work benefit from physical proximity. 
                The future likely belongs to organizations that master asynchronous collaboration while preserving 
                synchronous moments for the work that truly requires presence.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
