import { randomUUID } from 'node:crypto';
import { places, roadSeed, resourceSeed, shelterSeed, scenarioIncidents } from './data/scenario.js';

export class DomainError extends Error {
  constructor(message,status=400){ super(message); this.status=status; }
}
export const policies = {
  'Flood / waterlogging': { risk:4, teams:['Volunteer team','Relief transport'], note:'Review isolation, available shelter capacity and verified transport with the coordinator.' },
  'Medical access disruption': { risk:4, teams:['Health transport'], note:'Refer coordination needs to the appropriate health authority; this app cannot assess medical urgency.' },
  'Field / house fire': { risk:4, teams:['Fire support','Volunteer team'], note:'Refer the incident to the authorized fire authority; simulated teams do not replace emergency services.' },
  'Road / culvert blockage': { risk:3, teams:['Works crew','Volunteer team'], note:'Record affected hamlets and verify road passability with the appropriate authority.' },
  'Drinking water disruption': {risk:2,teams:['Works crew','Relief transport'],note:'Record affected households and refer the water-supply issue to the responsible authority.'},
  'Power / communication outage': {risk:2,teams:['Works crew'],note:'Record access and communication needs; refer utility repair to authorized personnel.'},
  'Evacuation / shelter support': {risk:3,teams:['Shelter support','Relief transport'],note:'Review fictional shelter capacity and support requirements with the responsible coordinator.'}
};
export const severities=['Low','Medium','High'];
const assert=(ok,msg,status=400)=>{if(!ok)throw new DomainError(msg,status);};
const now=()=>new Date().toISOString();
const audit=(state,text)=>{state.audit.unshift({id:randomUUID(),at:now(),text});state.audit=state.audit.slice(0,100);};
const lookup=(list,id,name)=>{const v=list.find(x=>x.id===id);assert(v,`${name} not found.`,404);return v;};
const placeName=id=>lookup(places,id,'Locality').name;

