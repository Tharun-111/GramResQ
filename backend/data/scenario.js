// Fictional village names, network and capacities; not based on a live emergency map.
export const places = [
  { id:'HQ', name:'Marudham Panchayat', kind:'Village hub', x:290,y:188 },
  { id:'NORTH', name:'North Fields Hamlet', kind:'Farm settlement',x:120,y:65 },
  { id:'RIVER', name:'Riverbank Hamlet', kind:'Riverside settlement',x:470,y:72 },
  { id:'HILLS', name:'Hill Path Hamlet',kind:'Remote settlement',x:95,y:298 },
  { id:'PHC', name:'Primary Health Centre',kind:'Health staging point',x:520,y:295 },
  { id:'SCHOOL', name:'Community School',kind:'Relief shelter',x:300,y:337 }
];
export const roadSeed = [
  {id:'R1',a:'HQ',b:'NORTH',name:'Farm Link Road',km:4.2,open:true},
  {id:'R2',a:'HQ',b:'RIVER',name:'Low-water Crossing',km:3.1,open:false},
  {id:'R3',a:'NORTH',b:'RIVER',name:'Canal Bund Track',km:5.4,open:true},
  {id:'R4',a:'HQ',b:'HILLS',name:'Hill Approach Road',km:5.5,open:true},
  {id:'R5',a:'HQ',b:'PHC',name:'Health Centre Road',km:6.1,open:true},
  {id:'R6',a:'HQ',b:'SCHOOL',name:'School Link Road',km:1.8,open:true},
  {id:'R7',a:'SCHOOL',b:'PHC',name:'Tank-side Link',km:4.0,open:true}
];
export const resourceSeed = [
  {id:'V1',name:'Panchayat volunteer team',type:'Volunteer team',place:'HQ',status:'Available'},
  {id:'V2',name:'North field volunteer team',type:'Volunteer team',place:'NORTH',status:'Available'},
  {id:'T1',name:'PHC transport unit',type:'Health transport',place:'PHC',status:'Available'},
  {id:'T2',name:'Village relief vehicle',type:'Relief transport',place:'HQ',status:'Available'},
  {id:'S1',name:'School shelter support team',type:'Shelter support',place:'SCHOOL',status:'Available'},
  {id:'W1',name:'Panchayat works crew',type:'Works crew',place:'HQ',status:'Available'},
  {id:'F1',name:'Block fire response staging team',type:'Fire support',place:'HQ',status:'Available'}
];
export const shelterSeed = [
  {id:'SH1',name:'Community school shelter',place:'SCHOOL',capacity:80,occupied:22},
  {id:'SH2',name:'Panchayat hall shelter',place:'HQ',capacity:55,occupied:15}
];
export const scenarioIncidents = [
  {id:'INC-001',type:'Flood / waterlogging',place:'RIVER',severity:'High',affected:28,isolation:true,description:'Fictional exercise: crossing submerged and several households require coordination.'},
  {id:'INC-002',type:'Medical access disruption',place:'HILLS',severity:'High',affected:2,isolation:true,description:'Fictional exercise: PHC transport availability requested.'},
  {id:'INC-003',type:'Drinking water disruption',place:'NORTH',severity:'Medium',affected:17,isolation:false,description:'Fictional exercise: village drinking-water source unavailable.'},
  {id:'INC-004',type:'Power / communication outage',place:'HQ',severity:'Low',affected:9,isolation:false,description:'Fictional exercise: intermittent communications at village hub.'}
];
