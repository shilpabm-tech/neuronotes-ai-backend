"use client";

import { useAppContext } from "@/context/AppContext";

export function AiOrb() {
  const { setActivePanel, addToast } = useAppContext();

  const handleOrbClick = () => {
    setActivePanel('chat');
    addToast('AI Assistant ready!', 'success');
    setTimeout(() => {
      document.getElementById('chat-input')?.focus();
    }, 100);
  };

  return (
    <div id="ai-orb" onClick={handleOrbClick} title="AI Assistant">
      ✦
    </div>
  );
}
