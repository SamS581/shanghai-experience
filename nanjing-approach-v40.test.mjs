import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {makeNanjingDomain,addNanjingApproach} from './nanjing-approach-v1.js';
import {makeNanjingDomainV40,addNanjingApproachV40} from './nanjing-approach-v40.js';
import {createRoamController,WALK_SPEED_MPS} from './unified-roam-v25.js';
import {bundFrame} from './bund-frame.js';
function signedDistance(e,s,ring){let inside=false,minimum=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dy=b[1]-a[1],q=dx*dx+dy*dy,t=q?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dy)/q)):0;minimum=Math.min(minimum,Math.hypot(e-a[0]-dx*t,s-a[1]-dy*t));if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside?-minimum:minimum}
const margin=(e,s)=>Math.min(...bundFrame.context.filter(b=>b.bank==='west').map(b=>signedDistance(e,s,b.ring)));
test('mapped source points, 80 m walk, conservative limits and approximate center light clearance',()=>{
 const p=makeNanjingDomainV40(),end=bundFrame.nanjingPedestrianEndEN;
 assert.equal(p.rows.length,161);assert.deepEqual(p.rows[0].center,end);
 assert.ok(p.path.every(x=>p.allowed(x.e,x.s)&&margin(x.e,x.s)>.65));
 assert.ok(p.path.every(x=>p.poles.every(q=>Math.hypot(x.e-q[0],x.s-q[1])>.76)));
 assert.ok(p.poles.every(q=>!p.allowed(...q)));
 for(const r of p.rows.slice(3))assert.ok(!p.allowed(r.center[0]+r.normal[0]*15,r.center[1]+r.normal[1]*15));
 assert.ok(!p.allowed(p.rows.at(-1).center[0]-5,p.rows.at(-1).center[1]));
 let d=0;for(let i=1;i<p.path.length;i++)d+=Math.hypot(p.path[i].e-p.path[i-1].e,p.path[i].s-p.path[i-1].s);assert.ok(d>80&&d<84);
});
test('continuous guidance from true west approach into preserved east crossing, free look',()=>{
 const p=makeNanjingDomainV40(),mouth=bundFrame.nanjingPedestrianEndEN,reveal=bundFrame.frame.anchorEN;
 const path=[...p.path];for(let i=3;i<180;i++)path.push({e:mouth[0]+(reveal[0]-mouth[0])*i/180,s:mouth[1]});
 const c=createRoamController({terrainPlan:{routeStart:mouth[1],routeEnd:mouth[1]+160,clearance:()=>({valid:false})},mouth,reveal,footprintMargin:margin,groundHeight:()=>-.13,deckSupported:()=>true,routePath:path,extraLandDomain:p.allowed});
 c.startLand(p.path[0].e,p.path[0].s,78,4);c.setGuide(true);c.look(90,5);const v=c.advance(64,{});
 assert.equal(v.bearing,168);assert.equal(v.blockedMoves,0);assert.ok(v.e>mouth[0]+1.5);assert.ok(v.distanceM>82&&v.distanceM<64*WALK_SPEED_MPS+.1);assert.equal(v.y,1.52);
});

test('source-ground geometry byte identical, central fixture spacing and bounded castings',()=>{
 const original=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(){return new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);};
 try{
  const scene=new T.Scene(),g1=new T.Group(),g2=new T.Group();
  const a=addNanjingApproach(scene,g1,()=>-.13),b=addNanjingApproachV40(scene,g2,()=>-.13);
  assert.deepEqual(b.floor.geometry.attributes.position.array,a.floor.geometry.attributes.position.array);
  assert.deepEqual(b.floor.geometry.index.array,a.floor.geometry.index.array);
  assert.deepEqual(b.floor.geometry.attributes.uv.array,a.floor.geometry.attributes.uv.array);
  assert.deepEqual(b.path,a.path);const audit=b.audit().lightrowV40;
  assert.deepEqual(audit.arcs,[12,26,40,54,68]);assert.equal(audit.poles,5);assert.equal(audit.projectorCount,10);assert.equal(audit.fixtureMeshes,9);
  assert.ok(audit.beams.every(x=>Math.abs(x.origin[1]-(-.13+4.37-.26))<.0001 && Math.abs(x.target[1]-(-.13+.02))<.0001));
  const mat=new T.Matrix4();const box=new T.Box3();let maxHorizontal=0,maxHeight=0;
  for(const mesh of b.group.children.filter(o=>o.isInstancedMesh)){
   const base=mesh.geometry.boundingBox??(mesh.geometry.computeBoundingBox(),mesh.geometry.boundingBox);
   for(let i=0;i<mesh.count;i++){
    mesh.getMatrixAt(i,mat);box.copy(base).applyMatrix4(mat);
    const center=audit.actualPoleBases[Math.floor(i/(mesh.count===10?2:1))];maxHorizontal=Math.max(maxHorizontal,Math.max(Math.abs(box.min.x-center[0]),Math.abs(box.max.x-center[0]),Math.abs(box.min.z-center[2]),Math.abs(box.max.z-center[2])));maxHeight=Math.max(maxHeight,box.max.y-center[1]);
   }
  }console.log({maxHorizontal,maxHeight});assert(maxHorizontal<.275);assert(Math.abs(maxHeight-6.1)<.001);
  b.setMode('day');assert(b.group.children.filter(o=>o.isSpotLight).every(o=>o.intensity===0));
  b.setMode('dusk');assert(b.group.children.filter(o=>o.isSpotLight).every(o=>o.intensity===54&&!o.castShadow));
  b.setMode('night');assert(b.group.children.filter(o=>o.isSpotLight).every(o=>o.intensity===92));
 }finally{T.TextureLoader.prototype.load=original;}
});
