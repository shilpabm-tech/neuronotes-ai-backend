"use client";

import { useEffect, useRef, useState } from "react";
import { useAppContext } from "@/context/AppContext";

const defaultKeywords = ['AI', 'Machine Learning', 'Strategy', 'Productivity', 'Systems', 'Innovation', 'Data', 'Learning', 'Growth', 'Ideas', 'Design', 'Code', 'Future', 'Vision', 'Execution'];

export function GraphPanel() {
  const { activePanel, notes, addToast } = useAppContext();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const [hasGraph, setHasGraph] = useState(false);
  const animFrameRef = useRef<number | null>(null);

  const extractKeywords = () => {
    const allText = notes.map(n => n.title + ' ' + n.content).join(' ');
    const stopwords = new Set(['the','a','an','is','in','on','at','to','for','of','and','or','but','with','this','that','are','was','be','have','it','not','from','by','as','you','we','can','will','your','our','its']);
    const words = allText.toLowerCase().replace(/[^a-z\s]/g, '').split(/\s+/)
      .filter(w => w.length > 3 && !stopwords.has(w));
    const freq: Record<string, number> = {};
    words.forEach(w => freq[w] = (freq[w] || 0) + 1);
    const sorted = Object.entries(freq).sort((a, b) => b[1] - a[1]);
    const keywords = sorted.slice(0, 12).map(([w]) => w.charAt(0).toUpperCase() + w.slice(1));
    return keywords.length >= 5 ? keywords : defaultKeywords.slice(0, 12);
  };

  const generateGraph = () => {
    setHasGraph(true);
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;

    canvas.width = wrap.clientWidth;
    canvas.height = wrap.clientHeight;
    const W = canvas.width, H = canvas.height;

    const keywords = extractKeywords();
    const graphNodes = keywords.map((kw, i) => {
      const angle = (i / keywords.length) * Math.PI * 2;
      const radius = Math.min(W, H) * 0.32;
      const cx = W / 2 + (i === 0 ? 0 : Math.cos(angle) * radius * (0.6 + Math.random() * 0.4));
      const cy = H / 2 + (i === 0 ? 0 : Math.sin(angle) * radius * (0.6 + Math.random() * 0.4));
      return {
        id: i, label: kw,
        x: cx, y: cy,
        vx: (Math.random() - 0.5) * 0.5,
        vy: (Math.random() - 0.5) * 0.5,
        r: 20 + Math.random() * 14,
        color: ['#3b82f6', '#a855f7', '#22d3ee', '#10b981', '#f59e0b', '#ec4899'][i % 6],
        highlighted: false, selected: false
      };
    });

    const graphEdges: { a: number; b: number; strength: number }[] = [];
    for (let i = 0; i < graphNodes.length; i++) {
      const connections = 1 + Math.floor(Math.random() * 3);
      for (let c = 0; c < connections; c++) {
        const target = Math.floor(Math.random() * graphNodes.length);
        if (target !== i && !graphEdges.find(e => (e.a === i && e.b === target) || (e.a === target && e.b === i))) {
          graphEdges.push({ a: i, b: target, strength: 0.3 + Math.random() * 0.7 });
        }
      }
    }

    canvas.onclick = (e) => {
      const rect = canvas.getBoundingClientRect();
      const mx = e.clientX - rect.left, my = e.clientY - rect.top;
      graphNodes.forEach(n => n.selected = false);
      const hit = graphNodes.find(n => Math.hypot(n.x - mx, n.y - my) < n.r + 8);
      if (hit) {
        hit.selected = true;
        graphNodes.forEach(n => n.highlighted = graphEdges.some(edge => (edge.a === hit.id && edge.b === n.id) || (edge.b === hit.id && edge.a === n.id)));
        hit.highlighted = true;
        addToast('Node: ' + hit.label, 'info');
      } else {
        graphNodes.forEach(n => n.highlighted = false);
      }
    };

    if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    let t = 0;

    const frame = () => {
      t += 0.01;
      ctx.clearRect(0, 0, W, H);

      graphNodes.forEach(n => {
        n.x += n.vx; n.y += n.vy;
        if (n.x < n.r || n.x > W - n.r) n.vx *= -1;
        if (n.y < n.r || n.y > H - n.r) n.vy *= -1;
        n.x = Math.max(n.r, Math.min(W - n.r, n.x));
        n.y = Math.max(n.r, Math.min(H - n.r, n.y));
      });

      graphEdges.forEach(edge => {
        const a = graphNodes[edge.a], b = graphNodes[edge.b];
        const selected = a.selected || b.selected;
        const highlighted = a.highlighted && b.highlighted;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = highlighted ? 'rgba(96,165,250,0.7)' : selected ? 'rgba(96,165,250,0.4)' : 'rgba(96,165,250,0.12)';
        ctx.lineWidth = highlighted ? 2 : 1;
        ctx.stroke();

        if (highlighted) {
          const progress = (t % 2) / 2;
          const px = a.x + (b.x - a.x) * progress;
          const py = a.y + (b.y - a.y) * progress;
          ctx.beginPath();
          ctx.arc(px, py, 3, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(96,165,250,0.9)';
          ctx.fill();
        }
      });

      graphNodes.forEach(n => {
        const pulse = Math.sin(t * 2 + n.id) * 0.1;
        const r = n.r * (1 + pulse * 0.05);
        const opacity = n.highlighted ? 1 : graphNodes.some(x => x.selected) ? 0.4 : 0.85;

        const grd = ctx.createRadialGradient(n.x, n.y, 0, n.x, n.y, r * 2.5);
        grd.addColorStop(0, n.color + '40');
        grd.addColorStop(1, 'transparent');
        ctx.beginPath(); ctx.arc(n.x, n.y, r * 2.5, 0, Math.PI * 2);
        ctx.fillStyle = grd; ctx.fill();

        ctx.beginPath(); ctx.arc(n.x, n.y, r, 0, Math.PI * 2);
        ctx.fillStyle = n.color + (Math.round(opacity * 255).toString(16).padStart(2, '0'));
        ctx.fill();
        if (n.selected) { ctx.strokeStyle = '#fff'; ctx.lineWidth = 2; ctx.stroke(); }

        ctx.fillStyle = `rgba(240,244,255,${opacity})`;
        ctx.font = `${n.selected ? 'bold ' : ''}${11 + (n.highlighted ? 1 : 0)}px var(--font-dm-sans)`;
        ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
        ctx.fillText(n.label, n.x, n.y);
      });

      animFrameRef.current = requestAnimationFrame(frame);
    };
    frame();
  };

  const clearGraph = () => {
    setHasGraph(false);
    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }
    const canvas = canvasRef.current;
    if (canvas) {
      const ctx = canvas.getContext('2d');
      if (ctx) ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
  };

  useEffect(() => {
    if (activePanel === 'graph' && !hasGraph) {
      // Auto-generate on first view
      setTimeout(() => generateGraph(), 300);
    }
    return () => {
      if (animFrameRef.current) {
        cancelAnimationFrame(animFrameRef.current);
        animFrameRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [activePanel]);

  if (activePanel !== 'graph') return null;

  return (
    <div className="panel active" id="panel-graph">
      <div className="section-header">
        <div className="section-title">Idea Graph</div>
        <div className="section-sub">Visual neural network of your ideas and concepts</div>
      </div>
      <div className="graph-controls" style={{ display: 'flex', gap: 8, marginBottom: 14 }}>
        <button className="btn btn-ghost btn-sm" onClick={generateGraph}><i className="fas fa-sync-alt"></i> Regenerate</button>
        <button className="btn btn-ghost btn-sm" onClick={clearGraph}><i className="fas fa-trash"></i> Clear</button>
        <span style={{ fontSize: 12, color: 'var(--text-muted)', marginLeft: 8 }}>Click nodes to explore connections</span>
      </div>
      <div id="graph-canvas-wrap" ref={wrapRef}>
        <canvas id="graph-canvas" ref={canvasRef} style={{ width: '100%', height: '100%', display: 'block' }}></canvas>
        {!hasGraph && (
          <div id="graph-empty" className="empty-state" style={{ position: 'absolute', inset: 0 }}>
            <div className="empty-icon">🕸️</div>
            <div className="empty-title">No Ideas Yet</div>
            <div className="empty-desc">Add notes to see your ideas visualized as a neural graph.</div>
            <button className="btn btn-primary" onClick={generateGraph}><i className="fas fa-magic"></i> Generate Demo Graph</button>
          </div>
        )}
      </div>
    </div>
  );
}