export function priority({type,severity,affected,isolation}) {
  assert(Object.hasOwn(policies,type),'Select a supported incident type.');
  assert(severities.includes(severity),'Select a valid severity.');
  assert(Number.isInteger(affected)&&affected>=1&&affected<=500,'Affected households must be 1–500.');
  assert(typeof isolation==='boolean','Isolation must be true or false.');
  const factors={incidentRisk:policies[type].risk,reportedSeverity:{Low:1,Medium:3,High:5}[severity],householdImpact:affected>=25?3:affected>=10?2:1,accessIsolation:isolation?2:0};
  const score=Object.values(factors).reduce((a,b)=>a+b,0);
  return {score,level:score>=12?'Critical':score>=9?'High':score>=6?'Medium':'Low',factors,note:policies[type].note};
}
export function newIncident(input,id=randomUUID()) {
  const {type,place,severity,affected,isolation,description}=input;
  placeName(place);
  const risk=priority({type,severity,affected,isolation});
  assert(typeof description==='string'&&description.trim().length>=8&&description.trim().length<=240,'Enter 8–240 characters of fictional context.');
  return {id,type,place,severity,affected,isolation,description:description.trim(),risk,status:'Reported',assigned:null,createdAt:now(),history:[{at:now(),action:'Exercise report received'}]};
}
export function initial(){
  return {places:structuredClone(places),roads:structuredClone(roadSeed),resources:structuredClone(resourceSeed),shelters:structuredClone(shelterSeed),incidents:scenarioIncidents.map(input=>newIncident(input,input.id)),audit:[{id:'seed',at:now(),text:'Fictional rural exercise initialized.'}]};
}
export function addIncident(state,input){
  assert(state.incidents.length<80,'Exercise already has 80 reports.',409);
  const incident=newIncident(input);state.incidents.unshift(incident);audit(state,`Report added: ${incident.type} — ${placeName(incident.place)}.`);return incident;
}
// Undirected weighted synthetic road graph. Closed links are excluded.
// Distances are illustrative, never real-world navigation or ETA estimates.
export function shortestPath(roads,from,to) {
  placeName(from);placeName(to);
  const dist=new Map(places.map(p=>[p.id,Infinity])); const prev=new Map();const unsettled=new Set(dist.keys());dist.set(from,0);
  while(unsettled.size){
    const u=[...unsettled].sort((a,b)=>dist.get(a)-dist.get(b)||a.localeCompare(b))[0];
    if(!Number.isFinite(dist.get(u)))break;
    unsettled.delete(u);if(u===to)break;
    for(const r of roads.filter(r=>r.open&&(r.a===u||r.b===u))){
      const v=r.a===u?r.b:r.a;
      const candidate=dist.get(u)+r.km;
      if(unsettled.has(v)&&candidate<dist.get(v)){dist.set(v,candidate);prev.set(v,{u,road:r.id});}
    }
  }
  if(!Number.isFinite(dist.get(to)))return null;
  const nodes=[to],links=[];let v=to;
  while(v!==from){const p=prev.get(v);links.unshift(p.road);nodes.unshift(p.u);v=p.u;}
  return {km:Number(dist.get(to).toFixed(1)),nodes,links};
}
export function options(state,id){
  const i=lookup(state.incidents,id,'Incident');
  if(i.status!=='Reported')return [];
  return state.resources.filter(r=>r.status==='Available'&&policies[i.type].teams.includes(r.type))
    .map(r=>({resource:r,path:shortestPath(state.roads,r.place,i.place)}))
    .filter(x=>x.path).sort((a,b)=>a.path.km-b.path.km||a.resource.id.localeCompare(b.resource.id));
}
export function assign(state,id,resourceId){
  const i=lookup(state.incidents,id,'Incident');
  assert(i.status==='Reported','Only reported incidents can be assigned.',409);
  const selected=options(state,id).find(x=>x.resource.id===resourceId);
  assert(selected,'Chosen team is unavailable, incompatible or has no open path.',409);
  selected.resource.status='Assigned';i.assigned={id:selected.resource.id,name:selected.resource.name,plannedPath:selected.path};i.status='Assigned';
  i.history.push({at:now(),action:`Simulated assignment: ${selected.resource.name}`});audit(state,`Exercise assignment confirmed: ${selected.resource.name} → ${placeName(i.place)}.`);return i;
}
export function transition(state,id,status){
  const i=lookup(state.incidents,id,'Incident');
  const next={Assigned:'In Progress','In Progress':'Resolved'}[i.status];
  assert(next&&status===next,'Invalid incident status transition.',409);
  const resource=lookup(state.resources,i.assigned.id,'Team');
  if(status==='In Progress'){
    const route=shortestPath(state.roads,resource.place,i.place);assert(route,'No open exercise path remains. Clear a link or release the assignment first.',409);
    i.assigned.plannedPath=route;
  }
  if(status==='Resolved')resource.status='Available';
  i.status=status;i.history.push({at:now(),action:`Exercise status: ${status}`});audit(state,`${i.type} at ${placeName(i.place)}: ${status}.`);return i;
}
export function release(state,id){
  const i=lookup(state.incidents,id,'Incident');assert(i.status==='Assigned','Only an assigned, not-started incident can be released.',409);
  lookup(state.resources,i.assigned.id,'Team').status='Available';
  i.assigned=null;i.status='Reported';i.history.push({at:now(),action:'Exercise assignment released'});audit(state,`Assignment released at ${placeName(i.place)}.`);return i;
}
export function roadChange(state,id,open){
  assert(typeof open==='boolean','Specify open or blocked.');const road=lookup(state.roads,id,'Road');
  if(road.open!==open){road.open=open;audit(state,`${road.name}: ${open?'open':'blocked'} in fictional network.`);}return road;
}
export function shelterChange(state,id,delta){
  assert(Number.isInteger(delta)&&delta!==0&&Math.abs(delta)<=100,'Enter a nonzero whole-person change of at most 100.');
  const shelter=lookup(state.shelters,id,'Shelter');assert(shelter.occupied+delta>=0&&shelter.occupied+delta<=shelter.capacity,'Occupancy must remain within capacity.',409);
  shelter.occupied+=delta;audit(state,`${shelter.name}: occupancy ${shelter.occupied}/${shelter.capacity}.`);return shelter;
}
