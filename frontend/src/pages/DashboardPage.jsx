import React, { useState, useEffect, useRef, useCallback } from 'react';
import { toast } from 'react-toastify';
import { getIncidents, getResources, updateStatus, dispatchResource } from '../utils/api';

// ─── Constants ────────────────────────────────────────────────────────────────
const PRIORITY_COLOR = { Critical: '#ef4444', High: '#f97316', Medium: '#eab308', Low: '#22c55e' };
const PRIORITY_BADGE = {
  Critical: 'badge-critical',
  High:     'badge-high',
  Medium:   'badge-medium',
  Low:      'badge-low',
};
const STATUS_COLOR = {
  Reported:    'bg-blue-500/15 text-blue-400',
  Assigned:    'bg-purple-500/15 text-purple-400',
  'In Progress':'bg-orange-500/15 text-orange-400',
  Resolved:    'bg-green-500/15 text-green-400',
};
const TYPE_ICON = {
  Fire: '🔥', 'Road Accident': '🚗', Flood: '🌊',
  'Power Outage': '⚡', 'Medical Emergency': '🚑', 'Water Leak': '💧'
};
const RES_ICON = { Ambulance: '🚑', 'Police Unit': '🚓', 'Fire Truck': '🚒', 'Repair Team': '🔧' };
const CENTER   = { lat: 13.0827, lng: 80.2707 };
const SCALE    = 8500;
const HEATMAP  = [
  { lat: 13.078, lng: 80.268, r: 0.9, label: 'Fire Risk'     },
  { lat: 13.083, lng: 80.274, r: 0.75, label: 'Accident Zone' },
  { lat: 13.069, lng: 80.262, r: 0.8,  label: 'Flood Prone'   },
  { lat: 13.091, lng: 80.281, r: 0.5,  label: 'Grid Weak'     },
  { lat: 13.076, lng: 80.258, r: 0.6,  label: 'High Traffic'  },
];

const timeAgo = (iso) => {
  const m = Math.floor((Date.now() - new Date(iso)) / 60000);
  return m < 1 ? 'Just now' : m < 60 ? `${m}m ago` : `${Math.floor(m/60)}h ago`;
};

const haversine = (la1, lo1, la2, lo2) => {
  const R = 6371, dLat = (la2-la1)*Math.PI/180, dLon = (lo2-lo1)*Math.PI/180;
  const a = Math.sin(dLat/2)**2 + Math.cos(la1*Math.PI/180)*Math.cos(la2*Math.PI/180)*Math.sin(dLon/2)**2;
  return R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
};

