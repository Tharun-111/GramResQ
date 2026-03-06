import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

/* floating particle field */
const Particles = () => (
  <div className="absolute inset-0 overflow-hidden pointer-events-none">
    {[...Array(18)].map((_, i) => (
      <div key={i} className="absolute rounded-full" style={{
        width:  Math.random() * 3 + 1 + 'px',
        height: Math.random() * 3 + 1 + 'px',
        left:   Math.random() * 100 + '%',
        top:    Math.random() * 100 + '%',
        background: i % 3 === 0 ? '#00d4ff' : i % 3 === 1 ? '#ff2d55' : '#00ff88',
        opacity: Math.random() * 0.5 + 0.15,
        animation: `float ${3 + Math.random() * 4}s ease-in-out ${Math.random() * 3}s infinite`,
      }} />
    ))}
  </div>
);

const LoginPage = () => {
  const [email,    setEmail]    = useState('');
  const [password, setPassword] = useState('');
  const [showPass, setShowPass] = useState(false);
  const [loading,  setLoading]  = useState(false);
  const { login } = useAuth();
  const navigate  = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email || !password) return toast.error('Please fill all fields');
    setLoading(true);
    try {
      await login(email, password);
      toast.success('Access granted. Welcome to RESQAI');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-bg hex-pattern flex items-center justify-center relative scanline"
      style={{ fontFamily: "'Exo 2', sans-serif" }}>
      <Particles />

      {/* corner accents */}
      {['top-6 left-6 border-l-2 border-t-2','top-6 right-6 border-r-2 border-t-2',
        'bottom-6 left-6 border-l-2 border-b-2','bottom-6 right-6 border-r-2 border-b-2']
        .map((cls, i) => (
          <div key={i} className={`absolute w-14 h-14 border-cyan-500/40 ${cls}`} />
        ))}

      {/* status bar */}
      <div className="absolute top-0 inset-x-0 h-8 flex items-center px-6 gap-4"
        style={{ background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full status-dot-active" />
          <span className="text-xs text-cyan-400 tracking-widest" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
            SYSTEM ONLINE
          </span>
        </div>
        <div className="ml-auto text-xs text-cyan-400/40 tracking-wider" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
          {new Date().toUTCString().slice(0, 25)}
        </div>
      </div>

      <div className="w-full max-w-md px-6 relative z-10">
        {/* Logo */}
        <div className="text-center mb-8">
          <div className="relative inline-flex items-center justify-center mb-4">
            <div className="w-20 h-20 rounded-full flex items-center justify-center relative"
              style={{ background: 'rgba(255,45,85,0.08)', border: '2px solid rgba(255,45,85,0.35)' }}>
              <div className="absolute inset-0 rounded-full animate-ping-slow opacity-15"
                style={{ background: 'rgba(255,45,85,0.3)' }} />
              <svg className="w-10 h-10" viewBox="0 0 40 40" fill="none">
                <path d="M20 4L36 13V27L20 36L4 27V13L20 4Z" stroke="#ff2d55" strokeWidth="1.5" fill="rgba(255,45,85,0.08)" />
                <path d="M14 20H26M20 14V26" stroke="#ff2d55" strokeWidth="2.5" strokeLinecap="round" />
                <circle cx="20" cy="20" r="3" fill="#ff2d55" />
              </svg>
            </div>
          </div>
          <h1 className="text-4xl font-bold tracking-wider flicker"
            style={{ fontFamily: "'Rajdhani', sans-serif", color: '#00d4ff', textShadow: '0 0 20px rgba(0,212,255,0.4)' }}>
            RESQ<span style={{ color: '#ff2d55' }}>AI</span>
          </h1>
          <p className="text-xs tracking-widest mt-1" style={{ color: 'rgba(0,212,255,0.45)', fontFamily: 'Share Tech Mono, monospace' }}>
            AI SMART EMERGENCY RESPONSE SYSTEM
          </p>
          <div className="mt-2 h-px w-48 mx-auto"
            style={{ background: 'linear-gradient(90deg, transparent, #00d4ff, transparent)' }} />
        </div>

        {/* Card */}
        <div className="cyber-card rounded-xl p-8 relative"
          style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
          <div className="absolute top-0 left-8 right-8 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.5), transparent)' }} />

          <div className="mb-6">
            <h2 className="text-lg font-semibold text-white tracking-widest"
              style={{ fontFamily: "'Rajdhani', sans-serif" }}>OPERATOR LOGIN</h2>
            <p className="text-xs mt-1" style={{ color: 'rgba(0,212,255,0.35)', fontFamily: 'Share Tech Mono, monospace' }}>
              [ SECURE ACCESS PORTAL ]
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Email */}
            <div>
              <label className="block text-xs mb-2 tracking-widest"
                style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>
                EMAIL ADDRESS
              </label>
              <input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="operator@resqai.com"
                className="w-full cyber-input rounded-lg px-4 py-3 text-sm" />
            </div>

            {/* Password */}
            <div>
              <label className="block text-xs mb-2 tracking-widest"
                style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>
                PASSWORD
              </label>
              <div className="relative">
                <input type={showPass ? 'text' : 'password'} value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••••"
                  className="w-full cyber-input rounded-lg px-4 py-3 pr-11 text-sm" />
                <button type="button" onClick={() => setShowPass(v => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-cyan-500/40 hover:text-cyan-400 transition-colors text-sm">
                  {showPass ? '🙈' : '👁'}
                </button>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-lg font-bold tracking-widest transition-all duration-200"
              style={{
                fontFamily: "'Rajdhani', sans-serif",
                background: loading ? 'rgba(255,45,85,0.2)' : 'linear-gradient(135deg, rgba(255,45,85,0.85), rgba(180,0,40,0.95))',
                border: '1px solid rgba(255,45,85,0.5)',
                color: 'white',
                boxShadow: loading ? 'none' : '0 0 24px rgba(255,45,85,0.25)',
                fontSize: '0.95rem',
                letterSpacing: '0.1em'
              }}>
              {loading
                ? <span className="flex items-center justify-center gap-2"><div className="cyber-spinner w-4 h-4" /> AUTHENTICATING...</span>
                : '▶  INITIATE ACCESS'}
            </button>
          </form>

          {/* Demo creds */}
          <button onClick={() => { setEmail('admin@resqai.com'); setPassword('admin123'); }}
            className="w-full mt-3 py-2 rounded-lg text-xs btn-cyber">
            ⚡ LOAD DEMO CREDENTIALS
          </button>

          <div className="mt-6 pt-5 text-center"
            style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}>
            <p className="text-xs" style={{ color: 'rgba(0,212,255,0.35)', fontFamily: 'Share Tech Mono, monospace' }}>
              NEW OPERATOR?{' '}
              <Link to="/register" className="text-cyan-400 hover:underline transition-all">
                REQUEST ACCESS
              </Link>
            </p>
          </div>
        </div>

        <p className="text-center mt-5 text-xs tracking-widest"
          style={{ color: 'rgba(0,212,255,0.2)', fontFamily: 'Share Tech Mono, monospace' }}>
          RESQAI v2.0 · CLASSIFIED SYSTEM · AUTHORIZED PERSONNEL ONLY
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
