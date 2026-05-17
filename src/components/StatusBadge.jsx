const cfg = {
  Pending:      { bg: '#fef2f2', color: '#dc2626', border: '#fecaca', dot: '#ef4444' },
  'In Progress': { bg: '#fffbeb', color: '#d97706', border: '#fde68a', dot: '#f59e0b' },
  Resolved:     { bg: '#f0fdf4', color: '#16a34a', border: '#bbf7d0', dot: '#22c55e' },
};

export default function StatusBadge({ status }) {
  const c = cfg[status] || cfg.Pending;
  return (
    <span style={{
      display: 'inline-flex', alignItems: 'center', gap: 5,
      padding: '4px 10px', borderRadius: 20,
      background: c.bg, color: c.color, border: `1px solid ${c.border}`,
      fontSize: 11, fontWeight: 700, letterSpacing: '0.03em', whiteSpace: 'nowrap'
    }}>
      <span style={{ width: 6, height: 6, borderRadius: '50%', background: c.dot, flexShrink: 0 }} />
      {status}
    </span>
  );
}
