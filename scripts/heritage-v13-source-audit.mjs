import fs from 'node:fs';import path from 'node:path';import {pathToFileURL} from 'node:url';import {generateHeritageCanopyV13} from '../heritage-canopy-v13.js';
const root=path.resolve(process.argv[2]||'../../../dusk-combined'),out=process.argv[3]||'../private/canopy-v13-native-source.json';
const {createStreetProfile}=await import(pathToFileURL(root+'/.slice-components-v9/heritage-street.js'));const {boundedProfile,createJoinedTerrainPlan}=await import(pathToFileURL(root+'/joined-terrain.js'));
const c=JSON.parse(fs.readFileSync(root+'/private-assets/heritage-v6/v4-sources/street-controls.json'));
const rows=JSON.parse(fs.readFileSync(root+'/.slice-components-v6/reference/bund-heritage-road-v3.json')).rows,base=JSON.parse(fs.readFileSync(root+'/.slice-components/reference/bund-heritage-road.json')).rows;const p=boundedProfile(createStreetProfile(c,true,true),rows),terrain=createJoinedTerrainPlan(p,rows,base,c);
const g=generateHeritageCanopyV13(c,p,terrain);let bytes=0,probes=0,maxY=-Infinity,minPlanMargin=Infinity,minRouteMargin=Infinity,insideRoute=0;
for(const q of [g.wood,g.foliage,g.shrubs]){
 for(const a of Object.values(q.attributes))bytes+=a.array.byteLength;bytes+=q.index.array.byteLength;
 const a=q.attributes.position; for(let i=0;i<a.count;i++){if(a.getY(i)>2.10||a.getY(i)<-.15)continue;const e=12.550708083330177-a.getX(i),s=-452.5943499999389-a.getZ(i);if(s<terrain.routeStart||s>terrain.routeEnd)continue;let d=Math.abs(terrain.center(s)[0]-e);minRouteMargin=Math.min(minRouteMargin,d);if(d<.6)insideRoute++;probes++;}
}
if(g.audit.records.length!==23||insideRoute!==0)throw Error('wrong source count or intrusion: '+JSON.stringify({insideRoute,count:g.audit.records.length}));
let report={...g.audit,meshBytes:bytes,eyeCorridorVertexProbes:probes,minimumRouteCenterDistanceM:minRouteMargin,routeRadiusM:.60,routeIntrusions:insideRoute,bodyClearanceLimits:'Actual mesh vertices in modeled 0..2.1m body height and canonical 160m upper walking corridor; no expanded whole promenade access survey.'};fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify({...report,records:report.records.length},null,2));
