import React,{useEffect,useState} from 'react';
const sessionKey='gramresq-exercise-v3';
async function request(path,token,method='GET',body){
  const r=await fetch('/api'+path,{method,headers:{...(token?{'x-exercise-token':token}:{}),...(body!==undefined?{'Content-Type':'application/json'}:{})},...(body!==undefined?{body:JSON.stringify(body)}:{})});
  const data=await r.json();if(!r.ok){const e=new Error(data.message||'Request failed');e.status=r.status;throw e;}return data;
}
const levels=['Critical','High','Medium','Low'];
const statuses=['Reported','Assigned','In Progress','Resolved'];
const factorLabels={incidentRisk:'Incident-type risk',reportedSeverity:'Reported severity',householdImpact:'Household impact',accessIsolation:'Access isolation'};
function Badge({value}){return <span className={'badge '+value.toLowerCase().replaceAll(' ','-')}>{value}</span>}
function Panel({title,subtitle,children,extra,className=''}){return <section className={'panel '+className}><header className="panel-head"><div><h2>{title}</h2>{subtitle&&<p>{subtitle}</p>}</div>{extra}</header>{children}</section>}
function Network({state,selected,route}){
  const node=id=>state.places.find(p=>p.id===id);
  return <div className="map">
    <svg viewBox="0 0 640 405" role="img" aria-label="Fictional schematic village roads and localities, not a navigation map">
      <defs><pattern id="fields" width="24" height="20" patternUnits="userSpaceOnUse"><path d="M0 0H24 M0 0V20" stroke="#d7e5c3" strokeWidth=".7"/></pattern></defs>
      <rect width="640" height="405" rx="18" fill="#ecf0df"/>
      <rect x="18" y="14" width="235" height="128" rx="26" fill="url(#fields)"/>
      <rect x="18" y="170" width="155" height="188" rx="26" fill="url(#fields)"/>
      <path d="M580 -15 C510 70 564 143 602 215 S572 337 641 430" fill="none" stroke="#c5dce0" strokeWidth="34"/>
      <path d="M561 -15 C490 70 545 143 582 215 S552 337 621 430" fill="none" stroke="#b1ced0" strokeWidth="2" strokeDasharray="4 7"/>
      <text x="30" y="390" fill="#64785a" fontSize="12">Schematic exercise network · not to scale</text>
      {state.roads.map(r=>{const a=node(r.a),b=node(r.b);return <g key={r.id}><line x1={a.x} y1={a.y} x2={b.x} y2={b.y} stroke={!r.open?'#c05b36':route?.links.includes(r.id)?'#24734b':'#91a38c'} strokeWidth={r.open&&route?.links.includes(r.id)?9:6} strokeDasharray={r.open?'':'10 8'} strokeLinecap="round"/><text x={(a.x+b.x)/2} y={(a.y+b.y)/2-8} textAnchor="middle" fontSize="12" fill={r.open?'#415c41':'#9f4525'} paintOrder="stroke" stroke="#ecf0df" strokeWidth="4">{r.km} km{!r.open?' ×':''}</text></g>})}
      {state.places.map(p=>{const count=state.incidents.filter(i=>i.place===p.id&&i.status!=='Resolved').length;return <g key={p.id}><circle cx={p.x} cy={p.y} r={selected?.place===p.id?19:13} fill={selected?.place===p.id?'#a45331':'#315d40'} stroke="#fff" strokeWidth="4"/><text x={p.x} y={p.y+4} fill="white" fontSize="11" fontWeight="700" textAnchor="middle">{count||'·'}</text><text x={p.x} y={p.y+34} textAnchor="middle" fill="#283e2a" fontSize="13" fontWeight="600" stroke="#ecf0df" strokeWidth="4" paintOrder="stroke">{p.name}</text></g>})}
    </svg>
    <div className="legend"><span><i className="legend-road"/> Open road</span><span><i className="legend-closed"/> Blocked road</span><span><i className="legend-route"/> Planned path</span><span>● Open reports by locality</span></div>
  </div>
}
function Report({state,catalog,onReport,busy}){
  const [form,setForm]=useState({type:catalog.types[0],place:state.places[0].id,severity:'Medium',affected:1,isolation:false,description:''});
  const change=(k,v)=>setForm(s=>({...s,[k]:v}));
  return <form className="report" onSubmit={async e=>{e.preventDefault();if(await onReport({...form,affected:Number(form.affected)}))setForm(s=>({...s,description:''}));}}>
    <div className="fields"><label>Incident type<select value={form.type} onChange={e=>change('type',e.target.value)}>{catalog.types.map(x=><option key={x}>{x}</option>)}</select></label><label>Hamlet / locality<select value={form.place} onChange={e=>change('place',e.target.value)}>{state.places.map(p=><option key={p.id} value={p.id}>{p.name}</option>)}</select></label><label>Reported severity<select value={form.severity} onChange={e=>change('severity',e.target.value)}>{catalog.severities.map(s=><option key={s}>{s}</option>)}</select></label><label>Affected households<input type="number" min="1" max="500" value={form.affected} onChange={e=>change('affected',e.target.value)} required/></label></div>
    <label className="check"><input type="checkbox" checked={form.isolation} onChange={e=>change('isolation',e.target.checked)}/> Access isolated / transport disrupted</label>
    <label>Fictional exercise description<textarea maxLength={240} minLength={8} rows={3} placeholder="Describe the fictional conditions (no personal details)." required value={form.description} onChange={e=>change('description',e.target.value)}/></label>
    <button className="primary" disabled={busy}>Add exercise report</button>
  </form>
}
function Shelter({s,onChange,busy}){
  const [delta,setDelta]=useState(5);
  return <article className="shelter"><div><h3>{s.name}</h3><p>{s.capacity-s.occupied} simulated places free</p></div><div className="bar"><span style={{width:100*s.occupied/s.capacity+'%'}}/></div><p><strong>{s.occupied} / {s.capacity}</strong> occupants</p><form onSubmit={e=>{e.preventDefault();onChange(s.id,Number(delta));}}><label className="sr-only" htmlFor={'delta-'+s.id}>Occupancy change for {s.name}</label><input id={'delta-'+s.id} title="Positive or negative occupancy change" type="number" min="-100" max="100" step="1" value={delta} onChange={e=>setDelta(e.target.value)} required/><button type="submit" disabled={busy}>Adjust occupancy</button></form></article>
}
export default function App(){
  const [token,setToken]=useState(()=>sessionStorage.getItem(sessionKey)||'');
  const [catalog,setCatalog]=useState(null),[state,setState]=useState(null),[selectedId,setSelectedId]=useState('INC-001'),[options,setOptions]=useState([]),[preview,setPreview]=useState(''),[filter,setFilter]=useState('All'),[priorityFilter,setPriorityFilter]=useState('All'),[busy,setBusy]=useState(false),[notice,setNotice]=useState(''),[error,setError]=useState(''),[loading,setLoading]=useState(true),[tab,setTab]=useState('desk');
  const [resetConfirm,setResetConfirm]=useState(false);
  const selected=state?.incidents.find(i=>i.id===selectedId);
  const chosen=options.find(o=>o.resource.id===preview);
  const places=Object.fromEntries((state?.places||[]).map(p=>[p.id,p.name]));
  async function load(t){const result=await request('/state',t);setState(result);return result}
  async function begin(){
    setLoading(true);setError('');
    try{
      const c=await request('/catalog');setCatalog(c);
      let t=sessionStorage.getItem(sessionKey);
      if(t){try{await load(t);setToken(t);return;}catch(e){if(e.status!==401)throw e;}}
      t=(await request('/session',null,'POST',{})).token;sessionStorage.setItem(sessionKey,t);setToken(t);await load(t);
    }catch(e){setError(e.message);}finally{setLoading(false);}
  }
  useEffect(()=>{begin()},[]);
  useEffect(()=>{
    let active=true;setOptions([]);setPreview('');
    if(state&&selected?.status==='Reported')request('/incidents/'+selected.id+'/options',token).then(x=>{if(active)setOptions(x)}).catch(e=>{if(active)setError(e.message)});
    return()=>{active=false};
  },[state,selectedId,token]);
  async function action(path,method,body,message){
    if(busy)return false;setBusy(true);setError('');setNotice('');
    try{const result=await request(path,token,method,body);await load(token);setNotice(message);return result}
    catch(e){setError(e.status===401?'Exercise expired. Start a new exercise below.':e.message);return false}
    finally{setBusy(false)}
  }
  async function onReport(data){const r=await action('/incidents','POST',data,'Exercise report created. Priority calculated.');if(r){setSelectedId(r.id);setFilter('All');setPriorityFilter('All');setTab('desk');return true;}return false;}
  async function reset(){if(await action('/reset','POST',{},'Fictional exercise reset.')){setSelectedId('INC-001');setFilter('All');setPriorityFilter('All');setResetConfirm(false);}}
  const newSession=()=>{sessionStorage.removeItem(sessionKey);setState(null);setSelectedId('INC-001');begin();};
  const visible=state?.incidents.filter(i=>(filter==='All'||i.status===filter)&&(priorityFilter==='All'||i.risk.level===priorityFilter)).sort((a,b)=>b.risk.score-a.risk.score)||[];
  const open=state?.incidents.filter(i=>i.status!=='Resolved')||[];
  return <>
    <header className="site-header"><div className="brand"><div className="brand-mark" aria-hidden="true"><svg viewBox="0 0 48 48"><path d="M5 24 24 9l19 15v17H5z" fill="#e1e9d4"/><path d="M24 21v14m-7-7h14" stroke="#315d40" strokeWidth="5" strokeLinecap="round"/></svg></div><div><strong>GramResQ</strong><span>Village response desk</span></div></div><span className="exercise-tag">Practice exercise · Fictional data</span></header>
    <main>
      <div className="warning"><strong>Simulation only.</strong> Not connected to emergency services and sends no real alerts or dispatches. In a real emergency contact the appropriate local emergency authority directly. Enter only fictional reports.</div>
      <section className="hero"><div><p className="eyebrow">RURAL RESILIENCE / PANCHAYAT COORDINATION</p><h1>Connect every hamlet.<br/>Coordinate local support.</h1><p>Prioritize reported needs, inspect blocked village roads, compare compatible response teams and manage fictional relief shelter capacity.</p></div><div className="hero-icon" aria-hidden="true"><svg viewBox="0 0 320 180"><circle cx="245" cy="42" r="24" fill="#d6ab6e"/><path d="M0 116 93 40l83 74 65-48 79 62v52H0" fill="#a8bb8e"/><path d="M0 137 100 96l75 34 88-22 57 32v40H0" fill="#78996b"/><path d="M146 180l40-76 12 1-5 75" fill="#e1c69b"/><path d="M46 124h62v40H46z" fill="#f4ead0"/><path d="M32 126 77 91l44 35z" fill="#a65c37"/><rect x="68" y="138" width="16" height="26" fill="#866946"/><path d="M0 164h320M20 178l48-35m160 35 42-37" stroke="#d3e0bc" strokeWidth="2"/></svg></div></section>
      {notice&&<div className="notice" role="status">{notice}</div>}{error&&<div className="error" role="alert">{error} <button onClick={newSession}>Start new exercise</button></div>}
      {loading?<p className="loading">Opening the fictional village exercise…</p>:!state||!catalog?<button onClick={begin}>Retry connection</button>:<>
      <div className="stats"><article><span>Open reports</span><strong>{open.length}</strong><small>All fictional localities</small></article><article><span>Critical priority</span><strong>{open.filter(i=>i.risk.level==='Critical').length}</strong><small>Human review required</small></article><article><span>Blocked road links</span><strong>{state.roads.filter(r=>!r.open).length}</strong><small>Changes affect route planning</small></article><article><span>Shelter spaces free</span><strong>{state.shelters.reduce((n,s)=>n+s.capacity-s.occupied,0)}</strong><small>Simulated capacity</small></article></div>
      <nav className="tabs" aria-label="Exercise views">{[['desk','Incident desk'],['report','New report'],['resources','Roads & resources'],['shelters','Shelter register'],['audit','Exercise history']].map(([id,label])=><button key={id} aria-pressed={tab===id} onClick={()=>setTab(id)}>{label}</button>)}</nav>
      {tab==='desk'&&<>
      <div className="desk-grid">
      <Panel title="Prioritized report queue" subtitle="Rule-based scoring, not clinical triage. Select a report to review." extra={<span className="count">{visible.length} reports</span>}>
        <div className="filters"><label>Status<select value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...statuses].map(s=><option key={s}>{s}</option>)}</select></label><label>Priority<select value={priorityFilter} onChange={e=>setPriorityFilter(e.target.value)}>{['All',...levels].map(s=><option key={s}>{s}</option>)}</select></label></div>
        <div className="queue">{visible.map(i=><button className={'incident '+(i.id===selectedId?'active':'')} key={i.id} onClick={()=>setSelectedId(i.id)}><span className="incident-top"><strong>{i.type}</strong><Badge value={i.risk.level}/></span><span>{places[i.place]} · {i.affected} households</span><span className="incident-bottom"><Badge value={i.status}/><small>{i.isolation?'Access isolated':'Access reported open'} · score {i.risk.score}</small></span></button>)}{!visible.length&&<p className="muted">No reports match the filters.</p>}</div>
      </Panel>
      <Panel title="Village road network" subtitle="Fictional connections. Green highlights the selected simulated plan."><Network state={state} selected={selected} route={chosen?.path||selected?.assigned?.plannedPath}/>{chosen&&<p className="route-summary">Planned path: {chosen.path.nodes.map(id=>places[id]).join(' → ')} · {chosen.path.km} synthetic km</p>}</Panel>
      </div>
      {selected&&<Panel title="Report review" subtitle={places[selected.place]+' · '+selected.type} extra={<Badge value={selected.risk.level}/>}>
        <div className="detail-grid"><div><h3>Reported context</h3><p>{selected.description}</p><div className="note"><strong>Review prompt</strong><p>{selected.risk.note}</p></div><h3>Score explanation · {selected.risk.score} points</h3><dl className="factors">{Object.entries(selected.risk.factors).map(([k,v])=><div key={k}><dt>{factorLabels[k]}</dt><dd>+{v}</dd></div>)}</dl><Badge value={selected.status}/></div>
        <div><h3>Simulated team plan</h3>
        {selected.status==='Reported'?(options.length?<><label>Compatible reachable team<select value={preview} onChange={e=>setPreview(e.target.value)}><option value="">Choose a team to preview</option>{options.map(o=><option key={o.resource.id} value={o.resource.id}>{o.resource.name} · {o.path.km} km</option>)}</select></label>{chosen&&<><p className="muted">{chosen.path.nodes.map(id=>places[id]).join(' → ')}. Synthetic distance only. Road state and availability rechecked on confirmation.</p><button className="primary" disabled={busy} onClick={()=>action('/incidents/'+selected.id+'/assign','POST',{resourceId:preview},'Simulated team assignment confirmed.')}>Confirm simulated assignment</button></>}</>:<p className="note">No compatible available team has an open route. Review road links and team availability; no assignment was made.</p>):<><p>{selected.assigned?.name||'No team'} · <Badge value={selected.status}/></p>{selected.assigned?.plannedPath&&<p className="muted">Last confirmed illustrative path: {selected.assigned.plannedPath.nodes.map(id=>places[id]).join(' → ')}. Road links may have changed since confirmation.</p>}{selected.status==='Assigned'&&<div className="button-row"><button className="primary" disabled={busy} onClick={()=>action('/incidents/'+selected.id+'/status','POST',{status:'In Progress'},'Exercise marked in progress.')}>Mark in progress</button><button disabled={busy} onClick={()=>action('/incidents/'+selected.id+'/release','POST',{},'Simulated team assignment released.')}>Release assignment</button></div>}{selected.status==='In Progress'&&<button className="primary" disabled={busy} onClick={()=>action('/incidents/'+selected.id+'/status','POST',{status:'Resolved'},'Exercise report resolved; team available again.')}>Mark resolved</button>}</>}
        <h3>Report timeline</h3><ol className="timeline">{selected.history.map((h,n)=><li key={n}>{h.action}<small>{new Date(h.at).toLocaleString()}</small></li>)}</ol>
        </div></div>
      </Panel>}
      </>}
      {tab==='report'&&<Panel title="Create a fictional village report" subtitle="No identity, phone, address or actual distress information."><Report state={state} catalog={catalog} busy={busy} onReport={onReport}/></Panel>}
      {tab==='resources'&&<div className="desk-grid"><Panel title="Village road access" subtitle="Toggle a fictional road link to exercise alternate routes."><div className="road-list">{state.roads.map(r=><article key={r.id}><div><h3>{r.name}</h3><p>{places[r.a]} ↔ {places[r.b]} · {r.km} km</p></div><span><Badge value={r.open?'Open':'Blocked'}/><button disabled={busy} onClick={()=>action('/roads/'+r.id,'PATCH',{open:!r.open},'Fictional road updated; route options recalculated.')}>{r.open?'Mark blocked':'Mark open'}</button></span></article>)}</div></Panel><Panel title="Local response resources" subtitle="Availability changes with confirmed assignments and resolution."><div className="road-list">{state.resources.map(r=><article key={r.id}><div><h3>{r.name}</h3><p>{r.type} · {places[r.place]}</p></div><Badge value={r.status}/></article>)}</div></Panel></div>}
      {tab==='shelters'&&<Panel title="Relief shelter register" subtitle="Positive numbers simulate arrivals; negative numbers simulate departures. Capacity is enforced."><div className="shelter-grid">{state.shelters.map(s=><Shelter s={s} key={s.id} busy={busy} onChange={(id,delta)=>action('/shelters/'+id,'PATCH',{delta},'Fictional shelter occupancy updated.')}/>)}</div></Panel>}
      {tab==='audit'&&<Panel title="Exercise history" subtitle="Recent simulated reports, assignments, road changes, and occupancy updates."><ol className="timeline">{state.audit.map(a=><li key={a.id}>{a.text}<small>{new Date(a.at).toLocaleString()}</small></li>)}</ol></Panel>}
      <footer><div><strong>GramResQ</strong> · Rural resilience prototype · SDG 11 & 13 alignment · No verified field impact</div><div>{resetConfirm?<><span>Reset your exercise?</span> <button disabled={busy} onClick={reset}>Confirm reset</button> <button onClick={()=>setResetConfirm(false)}>Cancel</button></>:<button onClick={()=>setResetConfirm(true)}>Reset exercise</button>}</div></footer>
      </>}
    </main>
  </>
}
