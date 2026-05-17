import { AlertTriangle } from 'lucide-react';

export default function ConfirmDialog({ title, message, onConfirm, onCancel }) {
  return (
    <div onClick={onCancel} style={{
      position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 16,
      fontFamily: 'Inter, sans-serif'
    }}>
      <div className="anim-fadeup" onClick={e => e.stopPropagation()} style={{
        background: '#fff', borderRadius: 20, padding: 28, maxWidth: 380, width: '100%',
        boxShadow: '0 24px 60px rgba(0,0,0,.2)'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 12 }}>
          <div style={{ background: '#fffbeb', borderRadius: 10, padding: 8 }}>
            <AlertTriangle size={20} color="#d97706" />
          </div>
          <h3 style={{ fontWeight: 700, fontSize: 16, color: '#111827' }}>{title}</h3>
        </div>
        <p style={{ fontSize: 14, color: '#6b7280', lineHeight: 1.6, marginBottom: 24 }}>{message}</p>
        <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
          <button onClick={onCancel} style={{
            padding: '9px 20px', borderRadius: 10, border: '1.5px solid #e5e7eb',
            background: '#fff', color: '#6b7280', fontWeight: 600, fontSize: 13, cursor: 'pointer',
            fontFamily: 'Inter, sans-serif', transition: 'background .15s'
          }}>Cancel</button>
          <button onClick={onConfirm} className="btn-primary" style={{ padding: '9px 20px' }}>Confirm</button>
        </div>
      </div>
    </div>
  );
}
