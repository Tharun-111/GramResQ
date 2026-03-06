import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { useAuth } from '../context/AuthContext';

const ROLES = [
  { value: 'admin',    label: 'ADMINISTRATOR', icon: '⚡', desc: 'Full system access'   },
  { value: 'operator', label: 'OPERATOR',       icon: '🎮', desc: 'Control room access'  },
  { value: 'citizen',  label: 'CITIZEN',         icon: '👤', desc: 'Report incidents'    },
];

const strengthLabel = (len) => {
  if (len === 0) return '';
  if (len < 4) return 'WEAK';
  if (len < 6) return 'FAIR';
  if (len < 9) return 'GOOD';
  return 'STRONG';
};
const strengthColor = (len) => {
  if (len < 4) return '#ff2d55';
  if (len < 6) return '#ff6b00';
  if (len < 9) return '#ffd700';
  return '#00ff88';
};

const RegisterPage = () => {
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '', role: 'citizen' });
  const [loading, setLoading] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const set = (key) => (e) => setForm(f => ({ ...f, [key]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.email || !form.password) return toast.error('Please fill all fields');
    if (form.password !== form.confirm) return toast.error('Passwords do not match');
    if (form.password.length < 6) return toast.error('Password must be at least 6 characters');
    setLoading(true);
    try {
      await register(form.name, form.email, form.password, form.role);
      toast.success('Account created! Welcome to RESQAI.');
      navigate('/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Registration failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen auth-bg hex-pattern flex items-center justify-center relative"
      style={{ fontFamily: "'Exo 2', sans-serif" }}>

      {/* corner accents */}
      <div className="absolute top-6 left-6  w-14 h-14 border-l-2 border-t-2 border-cyan-500/30" />
      <div className="absolute bottom-6 right-6 w-14 h-14 border-r-2 border-b-2 border-cyan-500/30" />

      {/* status bar */}
      <div className="absolute top-0 inset-x-0 h-8 flex items-center px-6"
        style={{ background: 'rgba(0,212,255,0.04)', borderBottom: '1px solid rgba(0,212,255,0.08)' }}>
        <div className="flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full status-dot-active" />
          <span className="text-xs text-cyan-400 tracking-widest" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
            NEW OPERATOR REGISTRATION
          </span>
        </div>
        <div className="ml-auto text-xs text-cyan-400/35 tracking-wider" style={{ fontFamily: 'Share Tech Mono, monospace' }}>
          {new Date().toISOString().slice(0,10)}
        </div>
      </div>

      <div className="w-full max-w-lg px-6 py-10 relative z-10">
        {/* Logo link */}
        <div className="text-center mb-6">
          <Link to="/login">
            <h1 className="text-3xl font-bold tracking-wider"
              style={{ fontFamily: "'Rajdhani', sans-serif", color: '#00d4ff', textShadow: '0 0 15px rgba(0,212,255,0.3)' }}>
              RESQ<span style={{ color: '#ff2d55' }}>AI</span>
            </h1>
          </Link>
          <p className="text-xs tracking-widest mt-1"
            style={{ color: 'rgba(0,212,255,0.4)', fontFamily: 'Share Tech Mono, monospace' }}>
            OPERATOR REGISTRATION
          </p>
        </div>

        <div className="cyber-card rounded-xl p-8 relative"
          style={{ border: '1px solid rgba(0,212,255,0.15)' }}>
          <div className="absolute top-0 left-8 right-8 h-px"
            style={{ background: 'linear-gradient(90deg, transparent, rgba(0,212,255,0.5), transparent)' }} />

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-xs mb-2 tracking-widest"
                style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>FULL NAME</label>
              <input type="text" value={form.name} onChange={set('name')} placeholder="Enter your full name"
                className="w-full cyber-input rounded-lg px-4 py-3 text-sm" />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs mb-2 tracking-widest"
                style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>EMAIL ADDRESS</label>
              <input type="email" value={form.email} onChange={set('email')} placeholder="operator@resqai.com"
                className="w-full cyber-input rounded-lg px-4 py-3 text-sm" />
            </div>

            {/* Role selector */}
            <div>
              <label className="block text-xs mb-2 tracking-widest"
                style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>ACCESS LEVEL</label>
              <div className="grid grid-cols-3 gap-2">
                {ROLES.map(r => (
                  <button key={r.value} type="button" onClick={() => setForm(f => ({ ...f, role: r.value }))}
                    className="py-3 px-2 rounded-lg text-center transition-all cursor-pointer"
                    style={{
                      background: form.role === r.value ? 'rgba(0,212,255,0.12)' : 'rgba(5,13,26,0.7)',
                      border: `1px solid ${form.role === r.value ? 'rgba(0,212,255,0.5)' : 'rgba(0,212,255,0.1)'}`,
                      boxShadow: form.role === r.value ? '0 0 12px rgba(0,212,255,0.15)' : 'none',
                    }}>
                    <div className="text-xl">{r.icon}</div>
                    <div className="text-xs font-bold mt-1 tracking-wider"
                      style={{ fontFamily: "'Rajdhani', sans-serif", color: form.role === r.value ? '#00d4ff' : 'rgba(0,212,255,0.35)' }}>
                      {r.label}
                    </div>
                    <div className="text-xs mt-0.5" style={{ color: 'rgba(0,212,255,0.25)', fontSize: '0.6rem' }}>
                      {r.desc}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Passwords */}
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs mb-2 tracking-widest"
                  style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>PASSWORD</label>
                <input type="password" value={form.password} onChange={set('password')} placeholder="Min 6 chars"
                  className="w-full cyber-input rounded-lg px-4 py-3 text-sm" />
              </div>
              <div>
                <label className="block text-xs mb-2 tracking-widest"
                  style={{ color: 'rgba(0,212,255,0.55)', fontFamily: 'Share Tech Mono, monospace' }}>CONFIRM</label>
                <input type="password" value={form.confirm} onChange={set('confirm')} placeholder="Repeat password"
                  className="w-full cyber-input rounded-lg px-4 py-3 text-sm" />
              </div>
            </div>

            {/* Strength bar */}
            {form.password.length > 0 && (
              <div className="flex items-center gap-2">
                <div className="flex flex-1 gap-1 h-1">
                  {[1,2,3,4].map(i => (
                    <div key={i} className="flex-1 rounded-full transition-all duration-300"
                      style={{ background: form.password.length >= i * 2 ? strengthColor(form.password.length) : 'rgba(255,255,255,0.08)' }} />
                  ))}
                </div>
                <span className="text-xs" style={{ fontFamily: 'Share Tech Mono, monospace', color: strengthColor(form.password.length), fontSize: '0.65rem' }}>
                  {strengthLabel(form.password.length)}
                </span>
              </div>
            )}

            <button type="submit" disabled={loading}
              className="w-full py-3 rounded-lg font-bold tracking-widest transition-all duration-200"
              style={{
                fontFamily: "'Rajdhani', sans-serif",
                background: 'linear-gradient(135deg, rgba(0,212,255,0.75), rgba(0,140,200,0.9))',
                border: '1px solid rgba(0,212,255,0.5)',
                color: '#020409',
                fontWeight: '700',
                boxShadow: '0 0 20px rgba(0,212,255,0.2)',
                fontSize: '0.95rem',
                letterSpacing: '0.1em'
              }}>
              {loading
                ? <span className="flex items-center justify-center gap-2"><div className="cyber-spinner w-4 h-4" />REGISTERING...</span>
                : '▶  CREATE OPERATOR ACCOUNT'}
            </button>
          </form>

          <div className="mt-5 pt-5 text-center"
            style={{ borderTop: '1px solid rgba(0,212,255,0.08)' }}>
            <p className="text-xs" style={{ color: 'rgba(0,212,255,0.35)', fontFamily: 'Share Tech Mono, monospace' }}>
              ALREADY REGISTERED?{' '}
              <Link to="/login" className="text-cyan-400 hover:underline transition-all">SIGN IN</Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default RegisterPage;
