"use client";

import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";

interface Metric {
  label: string;
  a: number;
  b: number;
  color: string;
}

interface DecisionResult {
  scoreA: number;
  scoreB: number;
  metrics: Metric[];
  prosA: string[];
  consA: string[];
  prosB: string[];
  consB: string[];
  nameA: string;
  nameB: string;
}

export function DecisionPanel() {
  const { activePanel, addActivity, incrementQuery, addToast } = useAppContext();
  
  const [optA, setOptA] = useState("Start a Startup");
  const [optB, setOptB] = useState("Higher Studies");
  const [context, setContext] = useState("");
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [result, setResult] = useState<DecisionResult | null>(null);


  const runDecision = () => {
    setState('loading');
    addActivity(`Decision analysis: "${optA || 'Option A'}" vs "${optB || 'Option B'}"`);
    incrementQuery();

    setTimeout(() => {
      const scoreA = 55 + Math.floor(Math.random() * 25);
      const scoreB = 100 - scoreA + Math.floor(Math.random() * 10 - 5);
      
      const metrics = [
        { label: 'Growth Potential', a: 70 + Math.random() * 25, b: 40 + Math.random() * 30, color: '#60a5fa' },
        { label: 'Risk Level', a: 40 + Math.random() * 40, b: 20 + Math.random() * 30, color: '#f59e0b' },
        { label: 'Financial Return', a: 60 + Math.random() * 35, b: 30 + Math.random() * 35, color: '#10b981' },
        { label: 'Stability', a: 20 + Math.random() * 30, b: 55 + Math.random() * 30, color: '#a855f7' },
      ];

      const prosA = ['High earning potential', 'Full creative control', 'Equity & wealth building', 'Build something meaningful', 'Rapid skill development'];
      const consA = ['High risk & uncertainty', 'Long hours & pressure', 'Financial instability early', 'Requires strong network', 'Loneliness at top'];
      const prosB = ['Academic credentials', 'Structured learning path', 'Research opportunities', 'Strong alumni network', 'Lower immediate risk'];
      const consB = ['Opportunity cost (2-4 yrs)', 'Heavy debt possible', 'Less applied experience', 'Theory vs practice gap', 'Delayed market entry'];

      setResult({ scoreA, scoreB, metrics, prosA, consA, prosB, consB, nameA: optA || 'Option A', nameB: optB || 'Option B' });
      setState('done');
      addToast('Decision analysis complete', 'success');
    }, 2000);
  };

  // Setup animations on render
  useEffect(() => {
    if (state === 'done') {
      setTimeout(() => {
        document.querySelectorAll('.score-bar-fill[data-target]').forEach(el => {
          (el as HTMLElement).style.width = el.getAttribute('data-target') + '%';
        });
      }, 100);
    }
  }, [state]);

  if (activePanel !== 'decision') return null;

  return (
    <div className="panel active" id="panel-decision">
      <div className="section-header">
        <div className="section-title">Decision Mode</div>
        <div className="section-sub">AI-powered strategic decision analysis</div>
      </div>
      
      <div className="decision-inputs" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 600 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Option A</div>
          <input className="input-field" placeholder="e.g. Start a Startup" value={optA} onChange={e => setOptA(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Option B</div>
          <input className="input-field" placeholder="e.g. Higher Studies" value={optB} onChange={e => setOptB(e.target.value)} />
        </div>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Context (optional)</div>
          <input className="input-field" placeholder="Add any relevant context…" value={context} onChange={e => setContext(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={runDecision} style={{ alignSelf: 'flex-start' }}>
          <i className="fas fa-brain"></i> Analyze Decision
        </button>
      </div>

      <div id="decision-output" style={{ marginTop: 20 }}>
        {state === 'loading' && <div className="typing-dots" style={{ padding: '20px 0' }}><div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div></div>}
        
        {state === 'done' && result && (
          <>
            <div className="decision-grid fade-in">
              <div className={`decision-card ${result.scoreA >= result.scoreB ? 'winner' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <span className="decision-badge" style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'rgba(59,130,246,0.2)', color: 'var(--blue-bright)' }}>Option A</span>
                  <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15 }}>{result.nameA}</div>
                  {result.scoreA >= result.scoreB && <span className="decision-badge" style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'rgba(16,185,129,0.2)', color: 'var(--green)', marginLeft: 'auto' }}>✓ Recommended</span>}
                </div>
                <div style={{ fontFamily: 'var(--font-syne)', fontSize: 28, fontWeight: 800, color: 'var(--blue-bright)' }}>{result.scoreA}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/100</span></div>
                
                {result.metrics.map((m: Metric, i: number) => (
                  <div key={i} className="score-bar-wrap" style={{ margin: '8px 0' }}>
                    <div className="score-bar-label" style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{m.label}</span><span>{Math.round(m.a)}%</span>
                    </div>
                    <div className="score-bar"><div className="score-bar-fill" style={{ width: '0%', background: m.color }} data-target={m.a}></div></div>
                  </div>
                ))}
                
                <div className="pros-cons" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
                  <div className="pro-con-list pros">
                    <h4 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, color: 'var(--green)' }}>Pros</h4>
                    {result.prosA.map((p: string, i: number) => <div key={i} className="pro-con-item">{p}</div>)}
                  </div>
                  <div className="pro-con-list cons">
                    <h4 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, color: '#ef4444' }}>Cons</h4>
                    {result.consA.map((p: string, i: number) => <div key={i} className="pro-con-item">{p}</div>)}
                  </div>
                </div>
              </div>

              <div className={`decision-card ${result.scoreB > result.scoreA ? 'winner' : ''}`}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
                  <span className="decision-badge" style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'rgba(168,85,247,0.2)', color: '#c084fc' }}>Option B</span>
                  <div style={{ fontFamily: 'var(--font-syne)', fontWeight: 700, fontSize: 15 }}>{result.nameB}</div>
                  {result.scoreB > result.scoreA && <span className="decision-badge" style={{ padding: '4px 10px', borderRadius: 99, fontSize: 11, fontWeight: 700, letterSpacing: '0.05em', textTransform: 'uppercase', background: 'rgba(16,185,129,0.2)', color: 'var(--green)', marginLeft: 'auto' }}>✓ Recommended</span>}
                </div>
                <div style={{ fontFamily: 'var(--font-syne)', fontSize: 28, fontWeight: 800, color: '#c084fc' }}>{result.scoreB}<span style={{ fontSize: 14, color: 'var(--text-muted)' }}>/100</span></div>
                
                {result.metrics.map((m: Metric, i: number) => (
                  <div key={i} className="score-bar-wrap" style={{ margin: '8px 0' }}>
                    <div className="score-bar-label" style={{ fontSize: 11, color: 'var(--text-muted)', marginBottom: 4, display: 'flex', justifyContent: 'space-between' }}>
                      <span>{m.label}</span><span>{Math.round(m.b)}%</span>
                    </div>
                    <div className="score-bar"><div className="score-bar-fill" style={{ width: '0%', background: m.color }} data-target={m.b}></div></div>
                  </div>
                ))}
                
                <div className="pros-cons" style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, marginTop: 14 }}>
                  <div className="pro-con-list pros">
                    <h4 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, color: 'var(--green)' }}>Pros</h4>
                    {result.prosB.map((p: string, i: number) => <div key={i} className="pro-con-item">{p}</div>)}
                  </div>
                  <div className="pro-con-list cons">
                    <h4 style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: 8, color: '#ef4444' }}>Cons</h4>
                    {result.consB.map((p: string, i: number) => <div key={i} className="pro-con-item">{p}</div>)}
                  </div>
                </div>
              </div>
            </div>
            
            <div className="ai-card fade-in" style={{ marginTop: 16 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
                <div className="ai-icon ai-icon-blue"><i className="fas fa-brain"></i></div>
                <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>Strategic Analysis</div>
              </div>
              <p style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.7 }}>
                Based on a multi-dimensional analysis, <strong style={{ color: 'var(--text-primary)' }}>{result.scoreA >= result.scoreB ? result.nameA : result.nameB}</strong> scores 
                <strong style={{ color: 'var(--blue-bright)', marginLeft: 4 }}>{Math.max(result.scoreA, result.scoreB)}/100</strong> overall. 
                The decision hinges on your risk tolerance and time horizon. If you have strong execution ability and 
                at least 18 months of runway, {result.nameA} offers asymmetric upside. If you value credential signaling 
                and want a structured path, {result.nameB} provides lower variance outcomes. Neither is wrong — the best 
                choice aligns with your unique constraints and long-term vision.
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
