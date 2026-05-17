import { useState, useEffect, useRef } from 'react';
import { useAuth } from '../contexts/AuthContext';
import Header from '../components/Header';
import StatusBadge from '../components/StatusBadge';
import Toast from '../components/Toast';
import { fetchIssuesByPhone, submitIssue } from '../services/googleSheets';
import {
  Send, Camera, MapPin, FileText, Loader2, RefreshCw,
  ClipboardList, Upload, Trash2, AlertTriangle,
  Construction, CircleHelp, Lightbulb, Trash, CloudRain, ImageOff,
  Calendar, Tag, Hash, CheckCircle2
} from 'lucide-react';

const ISSUE_TYPES = [
  { id: 'Pothole',           label: 'Pothole',      Icon: Construction, grad: 'linear-gradient(135deg,#b91c1c,#ef4444)', light: '#fef2f2', border: '#fecaca' },
  { id: 'Garbage Dump',      label: 'Garbage',      Icon: Trash,        grad: 'linear-gradient(135deg,#b45309,#f59e0b)', light: '#fffbeb', border: '#fde68a' },
  { id: 'Broken Streetlight',label: 'Streetlight',  Icon: Lightbulb,    grad: 'linear-gradient(135deg,#a16207,#eab308)', light: '#fefce8', border: '#fef08a' },
  { id: 'Waterlogging',      label: 'Waterlogging', Icon: CloudRain,    grad: 'linear-gradient(135deg,#1d4ed8,#3b82f6)', light: '#eff6ff', border: '#bfdbfe' },
  { id: 'Damaged Road',      label: 'Damaged Road', Icon: AlertTriangle, grad: 'linear-gradient(135deg,#c2410c,#f97316)', light: '#fff7ed', border: '#fed7aa' },
  { id: 'Other',             label: 'Other',        Icon: CircleHelp,   grad: 'linear-gradient(135deg,#4b5563,#9ca3af)', light: '#f9fafb', border: '#e5e7eb' },
];

