import { useState } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { Building2, User, ShieldCheck, AlertCircle, ArrowRight, CheckCircle2, ClipboardList, Search } from 'lucide-react';

export default function LoginPage() {
  const { loginAsResident, loginAsAdmin } = useAuth();
  const [role, setRole] = useState('resident');
  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleResident = async (e) => {
    e.preventDefault();
    setError('');
    if (!name.trim()) return setError('Please enter your full name');
    if (!/^\d{10}$/.test(phone)) return setError('Enter a valid 10-digit phone number');
    setLoading(true);
    setTimeout(() => { loginAsResident(name.trim(), phone.trim()); setLoading(false); }, 400);
  };

  const handleAdmin = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    setTimeout(() => {
      if (!loginAsAdmin(username, password)) setError('Invalid credentials');
      setLoading(false);
    }, 400);
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', fontFamily: 'Inter, sans-serif' }}>

      {/* ── LEFT PANEL ── */}
      <div className="hidden lg:flex" style={{
        width: '44%', minHeight: '100vh',
        background: 'linear-gradient(160deg, #0e3d22 0%, #1a6b3c 50%, #2d9b5f 100%)',
        flexDirection: 'column', justifyContent: 'center', padding: '60px 56px',
        position: 'relative', overflow: 'hidden'
      }}>
        {/* Decorative blobs */}
        <div className="blob" style={{ width: 320, height: 320, background: '#4ade80', top: -80, left: -80 }} />
        <div className="blob" style={{ width: 280, height: 280, background: '#86efac', bottom: 40, right: -60 }} />
        <div className="blob" style={{ width: 200, height: 200, background: '#fff', top: '50%', left: '60%' }} />

        <div style={{ position: 'relative', zIndex: 10 }}>
          {/* Logo */}
          <div style={{
            display: 'inline-flex', alignItems: 'center', justifyContent: 'center',
            background: 'rgba(255,255,255,0.15)', borderRadius: 20, padding: 16,
            backdropFilter: 'blur(10px)', border: '1px solid rgba(255,255,255,0.25)', marginBottom: 32
          }}>
            <Building2 size={40} color="#fff" />
          </div>

          <h1 style={{ fontSize: 48, fontWeight: 800, color: '#fff', lineHeight: 1.1, marginBottom: 12, letterSpacing: '-1px' }}>
            Civic<span style={{ color: '#86efac' }}>Issue</span>
          </h1>
          <p style={{ fontSize: 18, color: 'rgba(255,255,255,0.65)', marginBottom: 48, lineHeight: 1.5 }}>
            Reporting civic issues made easy.<br />Faster resolution for Pimpri-Chinchwad.
          </p>

          {/* Feature pills */}
          {[
            { icon: ClipboardList, title: 'Report Issues', desc: 'Submit with photo, location & details' },
            { icon: Search, title: 'Track in Real-time', desc: 'Get reference ID, monitor every step' },
            { icon: CheckCircle2, title: 'Quick Resolution', desc: 'PCMC team responds and resolves fast' },
          ].map(f => (
            <div key={f.title} style={{
              display: 'flex', alignItems: 'flex-start', gap: 16, marginBottom: 24,
              background: 'rgba(255,255,255,0.08)', borderRadius: 14,
              padding: '14px 18px', backdropFilter: 'blur(8px)',
              border: '1px solid rgba(255,255,255,0.12)'
            }}>
              <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: 8, flexShrink: 0 }}>
                <f.icon size={18} color="#86efac" />
              </div>
              <div>
                <div style={{ color: '#fff', fontWeight: 600, fontSize: 14 }}>{f.title}</div>
                <div style={{ color: 'rgba(255,255,255,0.5)', fontSize: 12, marginTop: 2 }}>{f.desc}</div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* ── RIGHT PANEL ── */}
      <div style={{
        flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center',
        padding: '40px 24px', background: '#fff', minHeight: '100vh'
      }}>
        <div style={{ width: '100%', maxWidth: 420 }}>

          {/* Mobile logo */}
          <div className="lg:hidden" style={{ textAlign: 'center', marginBottom: 32 }}>
            <div style={{
              display: 'inline-flex', alignItems: 'center', gap: 10,
              background: 'linear-gradient(135deg,#1a6b3c,#2d9b5f)', borderRadius: 14, padding: '10px 20px'
            }}>
              <Building2 size={24} color="#fff" />
              <span style={{ color: '#fff', fontWeight: 700, fontSize: 20 }}>Civic Issue</span>
            </div>
          </div>

          <div style={{ marginBottom: 32 }}>
            <h2 style={{ fontSize: 28, fontWeight: 700, color: '#111827', marginBottom: 6 }}>Welcome back</h2>
            <p style={{ fontSize: 14, color: '#6b7280' }}>Sign in to manage civic issues in Pimpri-Chinchwad</p>
          </div>

          {/* Role Toggle */}
          <div style={{
            display: 'flex', background: '#f3f4f6', borderRadius: 14, padding: 4, marginBottom: 28
          }}>
            {[
              { id: 'resident', label: 'Resident', Icon: User },
              { id: 'admin', label: 'Admin', Icon: ShieldCheck },
            ].map(({ id, label, Icon }) => (
              <button key={id} onClick={() => { setRole(id); setError(''); }} style={{
                flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8,
                padding: '11px 16px', borderRadius: 11, border: 'none', cursor: 'pointer', fontFamily: 'Inter, sans-serif',
                fontWeight: 600, fontSize: 14, transition: 'all .2s',
                ...(role === id
                  ? { background: 'linear-gradient(135deg,#1a6b3c,#2d9b5f)', color: '#fff', boxShadow: '0 4px 12px rgba(26,107,60,.3)' }
                  : { background: 'transparent', color: '#6b7280' })
              }}>
                <Icon size={16} />
                {label}
              </button>
            ))}
          </div>

          {/* Form */}
          <div className="anim-fadeup" key={role}>
            {role === 'resident' ? (
              <form onSubmit={handleResident}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Full Name</label>
                  <input className="input" value={name} onChange={e => setName(e.target.value)} placeholder="e.g. Samarth Patil" />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Phone Number</label>
                  <input className="input" type="tel" value={phone} onChange={e => setPhone(e.target.value)} placeholder="10-digit mobile number" maxLength={10} />
                </div>
                {error && <ErrorMsg msg={error} />}
                <SubmitBtn loading={loading} label="Continue to Dashboard" />
              </form>
            ) : (
              <form onSubmit={handleAdmin}>
                <div style={{ marginBottom: 16 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Username</label>
                  <input className="input" value={username} onChange={e => setUsername(e.target.value)} placeholder="Admin username" />
                </div>
                <div style={{ marginBottom: 20 }}>
                  <label style={{ display: 'block', fontSize: 13, fontWeight: 600, color: '#374151', marginBottom: 6 }}>Password</label>
                  <input className="input" type="password" value={password} onChange={e => setPassword(e.target.value)} placeholder="••••••••" />
                </div>
                {error && <ErrorMsg msg={error} />}
                <SubmitBtn loading={loading} label="Sign In to Admin Panel" />
              </form>
            )}
          </div>

          {/* How it works */}
          <div style={{ marginTop: 40, paddingTop: 32, borderTop: '1px solid #f3f4f6' }}>
            <p style={{ fontSize: 11, fontWeight: 700, letterSpacing: '0.1em', color: '#9ca3af', textTransform: 'uppercase', marginBottom: 20 }}>How it works</p>
            <div style={{ display: 'flex', gap: 0 }}>
              {[
                { num: '01', label: 'Report', desc: 'Submit issue with photo & location' },
                { num: '02', label: 'Track', desc: 'Get Ref ID, monitor live status' },
                { num: '03', label: 'Resolved', desc: 'PCMC resolves & notifies you' },
              ].map((s, i) => (
                <div key={s.num} style={{ flex: 1, textAlign: 'center', position: 'relative' }}>
                  {i < 2 && <div style={{ position: 'absolute', top: 16, left: '58%', right: '-8%', height: 1, background: '#e5e7eb', zIndex: 0 }} />}
                  <div style={{
                    width: 32, height: 32, borderRadius: '50%', background: '#f0faf4',
                    border: '2px solid #a3e1bb', color: '#1a6b3c', fontWeight: 700, fontSize: 11,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    margin: '0 auto 8px', position: 'relative', zIndex: 1
                  }}>{s.num}</div>
                  <div style={{ fontSize: 12, fontWeight: 600, color: '#374151' }}>{s.label}</div>
                  <div style={{ fontSize: 11, color: '#9ca3af', marginTop: 2, lineHeight: 1.4 }}>{s.desc}</div>
                </div>
              ))}
            </div>
          </div>

          <p style={{ textAlign: 'center', fontSize: 11, color: '#d1d5db', marginTop: 32 }}>
            Powered by PCMC &middot; &copy; {new Date().getFullYear()} Pimpri-Chinchwad Municipal Corporation
          </p>
        </div>
      </div>
    </div>
  );
}

function ErrorMsg({ msg }) {
  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 8, marginBottom: 16,
      background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, padding: '10px 14px'
    }}>
      <AlertCircle size={15} color="#ef4444" style={{ flexShrink: 0 }} />
      <span style={{ fontSize: 13, color: '#dc2626', fontWeight: 500 }}>{msg}</span>
    </div>
  );
}

function SubmitBtn({ loading, label }) {
  return (
    <button type="submit" disabled={loading} className="btn-primary" style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
      {loading
        ? <span style={{ display: 'inline-block', width: 18, height: 18, border: '2px solid rgba(255,255,255,.4)', borderTopColor: '#fff', borderRadius: '50%', animation: 'spin 0.7s linear infinite' }} />
        : <><span>{label}</span><ArrowRight size={16} /></>}
    </button>
  );
}
