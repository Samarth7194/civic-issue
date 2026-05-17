import { useState, useEffect } from 'react';
import Header from '../components/Header';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import ConfirmDialog from '../components/ConfirmDialog';
import { fetchAllIssues, updateIssueStatus } from '../services/googleSheets';
import {
  BarChart3, Clock, Loader2, CheckCircle, RefreshCw,
  Search, MapPin, User, Calendar, Tag, Image,
  Download, Printer, Hash, Filter, TrendingUp
} from 'lucide-react';

const STATUS_OPTIONS = ['Pending', 'In Progress', 'Resolved'];
const ISSUE_TYPES = ['All', 'Pothole', 'Garbage Dump', 'Broken Streetlight', 'Waterlogging', 'Damaged Road', 'Other'];

const STAT_CARDS = [
  { key: 'total',    label: 'Total Issues',  Icon: BarChart3,   grad: 'linear-gradient(135deg,#1d4ed8,#3b82f6)',  glow: 'rgba(59,130,246,.25)' },
  { key: 'pending',  label: 'Pending',       Icon: Clock,       grad: 'linear-gradient(135deg,#b91c1c,#ef4444)',  glow: 'rgba(239,68,68,.25)' },
  { key: 'progress', label: 'In Progress',   Icon: TrendingUp,  grad: 'linear-gradient(135deg,#b45309,#f59e0b)',  glow: 'rgba(245,158,11,.25)' },
  { key: 'resolved', label: 'Resolved',      Icon: CheckCircle, grad: 'linear-gradient(135deg,#065f46,#10b981)',  glow: 'rgba(16,185,129,.25)' },
];

