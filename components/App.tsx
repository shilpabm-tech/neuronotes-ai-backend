"use client";

import { AppProvider } from "@/context/AppContext";
import { LoadingScreen } from "@/components/LoadingScreen";
import { ParticleCanvas } from "@/components/ParticleCanvas";
import { AmbientBlobs } from "@/components/AmbientBlobs";
import { Sidebar } from "@/components/Sidebar";
import { Topbar } from "@/components/Topbar";
import { ToastContainer } from "@/components/ToastContainer";
import { AiOrb } from "@/components/AiOrb";

// Panels
import { NotesPanel } from "@/components/panels/NotesPanel";
import { ChatPanel } from "@/components/panels/ChatPanel";
import { GraphPanel } from "@/components/panels/GraphPanel";
import { DecisionPanel } from "@/components/panels/DecisionPanel";
import { SimulatorPanel } from "@/components/panels/SimulatorPanel";
import { DebatePanel } from "@/components/panels/DebatePanel";
import { AnalyticsPanel } from "@/components/panels/AnalyticsPanel";

export function App() {
  return (
    <AppProvider>
      <LoadingScreen />
      <ParticleCanvas />
      <AmbientBlobs />
      <ToastContainer />
      <AiOrb />
      
      <div id="app">
        <Sidebar />
        <div id="main" style={{ flex: 1, display: 'flex', flexDirection: 'column', overflow: 'hidden' }}>
          <Topbar />
          <div id="content-area" style={{ flex: 1, overflow: 'hidden', position: 'relative' }}>
            <NotesPanel />
            <ChatPanel />
            <GraphPanel />
            <DecisionPanel />
            <SimulatorPanel />
            <DebatePanel />
            <AnalyticsPanel />
          </div>
        </div>
      </div>
    </AppProvider>
  );
}
