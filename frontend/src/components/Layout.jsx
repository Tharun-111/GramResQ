import React, { useState } from 'react';
import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const NAV = [
  { to: '/dashboard', icon: '🗂', label: 'DASHBOARD' },
  { to: '/report',    icon: '📋', label: 'REPORT INCIDENT' },
];

const Layout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [collapsed, setCollapsed] = useState(false);

  const handleLogout = () => { logout(); navigate('/login'); };

  return (
    <div className="flex h-screen overflow-hidden" style={{ background: '#020409', fontFamily: "'Exo 2', sans-serif" }}>

      {/* ── Sidebar ─────────────────────────────────── */}
      <aside
        className="flex flex-col shrink-0 transition-all duration-300"
        style={{
          width: collapsed ? '60px' : '200px',
          background: 'rgba(4,10,22,0.98)',
          borderRight: '1px solid rgba(0,212,255,0.1)',
        }}
      >
        {/* Logo */}
        <div className="flex items-center gap-3 px-4 py-5" style={{ borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
          <div className="w-8 h-8 rounded-lg flex items-center justify-center shrink-0 relative"
            style={{ background: 'rgba(255,45,85,0.15)', border: '1px solid rgba(255,45,85,0.3)' }}>
            <span className="text-lg">🆘</span>
            <div className="absolute inset-0 rounded-lg animate-ping-slow opacity-20"
              style={{ background: 'rgba(255,45,85,0.3)' }} />
          </div>
          {!collapsed && (
            <div>
              <span className="font-black text-sm tracking-wider"
                style={{ fontFamily: "'Rajdhani', sans-serif", color: '#00d4ff' }}>
                RESQ<span style={{ color: '#ff2d55' }}>AI</span>
              </span>
              <p className="text-xs" style={{ color: 'rgba(0,212,255,0.4)', fontSize: '0.6rem', letterSpacing: '0.1em' }}>
                COMMAND CENTER
              </p>
            </div>
          )}
        </div>

        {/* Nav links */}
        <nav className="flex-1 py-4 space-y-1 px-2">
          {NAV.map(({ to, icon, label }) => (
            <NavLink key={to} to={to}
              className={({ isActive }) =>
                `flex items-center gap-3 px-3 py-2.5 rounded-lg transition-all duration-200 text-xs font-bold tracking-wider ${
                  isActive
                    ? 'text-cyan-400'
                    : 'text-gray-500 hover:text-gray-300'
                }`
              }
              style={({ isActive }) => ({
                background: isActive ? 'rgba(0,212,255,0.08)' : 'transparent',
                border: isActive ? '1px solid rgba(0,212,255,0.2)' : '1px solid transparent',
                fontFamily: "'Share Tech Mono', monospace",
              })}
            >
              <span className="text-base shrink-0">{icon}</span>
              {!collapsed && <span>{label}</span>}
            </NavLink>
          ))}
        </nav>

        {/* User + logout */}
        <div className="p-3" style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}>
          {!collapsed && (
            <div className="px-3 py-2 rounded-lg mb-2"
              style={{ background: 'rgba(0,212,255,0.05)', border: '1px solid rgba(0,212,255,0.1)' }}>
              <p className="text-xs font-bold truncate" style={{ color: 'white' }}>{user?.name}</p>
              <p className="text-xs uppercase tracking-wider" style={{ color: 'rgba(0,212,255,0.5)', fontSize: '0.6rem' }}>
                {user?.role}
              </p>
            </div>
          )}
          <button onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 rounded-lg text-xs transition-all"
            style={{ background: 'rgba(255,45,85,0.06)', border: '1px solid rgba(255,45,85,0.2)', color: 'rgba(255,45,85,0.7)' }}>
            <span>⏻</span>
            {!collapsed && <span style={{ fontFamily: "'Share Tech Mono', monospace" }}>LOGOUT</span>}
          </button>
        </div>

        {/* Collapse toggle */}
        <button onClick={() => setCollapsed(c => !c)}
          className="absolute left-full top-1/2 -translate-y-1/2 w-4 h-8 flex items-center justify-center rounded-r text-xs transition-all"
          style={{ background: 'rgba(0,212,255,0.1)', border: '1px solid rgba(0,212,255,0.15)', borderLeft: 'none', color: 'rgba(0,212,255,0.5)', marginLeft: '-1px', zIndex: 10 }}>
          {collapsed ? '›' : '‹'}
        </button>
      </aside>

      {/* ── Main content ─────────────────────────────── */}
      <main className="flex-1 overflow-hidden relative">
        <Outlet />
      </main>
    </div>
  );
};

export default Layout;