export default function AdminDashboard() {
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [updating, setUpdating] = useState(null);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterType, setFilterType] = useState('');
  const [photoModal, setPhotoModal] = useState(null);
  const [lastUpdated, setLastUpdated] = useState('');
  const [confirm, setConfirm] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      setIssues((await fetchAllIssues()).reverse());
      setLastUpdated(new Date().toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }));
    } catch {
      setToast({ type: 'error', message: 'Cannot load issues. Make sure the sheet is shared publicly (Anyone with link can view).' });
    }
    setLoading(false);
  };

  useEffect(() => { load(); }, []);

  const handleStatusChange = (issue, newStatus) => {
    if (newStatus === issue.status) return;
    setConfirm({
      title: 'Update Status',
      message: `Change "${issue.issueType}" at "${issue.location}" from "${issue.status}" → "${newStatus}"?`,
      onConfirm: async () => {
        setConfirm(null); setUpdating(issue.id);
        try {
          await updateIssueStatus(issue.id, newStatus);
          setIssues(p => p.map(i => i.id === issue.id ? { ...i, status: newStatus } : i));
          setToast({ type: 'success', message: `Status updated to "${newStatus}"` });
        } catch {
          setToast({ type: 'error', message: 'Failed to update status. Please try again.' });
        }
        setUpdating(null);
      },
    });
  };

  const exportCSV = () => {
    const hdr = 'Ref ID,Type,Location,Description,Status,Submitted By,Date,Phone\n';
    const rows = filtered.map(i =>
      `"${i.referenceId}","${i.issueType}","${i.location}","${i.description.replace(/"/g,'""')}","${i.status}","${i.submittedBy}","${i.timestamp}","${i.userPhone}"`
    ).join('\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([hdr + rows], { type: 'text/csv' })), download: `pcmc_${new Date().toISOString().split('T')[0]}.csv` });
    a.click();
  };

  const q = search.toLowerCase();
  const filtered = issues.filter(i => {
    const match = !q || [i.location, i.issueType, i.submittedBy, i.description, i.referenceId].some(v => v.toLowerCase().includes(q));
    return match && (!filterStatus || i.status === filterStatus) && (!filterType || i.issueType === filterType);
  });

  const counts = {
    total: issues.length,
    pending: issues.filter(i => i.status === 'Pending').length,
    progress: issues.filter(i => i.status === 'In Progress').length,
    resolved: issues.filter(i => i.status === 'Resolved').length,
  };

  const chartData = ISSUE_TYPES.slice(1).map(t => ({ label: t, count: issues.filter(i => i.issueType === t).length })).filter(d => d.count > 0);

  const maxCount = Math.max(...chartData.map(d => d.count), 1);

  const BAR_COLORS = ['#ef4444','#f59e0b','#eab308','#3b82f6','#f97316','#8b5cf6'];

  return (
    <div style={{ minHeight: '100vh', background: '#f0faf4', fontFamily: 'Inter, sans-serif' }}>
      <Header lastUpdated={lastUpdated} />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}
      {confirm && <ConfirmDialog {...confirm} onCancel={() => setConfirm(null)} />}

      {/* Hero */}
      <div style={{ background: 'linear-gradient(135deg,#0e3d22,#1a6b3c)', padding: '24px 24px 68px' }}>
        <div style={{ maxWidth: 1280, margin: '0 auto', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
          <div>
            <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Admin Dashboard</h2>
            <p style={{ color: 'rgba(255,255,255,0.5)', fontSize: 14 }}>
              Manage all civic issues &mdash; {lastUpdated ? `Last refreshed at ${lastUpdated}` : 'Loading…'}
            </p>
          </div>
          <div style={{ display: 'flex', gap: 8 }}>
            {[
              { label: 'Export CSV', Icon: Download, action: exportCSV },
              { label: 'Print', Icon: Printer, action: () => window.print() },
              { label: 'Refresh', Icon: RefreshCw, action: load, primary: true },
            ].map(b => (
              <button key={b.label} onClick={b.action} style={{
                display: 'flex', alignItems: 'center', gap: 6, padding: '8px 16px', borderRadius: 10,
                border: b.primary ? 'none' : '1.5px solid rgba(255,255,255,0.2)',
                background: b.primary ? 'rgba(255,255,255,0.2)' : 'rgba(255,255,255,0.08)',
                color: '#fff', fontSize: 13, fontWeight: 600, cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                backdropFilter: 'blur(8px)', transition: 'background .2s'
              }}>
                <b.Icon size={14} />{b.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div style={{ maxWidth: 1280, margin: '-52px auto 0', padding: '0 16px 40px' }}>

        {/* Stat Cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: 14, marginBottom: 20 }}>
          {STAT_CARDS.map(c => {
            const val = counts[c.key];
            return (
              <div key={c.key} className="card-hover" style={{
                borderRadius: 18, padding: '22px 22px', overflow: 'hidden', position: 'relative',
                background: c.grad, boxShadow: `0 8px 32px ${c.glow}`
              }}>
                <div style={{ position: 'absolute', right: -12, bottom: -12, background: 'rgba(255,255,255,0.1)', width: 80, height: 80, borderRadius: '50%' }} />
                <div style={{ position: 'absolute', right: 20, top: 20 }}>
                  <div style={{ background: 'rgba(255,255,255,0.2)', borderRadius: 12, padding: 10 }}>
                    <c.Icon size={20} color="#fff" />
                  </div>
                </div>
                <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.07em', marginBottom: 8 }}>{c.label}</div>
                <div style={{ color: '#fff', fontSize: 40, fontWeight: 800, lineHeight: 1 }}>{val}</div>
              </div>
            );
          })}
        </div>

        {/* Chart + Filters */}
        <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: 14, marginBottom: 20 }}>
          {/* Bar Chart */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 6 }}>
              <BarChart3 size={14} color="#1a6b3c" /> Issues by Type
            </h4>
            {chartData.length === 0 ? (
              <p style={{ color: '#d1d5db', fontSize: 13, textAlign: 'center', padding: '20px 0' }}>No data yet</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {chartData.map((d, i) => (
                  <div key={d.label} style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <span style={{ fontSize: 11, color: '#6b7280', width: 100, textAlign: 'right', flexShrink: 0 }}>{d.label}</span>
                    <div style={{ flex: 1, background: '#f3f4f6', borderRadius: 6, height: 22, overflow: 'hidden' }}>
                      <div style={{
                        height: '100%', borderRadius: 6, background: BAR_COLORS[i % BAR_COLORS.length],
                        width: `${Math.max((d.count / maxCount) * 100, 8)}%`,
                        display: 'flex', alignItems: 'center', justifyContent: 'flex-end', paddingRight: 8, transition: 'width .6s ease'
                      }}>
                        <span style={{ fontSize: 10, fontWeight: 700, color: '#fff' }}>{d.count}</span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Filters */}
          <div className="card" style={{ padding: 20 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, color: '#374151', marginBottom: 14, display: 'flex', alignItems: 'center', gap: 6 }}>
              <Filter size={14} color="#1a6b3c" /> Search & Filter
            </h4>
            <div style={{ position: 'relative', marginBottom: 12 }}>
              <Search size={14} color="#9ca3af" style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)' }} />
              <input className="input" value={search} onChange={e => setSearch(e.target.value)}
                placeholder="Search location, type, name, reference ID…" style={{ paddingLeft: 40 }} />
            </div>
            <div style={{ display: 'flex', gap: 10 }}>
              <select value={filterStatus} onChange={e => setFilterStatus(e.target.value)} style={{
                flex: 1, padding: '11px 14px', borderRadius: 12, border: '1.5px solid #e5e7eb',
                fontSize: 13, fontFamily: 'Inter, sans-serif', outline: 'none', background: '#fff', color: '#374151', cursor: 'pointer'
              }}>
                <option value="">All Status</option>
                {STATUS_OPTIONS.map(o => <option key={o} value={o}>{o}</option>)}
              </select>
              <select value={filterType} onChange={e => setFilterType(e.target.value)} style={{
                flex: 1, padding: '11px 14px', borderRadius: 12, border: '1.5px solid #e5e7eb',
                fontSize: 13, fontFamily: 'Inter, sans-serif', outline: 'none', background: '#fff', color: '#374151', cursor: 'pointer'
              }}>
                <option value="">All Types</option>
                {ISSUE_TYPES.slice(1).map(o => <option key={o} value={o}>{o}</option>)}
              </select>
            </div>
          </div>
        </div>

        {/* Issues */}
        {loading ? (
          <div style={{ textAlign: 'center', padding: '60px 0' }}>
            <Loader2 size={32} color="#1a6b3c" style={{ animation: 'spin .7s linear infinite', margin: '0 auto' }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
            <Filter size={40} color="#d1d5db" style={{ margin: '0 auto 12px' }} />
            <p style={{ fontWeight: 600, color: '#374151' }}>No issues found</p>
            <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 4 }}>Try adjusting your search or filters</p>
          </div>
        ) : (
          <>
            <p style={{ fontSize: 13, color: '#9ca3af', marginBottom: 10, fontWeight: 500 }}>Showing {filtered.length} of {issues.length} issues</p>

            {/* Desktop Table */}
            <div className="card" style={{ overflow: 'hidden', display: window.innerWidth < 768 ? 'none' : 'block' }}>
              <div style={{ overflowX: 'auto' }}>
                <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
                  <thead>
                    <tr style={{ background: '#f9fafb', borderBottom: '1px solid #f3f4f6' }}>
                      {['Photo','Ref ID','Type','Location','Submitted By','Date','Status','Action'].map(h => (
                        <th key={h} style={{ padding: '12px 16px', textAlign: 'left', fontWeight: 700, fontSize: 11, color: '#9ca3af', textTransform: 'uppercase', letterSpacing: '0.07em', whiteSpace: 'nowrap' }}>{h}</th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {filtered.map((issue, idx) => (
                      <tr key={issue.rowIndex} style={{ borderBottom: '1px solid #f9fafb', background: idx % 2 === 1 ? '#fafafa' : '#fff', transition: 'background .15s' }}
                        onMouseEnter={e => e.currentTarget.style.background = '#f0faf4'}
                        onMouseLeave={e => e.currentTarget.style.background = idx % 2 === 1 ? '#fafafa' : '#fff'}
                      >
                        <td style={{ padding: '12px 16px' }}>
                          {issue.photo
                            ? <img src={issue.photo} alt="" style={{ width: 42, height: 42, borderRadius: 10, objectFit: 'cover', cursor: 'pointer', border: '1.5px solid #e5e7eb' }} onClick={() => setPhotoModal(issue.photo)} onError={e => { e.target.style.display = 'none'; }} />
                            : <div style={{ width: 42, height: 42, borderRadius: 10, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Image size={16} color="#d1d5db" /></div>}
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1a6b3c', fontWeight: 700, fontSize: 12 }}>
                            <Hash size={11} />{issue.referenceId || '—'}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontWeight: 600, color: '#374151' }}>
                            <Tag size={12} color="#1a6b3c" />{issue.issueType}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#6b7280' }}>
                            <MapPin size={11} color="#9ca3af" />{issue.location}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 5, color: '#6b7280' }}>
                            <User size={11} color="#9ca3af" />{issue.submittedBy}
                          </span>
                        </td>
                        <td style={{ padding: '12px 16px', color: '#9ca3af', fontSize: 12, whiteSpace: 'nowrap' }}>
                          <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={11} />{issue.timestamp}</span>
                        </td>
                        <td style={{ padding: '12px 16px' }}><StatusBadge status={issue.status} /></td>
                        <td style={{ padding: '12px 16px' }}>
                          {updating === issue.id
                            ? <Loader2 size={15} color="#1a6b3c" style={{ animation: 'spin .7s linear infinite' }} />
                            : (
                              <select value={issue.status} onChange={e => handleStatusChange(issue, e.target.value)} style={{
                                padding: '6px 10px', borderRadius: 8, border: '1.5px solid #e5e7eb',
                                fontSize: 12, fontFamily: 'Inter, sans-serif', cursor: 'pointer', background: '#fff', outline: 'none', fontWeight: 600
                              }}>
                                {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                              </select>
                            )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Mobile Cards */}
            <div style={{ display: window.innerWidth >= 768 ? 'none' : 'flex', flexDirection: 'column', gap: 12 }}>
              {filtered.map(issue => (
                <div key={issue.rowIndex} className="card" style={{ display: 'flex', overflow: 'hidden' }}>
                  {issue.photo
                    ? <img src={issue.photo} alt="" style={{ width: 90, objectFit: 'cover', cursor: 'pointer', flexShrink: 0 }} onClick={() => setPhotoModal(issue.photo)} onError={e => e.target.style.display='none'} />
                    : <div style={{ width: 90, flexShrink: 0, background: '#f3f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center' }}><Image size={22} color="#d1d5db" /></div>
                  }
                  <div style={{ flex: 1, padding: '14px 16px', position: 'relative' }}>
                    <div style={{ position: 'absolute', top: 12, right: 12 }}><StatusBadge status={issue.status} /></div>
                    <p style={{ fontWeight: 700, fontSize: 13, color: '#111827', marginBottom: 2 }}>{issue.issueType}</p>
                    {issue.referenceId && <p style={{ fontSize: 11, color: '#1a6b3c', fontWeight: 700, marginBottom: 6 }}>{issue.referenceId}</p>}
                    <div style={{ fontSize: 11, color: '#9ca3af', marginBottom: 10, display: 'flex', flexDirection: 'column', gap: 3 }}>
                      <span><MapPin size={9} style={{ verticalAlign: 'middle', marginRight: 3 }} />{issue.location}</span>
                      <span><User size={9} style={{ verticalAlign: 'middle', marginRight: 3 }} />{issue.submittedBy}</span>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 11, color: '#6b7280' }}>Status:</span>
                      {updating === issue.id
                        ? <Loader2 size={13} color="#1a6b3c" style={{ animation: 'spin .7s linear infinite' }} />
                        : <select value={issue.status} onChange={e => handleStatusChange(issue, e.target.value)} style={{
                            padding: '4px 8px', borderRadius: 8, border: '1.5px solid #e5e7eb', fontSize: 11, fontFamily: 'Inter, sans-serif', cursor: 'pointer', background: '#fff', fontWeight: 600, outline: 'none'
                          }}>
                            {STATUS_OPTIONS.map(s => <option key={s}>{s}</option>)}
                          </select>
                      }
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Photo Modal */}
      {photoModal && (
        <div onClick={() => setPhotoModal(null)} style={{ position: 'fixed', inset: 0, background: 'rgba(0,0,0,.75)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 50, padding: 20 }}>
          <img src={photoModal} alt="" className="anim-fadeup" style={{ maxWidth: '90vw', maxHeight: '85vh', borderRadius: 16, objectFit: 'contain', boxShadow: '0 24px 60px rgba(0,0,0,.5)' }} onClick={e => e.stopPropagation()} />
        </div>
      )}

      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
    </div>
  );
}
