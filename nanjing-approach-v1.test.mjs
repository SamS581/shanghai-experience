import {test} from 'node:test';
import assert from 'node:assert/strict';
import {makeNanjingDomain} from './nanjing-approach-v1.js';
import {createRoamController,WALK_SPEED_MPS} from './unified-roam-v25.js';
import {bundFrame} from './bund-frame.js';
function signedDistance(e,s,ring){let inside=false,minimum=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dy)/q)):0;minimum=Math.min(minimum,Math.hypot(e-a[0]-dx*t,s-a[1]-dy*t));if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside?-minimum:minimum}
const margin=(e,s)=>Math.min(...bundFrame.context.filter(b=>b.bank==='west').map(b=>signedDistance(e,s,b.ring)));
test('mapped source points, 80 m walk, conservative limits and approximate center light clearance',()=>{
 const p=makeNanjingDomain(),end=bundFrame.nanjingPedestrianEndEN;
 assert.equal(p.rows.length,161);assert.deepEqual(p.rows[0].center,end);
 assert.ok(p.path.every(x=>p.allowed(x.e,x.s)&&margin(x.e,x.s)>.65));
 assert.ok(p.path.every(x=>p.poles.every(q=>Math.hypot(x.e-q[0],x.s-q[1])>.76)));
 assert.ok(p.poles.every(q=>!p.allowed(...q)));
 for(const r of p.rows.slice(3))assert.ok(!p.allowed(r.center[0]+r.normal[0]*15,r.center[1]+r.normal[1]*15));
 assert.ok(!p.allowed(p.rows.at(-1).center[0]-5,p.rows.at(-1).center[1]));
 let d=0;for(let i=1;i<p.path.length;i++)d+=Math.hypot(p.path[i].e-p.path[i-1].e,p.path[i].s-p.path[i-1].s);assert.ok(d>80&&d<84);
});
test('continuous guidance from true west approach into preserved east crossing, free look',()=>{
 const p=makeNanjingDomain(),mouth=bundFrame.nanjingPedestrianEndEN,reveal=bundFrame.frame.anchorEN;
 const path=[...p.path];for(let i=3;i<180;i++)path.push({e:mouth[0]+(reveal[0]-mouth[0])*i/180,s:mouth[1]});
 const c=createRoamController({terrainPlan:{routeStart:mouth[1],routeEnd:mouth[1]+160,clearance:()=>({valid:false})},mouth,reveal,footprintMargin:margin,groundHeight:()=>-.13,deckSupported:()=>true,routePath:path,extraLandDomain:p.allowed});
 c.startLand(p.path[0].e,p.path[0].s,78,4);c.setGuide(true);c.look(90,5);const v=c.advance(64,{});
 assert.equal(v.bearing,168);assert.equal(v.blockedMoves,0);assert.ok(v.e>mouth[0]+1.5);assert.ok(v.distanceM>82&&v.distanceM<64*WALK_SPEED_MPS+.1);assert.equal(v.y,1.52);
});
