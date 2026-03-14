import { createContext, useContext, useState, useCallback } from 'react';

const ToastContext = createContext(null);

let toastId = 0;

export const ToastProvider = ({ children }) => {
  const [toasts, setToasts] = useState([]);

  const addToast = useCallback((message, type = 'success', duration = 3500) => {
    const id = ++toastId;
    setToasts(t => [...t, { id, message, type }]);
    setTimeout(() => setToasts(t => t.filter(x => x.id !== id)), duration);
  }, []);

  const toast = {
    success: (msg) => addToast(msg, 'success'),
    error:   (msg) => addToast(msg, 'error'),
    warn:    (msg) => addToast(msg, 'warn'),
  };

  const colors = {
    success: { bg:'rgba(92,240,212,0.12)', border:'rgba(92,240,212,0.3)', color:'var(--accent3)', icon:'✓' },
    error:   { bg:'rgba(255,92,92,0.12)',  border:'rgba(255,92,92,0.3)',  color:'var(--accent2)', icon:'✕' },
    warn:    { bg:'rgba(232,255,71,0.12)', border:'rgba(232,255,71,0.3)', color:'var(--accent)',  icon:'⚠' },
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      {/* Toast container */}
      <div style={{ position:'fixed', bottom:24, right:24, zIndex:9999, display:'flex', flexDirection:'column', gap:10 }}>
        {toasts.map(t => {
          const c = colors[t.type];
          return (
            <div key={t.id} style={{
              background: c.bg, border: `1px solid ${c.border}`, color: c.color,
              padding: '12px 18px', borderRadius: 10, fontFamily: 'var(--font-body)',
              fontSize: 13, fontWeight: 500, display: 'flex', alignItems: 'center', gap: 10,
              boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
              animation: 'fadeIn 0.2s ease',
              minWidth: 260, maxWidth: 380,
            }}>
              <span style={{ fontFamily:'var(--font-mono)', fontSize:14 }}>{c.icon}</span>
              {t.message}
            </div>
          );
        })}
      </div>
      <style>{`@keyframes fadeIn { from { opacity:0; transform:translateY(8px); } to { opacity:1; transform:translateY(0); } }`}</style>
    </ToastContext.Provider>
  );
};

export const useToast = () => useContext(ToastContext);
