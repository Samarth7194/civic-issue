import { useEffect, useState } from 'react';
import { CheckCircle, XCircle, X } from 'lucide-react';

export default function Toast({ message, type = 'success', onClose, duration = 4000 }) {
  const [exiting, setExiting] = useState(false);

  useEffect(() => {
    const t = setTimeout(() => { setExiting(true); setTimeout(onClose, 300); }, duration);
    return () => clearTimeout(t);
  }, [duration, onClose]);

  const close = () => { setExiting(true); setTimeout(onClose, 300); };
  const ok = type === 'success';

  return (
    <div className={exiting ? 'anim-slideOut' : 'anim-slideIn'} style={{
      position: 'fixed', top: 20, right: 20, zIndex: 100,
      display: 'flex', alignItems: 'flex-start', gap: 10,
      padding: '14px 16px', borderRadius: 14, maxWidth: 360, minWidth: 280,
      background: ok ? '#f0fdf4' : '#fef2f2',
      border: `1.5px solid ${ok ? '#86efac' : '#fca5a5'}`,
      boxShadow: `0 8px 32px ${ok ? 'rgba(22,163,74,.15)' : 'rgba(239,68,68,.15)'}`,
      fontFamily: 'Inter, sans-serif'
    }}>
      {ok ? <CheckCircle size={18} color="#16a34a" style={{ flexShrink: 0, marginTop: 1 }} />
           : <XCircle size={18} color="#dc2626" style={{ flexShrink: 0, marginTop: 1 }} />}
      <span style={{ flex: 1, fontSize: 13, fontWeight: 500, color: ok ? '#166534' : '#991b1b', lineHeight: 1.5 }}>{message}</span>
      <button onClick={close} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, color: ok ? '#86efac' : '#fca5a5', marginTop: 1 }}>
        <X size={16} />
      </button>
    </div>
  );
}
