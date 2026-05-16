"use client";

import { useEffect, useState } from "react";

export function LoadingScreen() {
  const [visible, setVisible] = useState(true);

  useEffect(() => {
    const timer = setTimeout(() => {
      setVisible(false);
    }, 2000);
    return () => clearTimeout(timer);
  }, []);

  if (!visible) return null;

  return (
    <div
      id="loading-screen"
      style={{
        position: 'fixed', inset: 0, zIndex: 9999,
        background: 'var(--bg-void)',
        display: 'flex', flexDirection: 'column',
        alignItems: 'center', justifyContent: 'center',
        gap: '24px',
        transition: 'opacity 0.6s ease, visibility 0.6s ease',
      }}
    >
      <div className="loading-orb"></div>
      <div className="loading-text">Notebook LLM AI</div>
      <div style={{ fontSize: '13px', color: 'var(--text-muted)' }}>Initializing neural workspace…</div>
      <div className="loading-bar"><div className="loading-bar-fill"></div></div>
    </div>
  );
}
