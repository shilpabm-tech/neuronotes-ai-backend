"use client";

import { useState, useEffect } from "react";
import { useAppContext } from "@/context/AppContext";

const simulatorScenarios = [
  {
    period: '1 Month', color: '#60a5fa', dot: '#3b82f6',
    growth: 25,
    title: (d: string) => `Foundation Phase: ${d}`,
    desc: 'You commit to consistent daily practice. Resources are researched and curated. The learning curve is steep but manageable. First results start to appear — small wins that compound your motivation.',
    tags: ['Daily Practice', 'Resource Gathering', 'Community Joined', 'First Milestone']
  },
  {
    period: '6 Months', color: '#c084fc', dot: '#a855f7',
    growth: 65,
    title: (d: string) => `Growth Inflection: ${d} → Real Results`,
    desc: 'Skills crystallize into genuine capability. You can solve real problems and create tangible output. Your network has expanded significantly. Opportunities you couldn\'t see before start appearing naturally.',
    tags: ['Portfolio Built', 'Network Expanded', 'First Opportunity', 'Skill Compound']
  },
  {
    period: '1 Year', color: '#34d399', dot: '#10b981',
    growth: 92,
    title: (d: string) => `Mastery Horizon: ${d} → High Impact`,
    desc: 'You are now in the top 10% of practitioners in this space. Doors open that were previously invisible. Income potential has shifted materially. You are considered an expert by peers. The decision to start is now one of your best choices.',
    tags: ['Expert Status', 'Income +50%', 'Speaking Invited', 'Mentorship Role', 'New Category']
  }
];

export function SimulatorPanel() {
  const { activePanel, addActivity, incrementQuery, addToast } = useAppContext();

  const [decision, setDecision] = useState("Learn AI & Machine Learning");
  const [state, setState] = useState<'idle' | 'loading' | 'done'>('idle');
  const [activeDecision, setActiveDecision] = useState("");

  const runSimulator = () => {
    setState('loading');
    const target = decision || 'Your Goal';
    setActiveDecision(target);
    addActivity(`Future simulated: "${target}"`);
    incrementQuery();

    setTimeout(() => {
      setState('done');
      addToast('Future simulated!', 'success');
    }, 2200);
  };

  useEffect(() => {
    if (state === 'done') {
      setTimeout(() => {
        document.querySelectorAll('.growth-fill[data-target]').forEach(el => {
          (el as HTMLElement).style.width = el.getAttribute('data-target') + '%';
        });
      }, 300);
    }
  }, [state]);

  if (activePanel !== 'simulator') return null;

  return (
    <div className="panel active" id="panel-simulator">
      <div className="section-header">
        <div className="section-title">Future Simulator</div>
        <div className="section-sub">AI-powered life trajectory prediction</div>
      </div>

      <div className="decision-inputs" style={{ display: 'flex', flexDirection: 'column', gap: 12, maxWidth: 600 }}>
        <div>
          <div style={{ fontSize: 12, color: 'var(--text-muted)', marginBottom: 4, fontWeight: 500 }}>Your Decision or Goal</div>
          <input className="input-field" placeholder="e.g. Learn AI & Machine Learning" value={decision} onChange={e => setDecision(e.target.value)} />
        </div>
        <button className="btn btn-primary" onClick={runSimulator} style={{ alignSelf: 'flex-start' }}>
          <i className="fas fa-rocket"></i> Simulate Future
        </button>
      </div>

      <div id="simulator-output" style={{ marginTop: 20 }}>
        {state === 'loading' && <div className="typing-dots" style={{ padding: '20px 0' }}><div className="typing-dot"></div><div className="typing-dot"></div><div className="typing-dot"></div></div>}

        {state === 'done' && (
          <>
            <div style={{ fontFamily: 'var(--font-syne)', fontSize: 16, fontWeight: 700, marginBottom: 16 }}>
              Trajectory: <span style={{ background: 'linear-gradient(135deg,#60a5fa,#a855f7)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{activeDecision}</span>
            </div>
            <div className="timeline">
              {simulatorScenarios.map((s, i) => (
                <div key={i} className="timeline-item slide-up" style={{ animationDelay: `${i * 0.2}s` }}>
                  <div className="timeline-dot" style={{ color: s.dot, background: s.dot }}></div>
                  <div className="timeline-card">
                    <div style={{ fontFamily: 'var(--font-mono)', fontSize: 11, fontWeight: 600, letterSpacing: '0.1em', textTransform: 'uppercase', marginBottom: 6, color: s.color }}>{s.period}</div>
                    <div style={{ fontFamily: 'var(--font-syne)', fontSize: 16, fontWeight: 700, marginBottom: 8, letterSpacing: '-0.3px' }}>{s.title(activeDecision)}</div>
                    <div style={{ fontSize: 13, color: 'var(--text-secondary)', lineHeight: 1.6 }}>{s.desc}</div>
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, marginTop: 10 }}>
                      {s.tags.map((t, idx) => <span key={idx} style={{ fontSize: 11, padding: '3px 8px', borderRadius: 99, background: 'var(--bg-glass)', border: '1px solid var(--border)', color: 'var(--text-secondary)' }}>{t}</span>)}
                    </div>
                    <div className="growth-bar">
                      <div className="growth-fill" style={{ width: '0%', background: `linear-gradient(90deg,${s.dot},${s.color})` }} data-target={s.growth}></div>
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>Progress trajectory: {s.growth}%</div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
