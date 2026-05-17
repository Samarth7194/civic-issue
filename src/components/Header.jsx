import { useState, useEffect } from 'react';
import { useAuth } from '../contexts/AuthContext';
import { LogOut, Building2 } from 'lucide-react';
import { checkConnection } from '../services/googleSheets';

export default function Header({ lastUpdated }) {
  const { user, logout } = useAuth();
  const [connected, setConnected] = useState(null);

  useEffect(() => {
    checkConnection().then(setConnected);
    const t = setInterval(() => checkConnection().then(setConnected), 30000);
    return () => clearInterval(t);
  }, []);

  const isAdmin = user?.role === 'admin';
  const initial = user?.name?.[0]?.toUpperCase() || '?';

  return (
    <header style={{
      background: 'linear-gradient(135deg, #0e3d22 0%, #1a6b3c 100%)',
      boxShadow: '0 2px 20px rgba(14,61,34,.4)',
      position: 'sticky', top: 0, zIndex: 40,
    }}>
      <div style={{ maxWidth: 1280, margin: '0 auto', padding: '0 24px', height: 60, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>

        {/* Logo */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <div style={{ background: 'rgba(255,255,255,0.15)', borderRadius: 10, padding: 7, display: 'flex', border: '1px solid rgba(255,255,255,0.2)' }}>
            <Building2 size={20} color="#fff" />
          </div>
          <div>
            <div style={{ color: '#fff', fontWeight: 700, fontSize: 16, lineHeight: 1 }}>Civic Issue</div>
            <div style={{ color: 'rgba(255,255,255,0.45)', fontSize: 10, marginTop: 1 }}>Pimpri-Chinchwad Municipal Corporation</div>
          </div>
        </div>

        {/* Right section */}
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>

            {/* Connection */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: 'rgba(255,255,255,0.08)', borderRadius: 20, padding: '5px 12px', border: '1px solid rgba(255,255,255,0.12)' }}>
              <span className={connected ? 'anim-pulseDot' : ''} style={{
                width: 7, height: 7, borderRadius: '50%', flexShrink: 0,
                background: connected === null ? '#9ca3af' : connected ? '#4ade80' : '#f87171',
              }} />
              <span style={{ color: 'rgba(255,255,255,0.6)', fontSize: 11, fontWeight: 500, whiteSpace: 'nowrap' }}>
                {connected === null ? 'Connecting' : connected ? 'Connected' : 'Disconnected'}
              </span>
            </div>

            {lastUpdated && (
              <span style={{ color: 'rgba(255,255,255,0.35)', fontSize: 11, display: 'none' }} className="lg-show">
                Updated {lastUpdated}
              </span>
            )}

            {/* User pill */}
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                <div style={{
                  width: 32, height: 32, borderRadius: '50%', flexShrink: 0,
                  background: isAdmin ? 'linear-gradient(135deg,#d97706,#f59e0b)' : 'linear-gradient(135deg,#2d9b5f,#4ade80)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 700, fontSize: 13, color: '#fff',
                  boxShadow: '0 2px 8px rgba(0,0,0,.25)'
                }}>
                  {initial}
                </div>
                <div style={{ display: 'none' }} className="sm-show">
                  <div style={{ color: '#fff', fontSize: 13, fontWeight: 600, lineHeight: 1 }}>{user.name}</div>
                  <div style={{
                    fontSize: 10, fontWeight: 700, letterSpacing: '0.06em', marginTop: 2, textTransform: 'uppercase',
                    color: isAdmin ? '#fbbf24' : 'rgba(255,255,255,0.5)'
                  }}>{user.role}</div>
                </div>
              </div>
            </div>

            {/* Logout */}
            <button onClick={logout} style={{
              display: 'flex', alignItems: 'center', gap: 6,
              background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.15)',
              borderRadius: 10, padding: '7px 14px', color: '#fff', fontSize: 13, fontWeight: 500,
              cursor: 'pointer', transition: 'background .2s', fontFamily: 'Inter, sans-serif'
            }}
              onMouseEnter={e => e.currentTarget.style.background = 'rgba(255,255,255,0.2)'}
              onMouseLeave={e => e.currentTarget.style.background = 'rgba(255,255,255,0.1)'}
            >
              <LogOut size={15} />
              <span>Logout</span>
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