export default function ResidentDashboard() {
  const { user } = useAuth();
  const [issues, setIssues] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [activeTab, setActiveTab] = useState('report');
  const [toast, setToast] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const fileRef = useRef(null);

  const [form, setForm] = useState({ issueType: '', location: '', description: '', photo: '' });

  const loadIssues = async () => {
    setLoading(true);
    try { setIssues((await fetchIssuesByPhone(user.phone)).reverse()); }
    catch (err) { console.error('loadIssues error:', err); setToast({ type: 'error', message: 'Could not load issues. Please try again.' }); }
    setLoading(false);
  };

  useEffect(() => { loadIssues(); }, []);

  const processFile = (file) => {
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setToast({ type: 'error', message: 'Photo must be under 5 MB' }); return; }
    const r = new FileReader();
    r.onload = () => setForm(f => ({ ...f, photo: r.result }));
    r.readAsDataURL(file);
  };

  const handleDrop = (e) => {
    e.preventDefault(); setDragOver(false);
    const file = e.dataTransfer.files[0];
    if (file?.type.startsWith('image/')) processFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.issueType) return setToast({ type: 'error', message: 'Please select an issue type' });
    if (!form.location.trim()) return setToast({ type: 'error', message: 'Location is required' });
    if (!form.description.trim()) return setToast({ type: 'error', message: 'Description is required' });
    setSubmitting(true);
    try {
      const res = await submitIssue({
        ...form, submittedBy: user.name, userPhone: user.phone,
        timestamp: new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata' }),
      });
      setToast({ type: 'success', message: `Issue reported! Reference: ${res.referenceId || 'Submitted'}` });
      setForm({ issueType: '', location: '', description: '', photo: '' });
      setActiveTab('issues');
      await loadIssues();
    } catch {
      setToast({ type: 'error', message: 'Failed to submit issue. Please check your connection and try again.' });
    }
    setSubmitting(false);
  };

  return (
    <div style={{ minHeight: '100vh', background: '#f0faf4', fontFamily: 'Inter, sans-serif' }}>
      <Header />
      {toast && <Toast {...toast} onClose={() => setToast(null)} />}

      {/* Hero strip */}
      <div style={{ background: 'linear-gradient(135deg,#0e3d22,#1a6b3c)', padding: '24px 24px 60px' }}>
        <div style={{ maxWidth: 900, margin: '0 auto' }}>
          <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 700, marginBottom: 4 }}>Hello, {user.name} 👋</h2>
          <p style={{ color: 'rgba(255,255,255,0.55)', fontSize: 14 }}>Report civic issues and track their resolution status</p>
        </div>
      </div>

      <div style={{ maxWidth: 900, margin: '-36px auto 0', padding: '0 16px 40px', position: 'relative' }}>

        {/* Tabs */}
        <div className="card" style={{ display: 'inline-flex', padding: 4, marginBottom: 20, gap: 4 }}>
          {[
            { id: 'report', label: 'Report Issue' },
            { id: 'issues', label: `My Issues (${issues.length})` },
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              padding: '9px 20px', borderRadius: 10, border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
              fontWeight: 600, fontSize: 13, transition: 'all .2s',
              ...(activeTab === t.id
                ? { background: 'linear-gradient(135deg,#1a6b3c,#2d9b5f)', color: '#fff', boxShadow: '0 4px 12px rgba(26,107,60,.3)' }
                : { background: 'transparent', color: '#6b7280' })
            }}>{t.label}</button>
          ))}
        </div>

        {/* Report Tab */}
        {activeTab === 'report' && (
          <div className="anim-fadeup">
            <div className="card" style={{ padding: '28px 32px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24, paddingBottom: 20, borderBottom: '1px solid #f3f4f6' }}>
                <div style={{ background: 'linear-gradient(135deg,#1a6b3c,#2d9b5f)', borderRadius: 12, padding: 10 }}>
                  <ClipboardList size={20} color="#fff" />
                </div>
                <div>
                  <h3 style={{ fontSize: 18, fontWeight: 700, color: '#111827' }}>Report a Civic Issue</h3>
                  <p style={{ fontSize: 13, color: '#9ca3af', marginTop: 2 }}>Fields marked * are required</p>
                </div>
              </div>

              <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>

                {/* Photo Upload */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 10 }}>
                    <Camera size={14} color="#1a6b3c" /> Photo <span style={{ color: '#9ca3af', fontWeight: 400 }}>(optional, max 5MB)</span>
                  </label>
                  {form.photo ? (
                    <div style={{ position: 'relative', display: 'inline-block' }}>
                      <img src={form.photo} alt="" style={{ height: 160, borderRadius: 14, objectFit: 'cover', border: '2px solid #a3e1bb', display: 'block' }} />
                      <button type="button" onClick={() => setForm(f => ({ ...f, photo: '' }))} style={{
                        position: 'absolute', top: -10, right: -10, width: 28, height: 28, borderRadius: '50%',
                        background: '#ef4444', border: '2px solid #fff', color: '#fff', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                      }}><Trash2 size={13} /></button>
                    </div>
                  ) : (
                    <div
                      onClick={() => fileRef.current?.click()}
                      onDragOver={e => { e.preventDefault(); setDragOver(true); }}
                      onDragLeave={() => setDragOver(false)}
                      onDrop={handleDrop}
                      style={{
                        border: `2px dashed ${dragOver ? '#1a6b3c' : '#d1d5db'}`, borderRadius: 16,
                        padding: '36px 24px', textAlign: 'center', cursor: 'pointer', transition: 'all .2s',
                        background: dragOver ? '#f0faf4' : '#fafafa',
                      }}
                    >
                      <div style={{ background: dragOver ? '#d1f0dd' : '#f3f4f6', borderRadius: 12, width: 48, height: 48, margin: '0 auto 12px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                        <Upload size={22} color={dragOver ? '#1a6b3c' : '#9ca3af'} />
                      </div>
                      <p style={{ fontSize: 14, color: '#374151', fontWeight: 500 }}>
                        Drop photo here or <span style={{ color: '#1a6b3c', fontWeight: 700 }}>browse</span>
                      </p>
                      <p style={{ fontSize: 12, color: '#9ca3af', marginTop: 4 }}>JPG or PNG, max 5 MB</p>
                      <input ref={fileRef} type="file" accept="image/*" onChange={e => processFile(e.target.files[0])} style={{ display: 'none' }} />
                    </div>
                  )}
                </div>

                {/* Issue Type */}
                <div>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 12 }}>Issue Type *</label>
                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 10 }}>
                    {ISSUE_TYPES.map(t => {
                      const selected = form.issueType === t.id;
                      return (
                        <button key={t.id} type="button" onClick={() => setForm(f => ({ ...f, issueType: t.id }))} style={{
                          padding: '14px 8px', borderRadius: 14, border: `2px solid ${selected ? '#1a6b3c' : t.border}`,
                          background: selected ? '#f0faf4' : t.light, cursor: 'pointer', transition: 'all .2s',
                          display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 8,
                          boxShadow: selected ? '0 0 0 3px rgba(26,107,60,.15)' : 'none',
                          transform: selected ? 'scale(1.03)' : 'scale(1)',
                          fontFamily: 'Inter, sans-serif'
                        }}>
                          <div style={{ background: selected ? 'linear-gradient(135deg,#1a6b3c,#2d9b5f)' : t.grad, borderRadius: 10, padding: 8, display: 'flex' }}>
                            <t.Icon size={18} color="#fff" />
                          </div>
                          <span style={{ fontSize: 11, fontWeight: 600, color: selected ? '#1a6b3c' : '#374151', textAlign: 'center' }}>{t.label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Location */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                    <MapPin size={14} color="#1a6b3c" /> Location *
                  </label>
                  <input className="input" value={form.location} onChange={e => setForm(f => ({ ...f, location: e.target.value }))} placeholder="e.g. Sector 21, Nigdi, Near D-Mart" />
                </div>

                {/* Description */}
                <div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 8 }}>
                    <FileText size={14} color="#1a6b3c" /> Description *
                  </label>
                  <textarea className="input" value={form.description} onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
                    placeholder="Describe the issue — what it is, how severe, any hazard..." rows={4}
                    style={{ resize: 'none', lineHeight: 1.6 }} />
                </div>

                <button type="submit" disabled={submitting} className="btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 8, alignSelf: 'flex-start', padding: '14px 36px', fontSize: 15 }}>
                  {submitting ? <Loader2 size={17} style={{ animation: 'spin .7s linear infinite' }} /> : <Send size={17} />}
                  {submitting ? 'Submitting…' : 'Submit Issue'}
                </button>
              </form>
            </div>
          </div>
        )}

        {/* My Issues Tab */}
        {activeTab === 'issues' && (
          <div className="anim-fadeup">
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
              <h3 style={{ fontSize: 17, fontWeight: 700, color: '#111827' }}>My Submitted Issues</h3>
              <button onClick={loadIssues} style={{
                display: 'flex', alignItems: 'center', gap: 6, background: '#fff', border: '1.5px solid #e5e7eb',
                borderRadius: 10, padding: '7px 14px', color: '#6b7280', fontSize: 13, fontWeight: 500, cursor: 'pointer', fontFamily: 'Inter, sans-serif'
              }}>
                <RefreshCw size={13} /> Refresh
              </button>
            </div>

            {loading ? (
              <div style={{ textAlign: 'center', padding: '60px 0' }}>
                <Loader2 size={32} color="#1a6b3c" style={{ animation: 'spin .7s linear infinite', margin: '0 auto' }} />
              </div>
            ) : issues.length === 0 ? (
              <div className="card" style={{ textAlign: 'center', padding: '60px 24px' }}>
                <div style={{ width: 72, height: 72, borderRadius: '50%', background: '#f0faf4', margin: '0 auto 16px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                  <ClipboardList size={32} color="#a3e1bb" />
                </div>
                <p style={{ fontWeight: 600, color: '#374151', marginBottom: 6 }}>No issues yet</p>
                <p style={{ fontSize: 13, color: '#9ca3af' }}>Switch to "Report Issue" to submit your first complaint</p>
                <button onClick={() => setActiveTab('report')} className="btn-primary" style={{ marginTop: 20, padding: '10px 24px' }}>Report an Issue</button>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                {issues.map((issue, i) => (
                  <div key={i} className="card card-hover" style={{ display: 'flex', overflow: 'hidden' }}>
                    {/* Photo */}
                    <div style={{ width: 120, flexShrink: 0, background: '#f3f4f6', minHeight: 120 }}>
                      {issue.photo
                        ? <img src={issue.photo} alt="" style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block', minHeight: 120 }} onError={e => { e.target.style.display = 'none'; }} />
                        : <div style={{ width: '100%', minHeight: 120, display: 'flex', alignItems: 'center', justifyContent: 'center' }}><ImageOff size={28} color="#d1d5db" /></div>
                      }
                    </div>
                    {/* Details */}
                    <div style={{ flex: 1, padding: '16px 20px', position: 'relative' }}>
                      <div style={{ position: 'absolute', top: 14, right: 14 }}><StatusBadge status={issue.status} /></div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 7, marginBottom: 6 }}>
                        <Tag size={13} color="#1a6b3c" />
                        <span style={{ fontWeight: 700, fontSize: 14, color: '#111827' }}>{issue.issueType}</span>
                      </div>
                      <p style={{ fontSize: 13, color: '#6b7280', marginBottom: 10, lineHeight: 1.5, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>{issue.description}</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px 16px', fontSize: 12, color: '#9ca3af' }}>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><MapPin size={11} />{issue.location}</span>
                        <span style={{ display: 'flex', alignItems: 'center', gap: 4 }}><Calendar size={11} />{issue.timestamp}</span>
                        {issue.referenceId && <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: '#1a6b3c', fontWeight: 600 }}><Hash size={11} />{issue.referenceId}</span>}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      <style>{`
        @keyframes spin { to { transform: rotate(360deg); } }
      `}</style>
    </div>
  );
}
