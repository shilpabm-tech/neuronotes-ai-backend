"use client";

import { useAppContext } from "@/context/AppContext";
import { PANEL_TITLES } from "@/lib/utils";

export function Topbar() {
  const { activePanel, setActivePanel, createNote, sidebarOpen, setSidebarOpen } = useAppContext();

  return (
    <>
      <button 
        id="sidebar-toggle" 
        onClick={() => setSidebarOpen(!sidebarOpen)}
      >
        <i className="fas fa-bars"></i>
      </button>

      <div id="topbar">
        <div className="topbar-title">{PANEL_TITLES[activePanel] || activePanel}</div>
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
          <button className="btn btn-ghost btn-sm" onClick={() => setActivePanel('analytics')}>
            <i className="fas fa-chart-bar"></i> Analytics
          </button>
          <button className="btn btn-primary btn-sm" onClick={createNote}>
            <i className="fas fa-plus"></i> New Note
          </button>
        </div>
      </div>
    </>
  );
}
