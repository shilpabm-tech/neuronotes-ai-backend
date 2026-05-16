"use client";

import { useEffect, useState } from "react";
import { useAppContext } from "@/context/AppContext";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  Title,
  Tooltip,
  Legend,
  RadialLinearScale,
  PointElement,
  LineElement,
  Filler
} from 'chart.js';
// @ts-expect-error react-chartjs-2 TS resolution bug
import { Bar, Radar } from 'react-chartjs-2';
import { wordCount } from "@/lib/utils";

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
  RadialLinearScale, PointElement, LineElement, Filler
);

export function AnalyticsPanel() {
  const { activePanel, notes, queryCount, activityLog } = useAppContext();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    setMounted(true);
  }, []);

  if (activePanel !== 'analytics' || !mounted) return null;

  const totalWords = notes.reduce((acc, n) => acc + wordCount(n.content), 0);
  const formattedWords = totalWords > 999 ? (totalWords / 1000).toFixed(1) + 'k' : totalWords;

  const barData = {
    labels: ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'],
    datasets: [{
      data: [3, 5, 2, 8, 4, 6, 3],
      backgroundColor: 'rgba(59,130,246,0.4)',
      borderColor: '#3b82f6',
      borderWidth: 1,
      borderRadius: 4,
    }]
  };

  const barOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      x: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,244,255,0.4)', font: { size: 10 } } },
      y: { grid: { color: 'rgba(255,255,255,0.04)' }, ticks: { color: 'rgba(240,244,255,0.4)', font: { size: 10 } } }
    }
  };

  const radarData = {
    labels: ['Writing', 'Analysis', 'Strategy', 'Research', 'Creativity'],
    datasets: [{
      data: [75, 60, 80, 55, 70],
      backgroundColor: 'rgba(168,85,247,0.2)',
      borderColor: '#a855f7',
      borderWidth: 2,
      pointBackgroundColor: '#a855f7',
      pointRadius: 3,
    }]
  };

  const radarOptions = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: { legend: { display: false } },
    scales: {
      r: {
        grid: { color: 'rgba(255,255,255,0.06)' },
        ticks: { display: false },
        pointLabels: { color: 'rgba(240,244,255,0.5)', font: { size: 10 } }
      }
    }
  };

  return (
    <div className="panel active" id="panel-analytics">
      <div className="section-header">
        <div className="section-title">Analytics Dashboard</div>
        <div className="section-sub">Your productivity insights at a glance</div>
      </div>
      
      <div className="stats-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
        <div className="stat-card slide-up" data-delay="1" style={{ '--glow-color': 'rgba(59,130,246,0.08)' } as React.CSSProperties}>
          <div className="stat-card-value" style={{ background: 'linear-gradient(135deg,#60a5fa,#3b82f6)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{notes.length}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Notes</div>
          <div className="stat-card-change change-up"><i className="fas fa-arrow-up" style={{ fontSize: 9 }}></i> Active</div>
        </div>
        <div className="stat-card slide-up" data-delay="2" style={{ '--glow-color': 'rgba(168,85,247,0.08)' } as React.CSSProperties}>
          <div className="stat-card-value" style={{ background: 'linear-gradient(135deg,#c084fc,#a855f7)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{formattedWords}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Total Words</div>
          <div className="stat-card-change change-up"><i className="fas fa-arrow-up" style={{ fontSize: 9 }}></i> Growing</div>
        </div>
        <div className="stat-card slide-up" data-delay="3" style={{ '--glow-color': 'rgba(34,211,238,0.08)' } as React.CSSProperties}>
          <div className="stat-card-value" style={{ background: 'linear-gradient(135deg,#67e8f9,#22d3ee)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>{queryCount}</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>AI Queries</div>
          <div className="stat-card-change change-up"><i className="fas fa-arrow-up" style={{ fontSize: 9 }}></i> This session</div>
        </div>
        <div className="stat-card slide-up" data-delay="4" style={{ '--glow-color': 'rgba(16,185,129,0.08)' } as React.CSSProperties}>
          <div className="stat-card-value" style={{ background: 'linear-gradient(135deg,#34d399,#10b981)', WebkitBackgroundClip: 'text', backgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>1</div>
          <div style={{ fontSize: 12, color: 'var(--text-secondary)' }}>Day Streak</div>
          <div className="stat-card-change change-up"><i className="fas fa-fire" style={{ fontSize: 9 }}></i> Keep it up!</div>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: window.innerWidth < 600 ? '1fr' : '1fr 1fr', gap: 16, marginTop: 4 }}>
        <div className="ai-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div className="ai-icon ai-icon-blue"><i className="fas fa-chart-bar"></i></div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>Weekly Activity</div>
          </div>
          <div style={{ height: 160 }}>
            <Bar data={barData} options={barOptions} />
          </div>
        </div>
        <div className="ai-card">
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
            <div className="ai-icon ai-icon-purple"><i className="fas fa-spider"></i></div>
            <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>Skill Distribution</div>
          </div>
          <div style={{ height: 160 }}>
            <Radar data={radarData} options={radarOptions} />
          </div>
        </div>
      </div>

      <div className="ai-card" style={{ marginTop: 16 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12 }}>
          <div className="ai-icon ai-icon-cyan"><i className="fas fa-history"></i></div>
          <div style={{ fontSize: 13, fontWeight: 600, letterSpacing: '-0.2px' }}>AI Activity Timeline</div>
        </div>
        <div id="activity-timeline" style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
          {activityLog.length === 0 ? (
            <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>No activity yet. Start creating!</div>
          ) : (
            [...activityLog].reverse().slice(0, 8).map((item, idx) => (
              <div key={idx} style={{ display: 'flex', gap: 10, alignItems: 'center', fontSize: 12, color: 'var(--text-secondary)' }}>
                <i className="fas fa-circle" style={{ fontSize: 6, color: 'var(--blue-bright)', flexShrink: 0 }}></i>
                <span>{item.text}</span>
                <span style={{ marginLeft: 'auto', color: 'var(--text-muted)', fontFamily: 'var(--font-mono)', fontSize: 10 }}>{item.time}</span>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
