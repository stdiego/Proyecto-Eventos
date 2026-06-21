import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);
let idCounter = 0;

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const removeToast = useCallback((id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  }, []);

  const showToast = useCallback((message, type = 'info', duration = 3500) => {
    const id = ++idCounter;
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => removeToast(id), duration);
  }, [removeToast]);

  const toast = {
    success: (msg, dur) => showToast(msg, 'success', dur),
    error:   (msg, dur) => showToast(msg, 'error',   dur),
    info:    (msg, dur) => showToast(msg, 'info',    dur),
    warning: (msg, dur) => showToast(msg, 'warning', dur),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <ToastViewport toasts={toasts} onClose={removeToast} />
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast debe usarse dentro de ToastProvider');
  return ctx;
}

const ICONS  = { success: '✓', error: '✕', warning: '!', info: 'i' };
const COLORS = { success: '#0DBF7E', error: '#E53E3E', warning: '#D97706', info: '#3B82F6' };

function ToastViewport({ toasts, onClose }) {
  return (
    <div className="fixed top-5 right-5 z-[100] flex flex-col gap-2.5 w-[min(360px,calc(100vw-2.5rem))]">
      {toasts.map((t) => (
        <div
          key={t.id}
          role="alert"
          className="rounded-xl px-4 py-3.5 flex items-start gap-3 animate-toast-in text-white"
          style={{ background: COLORS[t.type], boxShadow: '0 12px 30px rgba(26,32,51,0.2)' }}
        >
          <span className="w-5 h-5 rounded-full flex items-center justify-center text-[11px] font-bold shrink-0 mt-0.5" style={{ background: 'rgba(255,255,255,0.25)' }}>
            {ICONS[t.type]}
          </span>
          <p className="text-sm font-medium leading-snug flex-1">{t.message}</p>
          <button onClick={() => onClose(t.id)} className="text-white/70 hover:text-white text-sm mt-0.5">✕</button>
        </div>
      ))}
    </div>
  );
}