// ─── City Map ─────────────────────────────────────────────────────────────────
const CityMap = ({ incidents, resources, selected, onSelect, heatmap }) => {
  const ref = useRef(null);

  const toXY = (lat, lng, w, h) => ({
    x: (lng - CENTER.lng) * SCALE + w / 2,
    y: (CENTER.lat - lat) * SCALE + h / 2,
  });

  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d');
    const W = c.width, H = c.height;
    ctx.clearRect(0,0,W,H);

    // background
    ctx.fillStyle = '#030d1c'; ctx.fillRect(0,0,W,H);

    // grid
    ctx.strokeStyle = 'rgba(0,200,255,0.04)'; ctx.lineWidth = 1;
    for (let x=0;x<W;x+=40){ ctx.beginPath();ctx.moveTo(x,0);ctx.lineTo(x,H);ctx.stroke(); }
    for (let y=0;y<H;y+=40){ ctx.beginPath();ctx.moveTo(0,y);ctx.lineTo(W,y);ctx.stroke(); }

    // roads
    [[[13.06,80.24],[13.10,80.30]],[[13.08,80.25],[13.08,80.29]],
     [[13.07,80.26],[13.10,80.26]],[[13.09,80.27],[13.06,80.28]]].forEach(([a,b]) => {
      const pa = toXY(a[0],a[1],W,H), pb = toXY(b[0],b[1],W,H);
      ctx.strokeStyle='rgba(0,212,255,0.1)'; ctx.lineWidth=6;
      ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);ctx.stroke();
      ctx.strokeStyle='rgba(0,212,255,0.18)'; ctx.lineWidth=1;
      ctx.beginPath();ctx.moveTo(pa.x,pa.y);ctx.lineTo(pb.x,pb.y);ctx.stroke();
    });

    // heatmap
    if (heatmap) HEATMAP.forEach(z => {
      const p = toXY(z.lat,z.lng,W,H);
      const g = ctx.createRadialGradient(p.x,p.y,0,p.x,p.y,65*z.r);
      g.addColorStop(0,`rgba(239,68,68,${z.r*0.5})`);
      g.addColorStop(0.5,`rgba(249,115,22,${z.r*0.22})`);
      g.addColorStop(1,'transparent');
      ctx.fillStyle=g; ctx.beginPath();ctx.arc(p.x,p.y,65*z.r,0,2*Math.PI);ctx.fill();
    });

    // resources
    resources.forEach(r => {
      const p = toXY(r.latitude||r.lat, r.longitude||r.lng, W, H);
      const col = r.availability ? '#22c55e' : '#ef4444';
      ctx.fillStyle = col+'28'; ctx.beginPath();ctx.arc(p.x,p.y,10,0,2*Math.PI);ctx.fill();
      ctx.font='11px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(RES_ICON[r.type]||'🔧', p.x, p.y);
      ctx.fillStyle=col+'90'; ctx.font='7px monospace';
      ctx.fillText(r.name?.split(' ').pop()||'', p.x, p.y+14);
    });

    // incidents
    incidents.forEach(inc => {
      const p = toXY(inc.latitude||inc.lat, inc.longitude||inc.lng, W, H);
      const col = PRIORITY_COLOR[inc.priority]||'#fff';
      const isSel = selected?._id === inc._id || selected?.id === inc._id;

      ctx.strokeStyle = col+'55'; ctx.lineWidth = isSel ? 3 : 1;
      ctx.beginPath();ctx.arc(p.x,p.y,isSel?22:17,0,2*Math.PI);ctx.stroke();
      ctx.strokeStyle = col+'22'; ctx.lineWidth=1;
      ctx.beginPath();ctx.arc(p.x,p.y,isSel?30:24,0,2*Math.PI);ctx.stroke();

      ctx.fillStyle = col+(isSel?'ff':'cc');
      ctx.beginPath();ctx.arc(p.x,p.y,isSel?13:11,0,2*Math.PI);ctx.fill();
      ctx.font=(isSel?'12':'10')+'px serif'; ctx.textAlign='center'; ctx.textBaseline='middle';
      ctx.fillText(TYPE_ICON[inc.incidentType]||'⚠',p.x,p.y);

      if (isSel) {
        ctx.fillStyle='rgba(0,0,0,0.85)'; ctx.strokeStyle=col; ctx.lineWidth=1;
        ctx.beginPath(); ctx.roundRect(p.x-60,p.y-50,120,28,5); ctx.fill(); ctx.stroke();
        ctx.fillStyle=col; ctx.font='bold 9px monospace'; ctx.textAlign='center';
        ctx.fillText(inc.incidentType?.toUpperCase()||'', p.x, p.y-40);
        ctx.fillStyle='rgba(255,255,255,0.5)'; ctx.font='7px monospace';
        ctx.fillText(`${inc.priority} · ${inc.status}`, p.x, p.y-30);
      }
    });

    // centre crosshair
    const cp = toXY(CENTER.lat,CENTER.lng,W,H);
    ctx.strokeStyle='rgba(0,212,255,0.4)'; ctx.lineWidth=1;
    ctx.beginPath();ctx.moveTo(cp.x-14,cp.y);ctx.lineTo(cp.x+14,cp.y);ctx.stroke();
    ctx.beginPath();ctx.moveTo(cp.x,cp.y-14);ctx.lineTo(cp.x,cp.y+14);ctx.stroke();
    ctx.strokeStyle='rgba(0,212,255,0.25)';
    ctx.beginPath();ctx.arc(cp.x,cp.y,7,0,2*Math.PI);ctx.stroke();

  }, [incidents, resources, selected, heatmap]);

  const handleClick = useCallback(e => {
    const c = ref.current; if (!c) return;
    const rect = c.getBoundingClientRect();
    const cx = (e.clientX - rect.left) * (c.width / rect.width);
    const cy = (e.clientY - rect.top)  * (c.height / rect.height);
    for (const inc of incidents) {
      const p = { x:(( (inc.longitude||inc.lng)-CENTER.lng)*SCALE+c.width/2), y:((CENTER.lat-(inc.latitude||inc.lat))*SCALE+c.height/2) };
      if (Math.hypot(cx-p.x,cy-p.y)<16){ onSelect(inc); return; }
    }
    onSelect(null);
  },[incidents, onSelect]);

  return (
    <div className="relative w-full h-full rounded-xl overflow-hidden"
      style={{ border: '1px solid rgba(0,212,255,0.12)' }}>
      <canvas ref={ref} width={800} height={560} onClick={handleClick}
        className="w-full h-full cursor-crosshair" style={{ background: '#030d1c' }} />
      <div className="absolute top-3 right-3 px-2 py-1 rounded text-xs"
        style={{ background: 'rgba(0,0,0,0.7)', border: '1px solid rgba(0,212,255,0.2)', color: 'rgba(0,212,255,0.7)', fontFamily: 'Share Tech Mono, monospace' }}>
        📍 Chennai, Tamil Nadu
      </div>
    </div>
  );
};

