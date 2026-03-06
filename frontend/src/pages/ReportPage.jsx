import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { createIncident } from '../utils/api';

const INCIDENT_TYPES = ['Fire','Road Accident','Flood','Power Outage','Medical Emergency','Water Leak'];
const TYPE_ICON = { Fire:'🔥','Road Accident':'🚗',Flood:'🌊','Power Outage':'⚡','Medical Emergency':'🚑','Water Leak':'💧' };
const PRIORITY_COLOR = { Critical:'#ef4444', High:'#f97316', Medium:'#eab308', Low:'#22c55e' };

const ReportPage = () => {
  const [form, setForm] = useState({
    incidentType: 'Fire',
    severity: 'High',
    description: '',
    latitude: 13.0827,
    longitude: 80.2707,
  });
  const [loading,   setLoading]   = useState(false);
  const [submitted, setSubmitted] = useState(null);

  const set = (k) => (e) => setForm(f => ({ ...f, [k]: e.target.value }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.description.trim()) return toast.error('Please enter a description');
    setLoading(true);
    try {
      const res = await createIncident({ ...form, latitude: parseFloat(form.latitude), longitude: parseFloat(form.longitude) });
      setSubmitted(res.data.incident);
      toast.success('Incident reported successfully!');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Failed to submit report');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSubmitted(null);
    setForm({ incidentType:'Fire', severity:'High', description:'', latitude:13.0827, longitude:80.2707 });
  };

  return (
    <div className="h-full overflow-y-auto p-6"
      style={{ background:'linear-gradient(135deg,#020b18,#041428)', fontFamily:"'Exo 2',sans-serif" }}>
      <div className="max-w-2xl mx-auto">

        {/* Header */}
        <div className="mb-6">
          <h1 className="text-2xl font-black tracking-widest"
            style={{ fontFamily:"'Rajdhani',sans-serif", color:'#00d4ff' }}>
            📋 REPORT INCIDENT
          </h1>
          <p className="text-xs mt-1" style={{ color:'rgba(0,212,255,0.4)', fontFamily:'Share Tech Mono,monospace' }}>
            Submit emergency to RESQAI command center — AI will score priority automatically
          </p>
          <div className="mt-2 h-px" style={{ background:'linear-gradient(90deg,#00d4ff,transparent)' }} />
        </div>

        {!submitted ? (
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Incident Type Grid */}
            <div>
              <label className="block text-xs mb-3 tracking-widest font-bold"
                style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                INCIDENT TYPE
              </label>
              <div className="grid grid-cols-3 gap-2">
                {INCIDENT_TYPES.map(t=>(
                  <button key={t} type="button" onClick={()=>setForm(f=>({...f,incidentType:t}))}
                    className="p-3 rounded-xl text-center transition-all"
                    style={{
                      background: form.incidentType===t ? 'rgba(0,212,255,0.12)' : 'rgba(5,13,26,0.7)',
                      border: `1px solid ${form.incidentType===t ? 'rgba(0,212,255,0.4)' : 'rgba(0,212,255,0.1)'}`,
                      boxShadow: form.incidentType===t ? '0 0 14px rgba(0,212,255,0.12)' : 'none',
                    }}>
                    <div className="text-2xl mb-1">{TYPE_ICON[t]}</div>
                    <div className="text-xs font-bold"
                      style={{ color: form.incidentType===t ? '#00d4ff' : 'rgba(255,255,255,0.4)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>
                      {t.toUpperCase()}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {/* Severity */}
            <div>
              <label className="block text-xs mb-3 tracking-widest font-bold"
                style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                SEVERITY LEVEL
              </label>
              <div className="grid grid-cols-3 gap-3">
                {[['High','#ef4444'],['Medium','#eab308'],['Low','#22c55e']].map(([s,col])=>(
                  <button key={s} type="button" onClick={()=>setForm(f=>({...f,severity:s}))}
                    className="py-3 rounded-xl font-bold text-sm tracking-widest transition-all"
                    style={{
                      background: form.severity===s ? `${col}18` : 'rgba(5,13,26,0.7)',
                      border: `1px solid ${form.severity===s ? col+'50' : 'rgba(255,255,255,0.08)'}`,
                      color: form.severity===s ? col : 'rgba(255,255,255,0.35)',
                      fontFamily:"'Rajdhani',sans-serif",
                    }}>
                    {s.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            {/* Description */}
            <div>
              <label className="block text-xs mb-2 tracking-widest font-bold"
                style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                DESCRIPTION
              </label>
              <textarea value={form.description} onChange={set('description')} rows={4}
                placeholder="Describe the emergency situation in detail..."
                className="w-full cyber-input rounded-xl px-4 py-3 text-sm resize-none" />
            </div>

            {/* Location */}
            <div>
              <label className="block text-xs mb-2 tracking-widest font-bold"
                style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                INCIDENT LOCATION
              </label>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs mb-1" style={{ color:'rgba(255,255,255,0.3)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>LATITUDE</label>
                  <input type="number" step="0.0001" value={form.latitude} onChange={set('latitude')}
                    className="w-full cyber-input rounded-xl px-4 py-3 text-sm" />
                </div>
                <div>
                  <label className="block text-xs mb-1" style={{ color:'rgba(255,255,255,0.3)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>LONGITUDE</label>
                  <input type="number" step="0.0001" value={form.longitude} onChange={set('longitude')}
                    className="w-full cyber-input rounded-xl px-4 py-3 text-sm" />
                </div>
              </div>
              <div className="flex items-center gap-3 mt-2 text-xs p-2 rounded-lg"
                style={{ background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.1)' }}>
                <span>📍</span>
                <span style={{ color:'rgba(0,212,255,0.5)', fontFamily:'Share Tech Mono,monospace' }}>
                  Default: Chennai, Tamil Nadu (adjust coordinates as needed)
                </span>
              </div>
            </div>

            {/* Timestamp */}
            <div className="flex items-center gap-3 px-4 py-3 rounded-xl"
              style={{ background:'rgba(0,0,0,0.3)', border:'1px solid rgba(255,255,255,0.05)' }}>
              <span className="text-lg">⏰</span>
              <div>
                <p className="text-xs" style={{ color:'rgba(255,255,255,0.4)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>AUTO-GENERATED TIMESTAMP</p>
                <p className="text-xs font-bold" style={{ color:'rgba(0,212,255,0.7)', fontFamily:'Share Tech Mono,monospace' }}>
                  {new Date().toLocaleString()}
                </p>
              </div>
            </div>

            <button type="submit" disabled={loading}
              className="w-full py-4 rounded-xl font-black tracking-widest text-sm transition-all"
              style={{
                fontFamily:"'Rajdhani',sans-serif",
                background: loading ? 'rgba(255,45,85,0.2)' : 'linear-gradient(135deg,rgba(255,45,85,0.9),rgba(180,0,40,0.95))',
                border: '1px solid rgba(255,45,85,0.5)',
                color: 'white',
                boxShadow: loading ? 'none' : '0 0 28px rgba(255,45,85,0.25)',
                fontSize:'1rem',
                letterSpacing:'0.15em'
              }}>
              {loading
                ? <span className="flex items-center justify-center gap-2"><div className="cyber-spinner w-5 h-5" />SUBMITTING REPORT...</span>
                : '🚨  SUBMIT EMERGENCY REPORT'}
            </button>
          </form>

        ) : (
          /* Success card */
          <div className="rounded-2xl p-8 text-center"
            style={{ background:'rgba(5,13,26,0.9)', border:`2px solid ${PRIORITY_COLOR[submitted.priority]}40` }}>
            <div className="text-6xl mb-4">✅</div>
            <h2 className="text-2xl font-black tracking-widest mb-1"
              style={{ fontFamily:"'Rajdhani',sans-serif", color:'#22c55e' }}>INCIDENT LOGGED</h2>
            <p className="text-xs mb-6" style={{ color:'rgba(255,255,255,0.35)', fontFamily:'Share Tech Mono,monospace' }}>
              ID: {submitted._id || submitted.id}
            </p>

            <div className="grid grid-cols-2 gap-3 mb-6 text-left">
              {[
                ['INCIDENT TYPE', `${TYPE_ICON[submitted.incidentType]} ${submitted.incidentType}`],
                ['SEVERITY', submitted.severity],
                ['AI PRIORITY', submitted.priority],
                ['STATUS', submitted.status],
              ].map(([k,v])=>(
                <div key={k} className="p-3 rounded-xl" style={{ background:'rgba(0,0,0,0.4)' }}>
                  <p className="text-xs mb-1" style={{ color:'rgba(0,212,255,0.5)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>{k}</p>
                  <p className="text-sm font-black" style={{ color: k==='AI PRIORITY' ? PRIORITY_COLOR[v] : 'white' }}>{v}</p>
                </div>
              ))}
            </div>

            {submitted.recommendations?.length > 0 && (
              <div className="rounded-xl p-4 mb-6 text-left"
                style={{ background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.15)' }}>
                <p className="text-xs font-black tracking-widest mb-3"
                  style={{ color:'#00d4ff', fontFamily:'Share Tech Mono,monospace' }}>🤖 AI RECOMMENDATIONS</p>
                {submitted.recommendations.map((r,i)=>(
                  <div key={i} className="flex gap-2 text-xs mb-1.5">
                    <span style={{ color:'#00d4ff' }}>{i+1}.</span>
                    <span style={{ color:'rgba(255,255,255,0.6)' }}>{r}</span>
                  </div>
                ))}
              </div>
            )}

            <button onClick={reset}
              className="w-full py-3 rounded-xl font-black tracking-widest"
              style={{ fontFamily:"'Rajdhani',sans-serif", background:'linear-gradient(135deg,rgba(0,212,255,0.8),rgba(0,140,200,0.9))', color:'#020409', fontSize:'0.95rem', letterSpacing:'0.1em' }}>
              ▶  REPORT ANOTHER INCIDENT
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportPage;
