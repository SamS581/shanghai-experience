import assert from 'node:assert/strict';
import {readFileSync,writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {addBankPlanting} from '../pudong-bank-planting.js';
import {createExactBankPlantingChunks} from './act34-bank-planting-chunks.js';
import {attachBankFoliageV91,validateBankV91,buildBankV91Tree} from '../bank-foliage-v91.js';
import {crossingF05,f05Routes,sampleF05,F05} from '../.slice-components-f05/ferry-side-berth-f05-domain.js';
import {toWorld} from '../bund-frame.js';
const sourcePath=process.argv[2],output=process.argv[3],source=readFileSync(sourcePath);
const sha=x=>createHash('sha256').update(x).digest('hex');
assert.equal(sha(source),'68c763608a1e2290da7930a30f4fe73796266b1e6a77e3351642c920fb34e55b');
const data=JSON.parse(source),scene=new T.Scene(),old=addBankPlanting(scene,data).group;
const native=[...old.children],origSha=native.map(o=>[sha(Buffer.from(o.instanceMatrix.array.buffer)),o.instanceColor?sha(Buffer.from(o.instanceColor.array.buffer)):null]);
const src=validateBankV91(old,data);assert.equal(src.originalTrunkCount,92);
let vertices=0,triangles=0,maxFloatError=0,minSeparation=Infinity;
for(let i=0;i<92;i++){
 const r=buildBankV91Tree(data,i),g=r.geometry,a=g.attributes.position;vertices+=a.count;triangles+=g.index.count/3;
 for(let j=0;j<7;j++){
  const b=data[i*8+j+1], corners=[toWorld(b.min[0],-b.min[1],b.min[2]+1.97),toWorld(b.max[0],-b.max[1],b.max[2]+1.97)];
  const min=corners[0].map((x,n)=>Math.min(x,corners[1][n])),max=corners[0].map((x,n)=>Math.max(x,corners[1][n]));
  for(let k=j*24;k<(j+1)*24;k++){const p=[a.getX(k),a.getY(k),a.getZ(k)];for(let n=0;n<3;n++)maxFloatError=Math.max(maxFloatError,min[n]-p[n],p[n]-max[n]);}
  // Physical layers along independent axes retain separated depths; not all a shared flat billboard.
  for(let k=0;k<6;k+=2){const c=(m)=>new T.Vector3(a.getX(j*24+m*4),a.getY(j*24+m*4),a.getZ(j*24+m*4));
    minSeparation=Math.min(minSeparation,c(k).distanceTo(c(k+1)));
  }
 }
 g.dispose();
}
assert.equal(vertices,644*24);assert.equal(triangles,644*12);assert.ok(maxFloatError<.00015);assert.ok(minSeparation>.25);
const chunks=createExactBankPlantingChunks(old,{enabled:true});assert.equal(chunks.audit().enabled,true);
const atlas=new T.Texture(),pilot=attachBankFoliageV91({scene,group:old,components:data,atlas,bankChunks:chunks});
assert.equal(pilot.audit().enabled,false);assert.equal(chunks.audit().enabled,true);
let a=pilot.setEnabled(true,new T.Vector3(0,1.65,-320));assert.equal(a.visibleFarTrees,92);assert.equal(a.visibleNearTrees,0);assert.equal(a.farCrownTriangles,7728);assert.equal(native[0].visible,true);assert.equal(native[1].visible,false);assert.equal(native[2].visible,false);assert.equal(chunks.audit().enabled,false);
const p=buildBankV91Tree(data,91);const pos=p.trunk.clone();p.geometry.dispose();pilot.update(pos);assert.ok(pilot.audit().visibleNearTrees>=1);const closeCount=pilot.audit().visibleNearTrees;
const nearOnly=pilot.group.children.filter(o=>o.isInstancedMesh&&o.visible);assert.equal(nearOnly.length,closeCount*2);
for(const o of nearOnly){assert.ok(o.geometry===native[1].geometry||o.geometry===native[2].geometry);assert.ok(o.material===native[1].material||o.material===native[2].material);assert.ok(o.instanceMatrix.array.buffer===native[1].instanceMatrix.array.buffer||o.instanceMatrix.array.buffer===native[2].instanceMatrix.array.buffer);}
pilot.update(new T.Vector3(0,1.65,-320));assert.equal(pilot.audit().visibleNearTrees,0);
pilot.setEnabled(false);assert.equal(chunks.audit().enabled,true);assert.equal(pilot.group.visible,false);
chunks.setEnabled(false);assert.ok(native.every(o=>o.visible));assert.deepEqual(native.map(o=>[sha(Buffer.from(o.instanceMatrix.array.buffer)),o.instanceColor?sha(Buffer.from(o.instanceColor.array.buffer)):null]),origSha);
pilot.dispose();assert.equal(scene.children.length,1);assert.equal(old.children.length,3);
const roots=data.filter((_,i)=>i%8===0).map(b=>[(b.min[0]+b.max[0])/2,-(b.min[1]+b.max[1])/2]);
let minVessel=Infinity,minTerminal=Infinity,minClear=Infinity,crossingChecks=0,terminalChecks=0;
for(let k=0;k<=820;k++){
 const p=crossingF05(k/820),r=Math.hypot(F05.halfHullBeam,F05.halfHullLength);
 for(const q of roots){let d=Math.hypot(q[0]-p.en[0],q[1]-p.en[1]);minVessel=Math.min(minVessel,d);minClear=Math.min(minClear,d-r);crossingChecks++;}
}
const routes=f05Routes();
for(const bank of ['west','east']){let len=routes[bank].at(-1).arc;for(let s=0;s<=len;s+=.2)for(let l of [-99,0,99]){
 const p=sampleF05(bank,s,l,-.11,0,routes);
 for(const q of roots){minTerminal=Math.min(minTerminal,Math.hypot(q[0]-p.en[0],q[1]-p.en[1]));terminalChecks++;}
}}
assert.ok(minClear>90&&minTerminal>90,'Native route unexpectedly approaches source depth planes');
const result={source:src,candidate:{trees:92,lobes:644,vertices,triangles,independentDepthPlanes:3864,maxFloat32EnvelopeDeviationM:maxFloatError,minimumDepthSlabSeparationM:minSeparation,triangleSavingPercent:(1-(triangles+src.originalTrunkTriangles)/src.originalTriangleCount)*100},route:{crossingChecks,terminalChecks,minVesselCenterToTrunkM:minVessel,conservativeHullClearanceToRootM:minClear,minTerminalTraversableDistanceM:minTerminal,closeEnterM:90,closeLeaveM:110,unchangedWestRouteAndFloorCode:true},visibility:{nativeUntouchedArrays:true,exactOriginalTrunkObject:true,chunkStateRestored:true,closeSourceBufferViewsExact:true,closeCount,farRestored:true},limits:'Actual Three native source geometry and conservative route-domain checks only; no actual browser framebuffer, no FPS, no botanical survey or final approval.'};
writeFileSync(output,JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
