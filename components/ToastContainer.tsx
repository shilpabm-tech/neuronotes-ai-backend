"use client";

import { useEffect } from "react";
import { useAppContext } from "@/context/AppContext";

export function ToastContainer() {
  const { toasts, removeToast } = useAppContext();

  // Auto-remove toasts after animation
  useEffect(() => {
    toasts.forEach(t => {
      // Find the element to add 'removing' class
      const el = document.getElementById(`toast-${t.id}`);
      if (el && !el.classList.contains('removing')) {
        setTimeout(() => {
          if (el) el.classList.add('removing');
          setTimeout(() => removeToast(t.id), 300);
        }, 2800);
      }
    });
  }, [toasts, removeToast]);

  return (
    <div id="toast-container" style={{ position: 'fixed', bottom: 24, right: 24, zIndex: 9000, display: 'flex', flexDirection: 'column', gap: 8 }}>
      {toasts.map(t => (
        <div key={t.id} id={`toast-${t.id}`} className={`toast toast-${t.type}`}>
          <i className={`fas ${t.type === 'success' ? 'fa-check-circle' : t.type === 'error' ? 'fa-exclamation-circle' : 'fa-info-circle'} toast-icon`}></i>
          <span>{t.msg}</span>
        </div>
      ))}
    </div>
  );
}