// ─── Dashboard Page ───────────────────────────────────────────────────────────
const DashboardPage = () => {
  const [incidents,  setIncidents]  = useState([]);
  const [resources,  setResources]  = useState([]);
  const [selected,   setSelected]   = useState(null);
  const [heatmap,    setHeatmap]    = useState(false);
  const [filter,     setFilter]     = useState('All');
  const [tab,        setTab]        = useState('dashboard');
  const [loading,    setLoading]    = useState(true);

  const fetchAll = useCallback(async () => {
    try {
      const [iRes, rRes] = await Promise.all([getIncidents(), getResources()]);
      setIncidents(iRes.data.incidents || []);
      setResources(rRes.data.resources || []);
    } catch { /* use demo data on error */ } finally { setLoading(false); }
  }, []);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  const handleUpdateStatus = async (id, status) => {
    try {
      await updateStatus(id, status);
      setIncidents(prev => prev.map(i => (i._id===id||i.id===id) ? {...i,status} : i));
      if (selected && (selected._id===id||selected.id===id)) setSelected(p => ({...p,status}));
      toast.success(`Status → ${status}`);
    } catch { toast.error('Failed to update status'); }
  };

  const handleDispatch = async (incidentId, resourceType) => {
    try {
      const res = await dispatchResource(incidentId, resourceType);
      toast.success(res.data.message);
      fetchAll();
    } catch (err) { toast.error(err.response?.data?.message || 'Dispatch failed'); }
  };

  const stats = {
    total:    incidents.length,
    critical: incidents.filter(i => i.priority==='Critical' && i.status!=='Resolved').length,
    active:   incidents.filter(i => i.status==='In Progress').length,
    resolved: incidents.filter(i => i.status==='Resolved').length,
    units:    `${resources.filter(r=>r.availability).length}/${resources.length}`,
  };

  const filtered = incidents.filter(i =>
    filter==='All' || i.priority===filter || i.status===filter
  );

  if (loading) return (
    <div className="flex items-center justify-center h-full"
      style={{ background: 'linear-gradient(135deg,#020b18,#041428)' }}>
      <div className="text-center">
        <div className="cyber-spinner w-10 h-10 mx-auto mb-3" />
        <p className="text-cyan-400 text-xs tracking-widest" style={{ fontFamily:'Share Tech Mono,monospace' }}>
          LOADING COMMAND CENTER...
        </p>
      </div>
    </div>
  );

  return (
    <div className="flex flex-col h-screen overflow-hidden"
      style={{ background:'linear-gradient(135deg,#020b18 0%,#041428 60%,#020b18 100%)', fontFamily:"'Exo 2',sans-serif" }}>

      {/* ── Top bar ──────────────────────────────────── */}
      <header className="shrink-0 flex items-center justify-between px-4 py-2"
        style={{ background:'rgba(3,10,22,0.95)', borderBottom:'1px solid rgba(0,212,255,0.1)', backdropFilter:'blur(10px)' }}>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 px-2 py-1 rounded"
            style={{ background:'rgba(255,45,85,0.1)', border:'1px solid rgba(255,45,85,0.2)' }}>
            <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse" />
            <span className="text-xs text-red-400" style={{ fontFamily:'Share Tech Mono,monospace' }}>LIVE</span>
          </div>
          <span className="text-xs text-cyan-400/50" style={{ fontFamily:'Share Tech Mono,monospace' }}>
            {new Date().toLocaleString()}
          </span>
        </div>

        <nav className="flex gap-1">
          {[['dashboard','🗂 OVERVIEW'],['resources','🚑 RESOURCES'],['analytics','📊 ANALYTICS']].map(([t,l])=>(
            <button key={t} onClick={()=>setTab(t)}
              className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider transition-all"
              style={{
                background: tab===t ? 'rgba(0,212,255,0.12)' : 'transparent',
                color: tab===t ? '#00d4ff' : 'rgba(255,255,255,0.35)',
                border: tab===t ? '1px solid rgba(0,212,255,0.3)' : '1px solid transparent',
                fontFamily:'Share Tech Mono,monospace'
              }}>{l}</button>
          ))}
        </nav>

        <button onClick={fetchAll}
          className="px-3 py-1.5 rounded-lg text-xs font-bold tracking-wider transition-all"
          style={{ background:'rgba(0,212,255,0.08)', border:'1px solid rgba(0,212,255,0.2)', color:'#00d4ff', fontFamily:'Share Tech Mono,monospace' }}>
          ↻ REFRESH
        </button>
      </header>

      {/* ── Stats bar ────────────────────────────────── */}
      <div className="shrink-0 grid grid-cols-5 gap-3 px-4 py-2"
        style={{ background:'rgba(3,10,22,0.7)', borderBottom:'1px solid rgba(0,212,255,0.07)' }}>
        {[['⚠','TOTAL','total','#00d4ff'],['🚨','CRITICAL','critical','#ef4444'],
          ['⚡','IN PROGRESS','active','#f97316'],['✅','RESOLVED','resolved','#22c55e'],
          ['🚑','UNITS AVAIL','units','#a855f7']].map(([icon,label,key,col])=>(
          <div key={key} className="flex items-center gap-3 px-3 py-2 rounded-xl"
            style={{ background:'rgba(0,0,0,0.3)', border:`1px solid ${col}18` }}>
            <span className="text-xl">{icon}</span>
            <div>
              <p className="text-lg font-black leading-none" style={{ color:col }}>{stats[key]}</p>
              <p className="text-xs" style={{ color:'rgba(255,255,255,0.35)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.62rem' }}>{label}</p>
            </div>
          </div>
        ))}
      </div>

      {/* ── Main panels ──────────────────────────────── */}
      <div className="flex-1 overflow-hidden">

        {/* DASHBOARD TAB */}
        {tab==='dashboard' && (
          <div className="flex h-full">
            {/* Left — incident list */}
            <div className="w-68 shrink-0 flex flex-col" style={{ width:'268px', borderRight:'1px solid rgba(0,212,255,0.08)' }}>
              <div className="px-3 py-2 flex items-center justify-between shrink-0"
                style={{ borderBottom:'1px solid rgba(0,212,255,0.07)' }}>
                <span className="text-xs font-bold tracking-widest"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                  INCIDENT FEED
                </span>
                <select value={filter} onChange={e=>setFilter(e.target.value)}
                  className="text-xs px-2 py-1 rounded-lg outline-none"
                  style={{ background:'rgba(0,0,0,0.5)', border:'1px solid rgba(255,255,255,0.1)', color:'rgba(255,255,255,0.5)' }}>
                  {['All','Critical','High','Medium','Low','Reported','Assigned','In Progress','Resolved'].map(f=>(
                    <option key={f}>{f}</option>
                  ))}
                </select>
              </div>
              <div className="flex-1 overflow-y-auto">
                {filtered.length===0
                  ? <div className="text-center py-10 text-xs" style={{ color:'rgba(255,255,255,0.25)', fontFamily:'Share Tech Mono,monospace' }}>NO INCIDENTS</div>
                  : filtered.map(inc => (
                    <div key={inc._id||inc.id} onClick={()=>setSelected(inc)}
                      className="px-3 py-3 cursor-pointer transition-all border-l-2"
                      style={{
                        borderLeftColor: (selected?._id||selected?.id)===(inc._id||inc.id) ? PRIORITY_COLOR[inc.priority] : 'transparent',
                        background: (selected?._id||selected?.id)===(inc._id||inc.id) ? 'rgba(0,212,255,0.04)' : 'transparent',
                        borderBottom:'1px solid rgba(255,255,255,0.03)'
                      }}>
                      <div className="flex items-center justify-between mb-1">
                        <div className="flex items-center gap-1.5">
                          <span className="text-sm">{TYPE_ICON[inc.incidentType]}</span>
                          <span className="text-xs font-bold" style={{ color:'rgba(255,255,255,0.8)' }}>{inc.incidentType}</span>
                        </div>
                        <span className={`px-1.5 py-0.5 rounded-full text-xs font-bold ${PRIORITY_BADGE[inc.priority]}`}>
                          {inc.priority}
                        </span>
                      </div>
                      <p className="text-xs mb-1 truncate" style={{ color:'rgba(255,255,255,0.35)' }}>{inc.description}</p>
                      <div className="flex items-center justify-between">
                        <span className={`px-1.5 py-0.5 rounded-full text-xs ${STATUS_COLOR[inc.status]}`}>{inc.status}</span>
                        <span className="text-xs" style={{ color:'rgba(255,255,255,0.25)', fontFamily:'Share Tech Mono,monospace' }}>
                          {timeAgo(inc.createdAt)}
                        </span>
                      </div>
                    </div>
                  ))
                }
              </div>
            </div>

            {/* Center — map */}
            <div className="flex-1 flex flex-col p-3 gap-2 min-w-0">
              <div className="flex items-center justify-between shrink-0">
                <span className="text-xs font-bold tracking-widest"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>
                  🗺 LIVE CITY MAP
                </span>
                <button onClick={()=>setHeatmap(h=>!h)}
                  className="px-3 py-1 rounded-lg text-xs font-bold transition-all"
                  style={{
                    background: heatmap ? 'rgba(239,68,68,0.15)' : 'rgba(0,0,0,0.4)',
                    border: `1px solid ${heatmap ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.1)'}`,
                    color: heatmap ? '#f87171' : 'rgba(255,255,255,0.4)',
                    fontFamily:'Share Tech Mono,monospace'
                  }}>
                  🌡 HEATMAP {heatmap ? 'ON' : 'OFF'}
                </button>
              </div>
              <div className="flex-1 min-h-0">
                <CityMap incidents={incidents} resources={resources}
                  selected={selected} onSelect={setSelected} heatmap={heatmap} />
              </div>
            </div>

            {/* Right — detail panel */}
            <div className="w-76 shrink-0 overflow-y-auto"
              style={{ width:'296px', borderLeft:'1px solid rgba(0,212,255,0.08)' }}>
              {selected ? (
                <div className="p-3 space-y-3">
                  {/* Header */}
                  <div className="rounded-xl p-3"
                    style={{ background:'rgba(0,0,0,0.35)', border:'1px solid rgba(255,255,255,0.05)' }}>
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex items-center gap-2">
                        <span className="text-2xl">{TYPE_ICON[selected.incidentType]}</span>
                        <div>
                          <p className="text-sm font-black text-white">{selected.incidentType}</p>
                          <p className="text-xs" style={{ color:'rgba(0,212,255,0.5)', fontFamily:'Share Tech Mono,monospace' }}>
                            {(selected._id||selected.id)?.slice(-8)}
                          </p>
                        </div>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-xs font-black ${PRIORITY_BADGE[selected.priority]}`}>
                        {selected.priority}
                      </span>
                    </div>
                    <p className="text-xs p-2 rounded-lg" style={{ color:'rgba(255,255,255,0.55)', background:'rgba(0,0,0,0.3)' }}>
                      {selected.description}
                    </p>
                    <div className="grid grid-cols-2 gap-2 mt-2">
                      {[['📍 COORDS',`${(selected.latitude||selected.lat)?.toFixed(3)},${(selected.longitude||selected.lng)?.toFixed(3)}`],
                        ['🕐 TIME', timeAgo(selected.createdAt)],
                        ['STATUS', selected.status],
                        ['UNIT', selected.assignedResource||'Unassigned']
                      ].map(([k,v])=>(
                        <div key={k} className="p-2 rounded-lg" style={{ background:'rgba(0,0,0,0.3)' }}>
                          <p className="text-xs" style={{ color:'rgba(0,212,255,0.5)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>{k}</p>
                          <p className="text-xs font-bold mt-0.5" style={{ color: v==='Unassigned' ? 'rgba(255,255,255,0.25)' : 'rgba(255,255,255,0.8)' }}>{v}</p>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* AI recommendations */}
                  <div className="rounded-xl p-3"
                    style={{ background:'rgba(0,212,255,0.04)', border:'1px solid rgba(0,212,255,0.15)' }}>
                    <p className="text-xs font-black tracking-widest mb-2"
                      style={{ color:'#00d4ff', fontFamily:'Share Tech Mono,monospace' }}>🤖 AI RECOMMENDATIONS</p>
                    {(selected.recommendations||[]).map((r,i)=>(
                      <div key={i} className="flex gap-2 text-xs p-2 rounded-lg mb-1.5"
                        style={{ background:'rgba(0,0,0,0.3)' }}>
                        <span style={{ color:'#00d4ff' }}>{i+1}.</span>
                        <span style={{ color:'rgba(255,255,255,0.65)' }}>{r}</span>
                      </div>
                    ))}
                  </div>

                  {/* Status update */}
                  <div className="rounded-xl p-3"
                    style={{ background:'rgba(0,0,0,0.3)', border:'1px solid rgba(255,255,255,0.05)' }}>
                    <p className="text-xs font-black tracking-widest mb-2"
                      style={{ color:'rgba(255,255,255,0.4)', fontFamily:'Share Tech Mono,monospace' }}>UPDATE STATUS</p>
                    <div className="grid grid-cols-2 gap-1.5">
                      {['Reported','Assigned','In Progress','Resolved'].map(s=>(
                        <button key={s} onClick={()=>handleUpdateStatus(selected._id||selected.id, s)}
                          className="py-1.5 rounded-lg text-xs font-bold transition-all"
                          style={{
                            background: selected.status===s ? 'rgba(0,212,255,0.15)' : 'rgba(0,0,0,0.4)',
                            border: `1px solid ${selected.status===s ? 'rgba(0,212,255,0.4)' : 'rgba(255,255,255,0.07)'}`,
                            color: selected.status===s ? '#00d4ff' : 'rgba(255,255,255,0.4)',
                            fontFamily:'Share Tech Mono,monospace', fontSize:'0.7rem'
                          }}>{s}</button>
                      ))}
                    </div>
                  </div>

                  {/* Dispatch */}
                  <div className="space-y-2">
                    {['Ambulance','Fire Truck','Police Unit','Repair Team'].map(type=>(
                      <button key={type}
                        onClick={()=>handleDispatch(selected._id||selected.id, type)}
                        className="w-full py-2 rounded-xl text-xs font-bold tracking-wider transition-all"
                        style={{ background:'rgba(255,45,85,0.1)', border:'1px solid rgba(255,45,85,0.25)', color:'#f87171', fontFamily:'Share Tech Mono,monospace' }}>
                        🚀 DISPATCH {type.toUpperCase()}
                      </button>
                    ))}
                  </div>

                  {/* Nearby units */}
                  <div className="rounded-xl p-3"
                    style={{ background:'rgba(0,0,0,0.3)', border:'1px solid rgba(255,255,255,0.05)' }}>
                    <p className="text-xs font-black tracking-widest mb-2"
                      style={{ color:'rgba(255,255,255,0.4)', fontFamily:'Share Tech Mono,monospace' }}>NEARBY UNITS</p>
                    {['Ambulance','Fire Truck','Police Unit'].map(type=>{
                      const avail = resources.filter(r=>r.type===type && r.availability);
                      if (!avail.length) return null;
                      const iLat = selected.latitude||selected.lat, iLng = selected.longitude||selected.lng;
                      const near = avail.reduce((b,r)=>haversine(iLat,iLng,r.latitude||r.lat,r.longitude||r.lng) < haversine(iLat,iLng,b.latitude||b.lat,b.longitude||b.lng)?r:b, avail[0]);
                      const dist = haversine(iLat,iLng,near.latitude||near.lat,near.longitude||near.lng).toFixed(1);
                      return (
                        <div key={type} className="flex items-center justify-between py-1.5"
                          style={{ borderBottom:'1px solid rgba(255,255,255,0.04)' }}>
                          <div className="flex items-center gap-2">
                            <span>{RES_ICON[type]}</span>
                            <div>
                              <p className="text-xs font-bold" style={{ color:'rgba(255,255,255,0.75)' }}>{near.name}</p>
                              <p className="text-xs" style={{ color:'#22c55e', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>Available</p>
                            </div>
                          </div>
                          <div className="text-right">
                            <p className="text-xs font-bold" style={{ color:'#00d4ff' }}>{dist} km</p>
                            <p className="text-xs" style={{ color:'rgba(255,255,255,0.3)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>
                              ~{Math.round(dist/0.5)} min
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center h-full text-center p-6">
                  <span className="text-5xl mb-3 opacity-20">🗺</span>
                  <p className="text-sm font-bold" style={{ color:'rgba(255,255,255,0.25)' }}>Select an incident</p>
                  <p className="text-xs mt-1" style={{ color:'rgba(255,255,255,0.15)', fontFamily:'Share Tech Mono,monospace' }}>
                    Click list item or map marker
                  </p>
                </div>
              )}
            </div>
          </div>
        )}

        {/* RESOURCES TAB */}
        {tab==='resources' && (
          <div className="p-4 overflow-y-auto h-full">
            <h2 className="text-sm font-black tracking-widest mb-4"
              style={{ color:'#00d4ff', fontFamily:'Share Tech Mono,monospace' }}>🚑 RESOURCE MANAGEMENT</h2>
            <div className="grid grid-cols-4 gap-3">
              {resources.map(res=>(
                <div key={res._id||res.id} className="rounded-xl p-4"
                  style={{ background:'rgba(0,0,0,0.4)', border:`1px solid ${res.availability ? 'rgba(34,197,94,0.2)' : 'rgba(239,68,68,0.2)'}` }}>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-3xl">{RES_ICON[res.type]}</span>
                    <span className={`px-2 py-1 rounded-full text-xs font-bold ${res.availability ? 'bg-green-500/15 text-green-400 border border-green-500/25' : 'bg-red-500/15 text-red-400 border border-red-500/25'}`}>
                      {res.status}
                    </span>
                  </div>
                  <p className="text-sm font-black text-white">{res.name}</p>
                  <p className="text-xs mt-0.5" style={{ color:'rgba(0,212,255,0.5)' }}>{res.type}</p>
                  <p className="text-xs mt-2" style={{ color:'rgba(255,255,255,0.3)', fontFamily:'Share Tech Mono,monospace', fontSize:'0.65rem' }}>
                    📍 {(res.latitude||res.lat)?.toFixed(4)}, {(res.longitude||res.lng)?.toFixed(4)}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ANALYTICS TAB */}
        {tab==='analytics' && (
          <div className="p-4 overflow-y-auto h-full">
            <h2 className="text-sm font-black tracking-widest mb-4"
              style={{ color:'#00d4ff', fontFamily:'Share Tech Mono,monospace' }}>📊 ANALYTICS & RISK PREDICTION</h2>
            <div className="grid grid-cols-3 gap-4">
              {/* by type */}
              <div className="rounded-xl p-4" style={{ background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-black tracking-widest mb-3"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>BY TYPE</p>
                {Object.entries(incidents.reduce((a,i)=>({...a,[i.incidentType]:(a[i.incidentType]||0)+1}),{})).map(([type,cnt])=>(
                  <div key={type} className="flex items-center gap-2 mb-2">
                    <span>{TYPE_ICON[type]}</span>
                    <div className="flex-1">
                      <div className="flex justify-between mb-0.5">
                        <span className="text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>{type}</span>
                        <span className="text-xs font-bold text-white">{cnt}</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background:'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full"
                          style={{ width:`${(cnt/Math.max(incidents.length,1))*100}%`, background:'linear-gradient(90deg,#ef4444,#f97316)' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* by priority */}
              <div className="rounded-xl p-4" style={{ background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-black tracking-widest mb-3"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>BY PRIORITY</p>
                {['Critical','High','Medium','Low'].map(p=>{
                  const cnt = incidents.filter(i=>i.priority===p).length;
                  return (
                    <div key={p} className="flex items-center gap-2 mb-2">
                      <div className="w-2 h-2 rounded-full shrink-0" style={{ background:PRIORITY_COLOR[p] }} />
                      <div className="flex-1">
                        <div className="flex justify-between mb-0.5">
                          <span className="text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>{p}</span>
                          <span className="text-xs font-bold" style={{ color:PRIORITY_COLOR[p] }}>{cnt}</span>
                        </div>
                        <div className="h-1.5 rounded-full" style={{ background:'rgba(255,255,255,0.08)' }}>
                          <div className="h-full rounded-full"
                            style={{ width:`${(cnt/Math.max(incidents.length,1))*100}%`, background:PRIORITY_COLOR[p] }} />
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* risk zones */}
              <div className="rounded-xl p-4" style={{ background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-black tracking-widest mb-3"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>RISK ZONES</p>
                {HEATMAP.map(z=>(
                  <div key={z.label} className="flex items-center gap-2 mb-2">
                    <div className="w-2 h-2 rounded-full shrink-0" style={{ background:`rgba(239,68,68,${z.r})` }} />
                    <div className="flex-1">
                      <div className="flex justify-between mb-0.5">
                        <span className="text-xs" style={{ color:'rgba(255,255,255,0.5)' }}>{z.label}</span>
                        <span className="text-xs font-bold" style={{ color:`rgba(239,68,68,${z.r+0.2})` }}>{Math.round(z.r*100)}%</span>
                      </div>
                      <div className="h-1.5 rounded-full" style={{ background:'rgba(255,255,255,0.08)' }}>
                        <div className="h-full rounded-full"
                          style={{ width:`${z.r*100}%`, background:'linear-gradient(90deg,rgba(239,68,68,0.7),rgba(249,115,22,0.7))' }} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* timeline */}
              <div className="col-span-3 rounded-xl p-4" style={{ background:'rgba(0,0,0,0.4)', border:'1px solid rgba(255,255,255,0.06)' }}>
                <p className="text-xs font-black tracking-widest mb-3"
                  style={{ color:'rgba(0,212,255,0.6)', fontFamily:'Share Tech Mono,monospace' }}>INCIDENT TIMELINE</p>
                <div className="relative pl-6">
                  <div className="absolute left-2 top-0 bottom-0 w-px" style={{ background:'rgba(0,212,255,0.15)' }} />
                  {incidents.slice(0,8).map(inc=>(
                    <div key={inc._id||inc.id} className="relative mb-3">
                      <div className="absolute -left-4 top-1.5 w-2 h-2 rounded-full"
                        style={{ background:PRIORITY_COLOR[inc.priority] }} />
                      <div className="p-2 rounded-lg" style={{ background:'rgba(0,0,0,0.3)', border:'1px solid rgba(255,255,255,0.04)' }}>
                        <div className="flex items-center justify-between">
                          <span className="text-xs font-bold" style={{ color:'rgba(255,255,255,0.75)' }}>
                            {TYPE_ICON[inc.incidentType]} {inc.incidentType}
                          </span>
                          <span className="text-xs" style={{ color:'rgba(255,255,255,0.25)', fontFamily:'Share Tech Mono,monospace' }}>
                            {timeAgo(inc.createdAt)}
                          </span>
                        </div>
                        <p className="text-xs mt-0.5 truncate" style={{ color:'rgba(255,255,255,0.35)' }}>
                          {inc.description}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default DashboardPage;
