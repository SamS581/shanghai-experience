import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {sampleF05} from './f05-phase2-domain.js';
async function main(){
 const data=await(await fetch('./Phase2-terminal-route.json')).json(),f=await new GLTFLoader().loadAsync('./Phase2-paired-terminals.glb'),root=f.scene;root.updateMatrixWorld(true);
 let meshes=0,triangles=0,lights=0,toggles=[],floors={west:[],east:[]};
 root.traverse(o=>{if(o.isMesh){meshes++;triangles+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}if(o.isLight)lights++;if(o.userData.terminalState)toggles.push(o);if(o.userData.terminalFloor&&o.isMesh)floors[o.userData.terminalBank].push(o);});
 if(triangles!==201658||meshes!==354||lights!==30||toggles.length!==8)throw Error('native GLB import count mismatch '+JSON.stringify({triangles,meshes,lights,toggles:toggles.length}));
 const ray=new T.Raycaster(),proof={rays:0,failures:[],maxFloorOffsetM:0};
 for(const bank of ['west','east']){
  for(const o of toggles)o.visible=o.userData.terminalState==='plate-open'?o.userData.terminalBank===bank:o.userData.terminalBank!==bank;
  const r=data.routes[bank],beg=bank==='west'?r[2].arc:r[1].arc,end=bank==='west'?r.at(-2).arc:r.at(-1).arc;
  for(let arc=beg+.01;arc<=end-.01;arc+=.10)for(let f of [-.50,0,.50]){
   const p=sampleF05(bank,arc,0,data.routes.deckY,0,data.routes),q=sampleF05(bank,arc,p.halfWidth*f,data.routes.deckY,0,data.routes);
   ray.set(new T.Vector3(q.en[0],q.y+.12,q.en[1]),new T.Vector3(0,-1,0));ray.far=.28;
   const h=ray.intersectObjects(floors[bank].filter(o=>o.visible),false).find(h=>Math.abs(h.point.y-q.y)<.055);proof.rays++;
   if(!h)proof.failures.push({bank,arc,lateral:q.lateral,en:q.en,y:q.y});else proof.maxFloorOffsetM=Math.max(proof.maxFloorOffsetM,Math.abs(h.point.y-q.y));
  }
 }
 if(proof.failures.length)throw Error('floor ray failures '+JSON.stringify(proof));
 // Each open transfer plate and closed barrier exact serialized state.
 const visible=()=>{let a=[];root.traverseVisible(o=>{if(o.isMesh)a.push(o);});return a;}
 const gateProof=[];
 for(const bank of ['west','east']){
  const b=data.berths[bank],plate=b.plate,open=toggles.filter(o=>o.userData.terminalBank===bank&&o.userData.terminalState==='plate-open'),closed=toggles.find(o=>o.userData.terminalBank===bank&&o.userData.terminalState==='barrier-closed');
  if(open.length!==3||!closed)throw Error('bad gate groups');
  for(const o of open)o.visible=true;closed.visible=false;
  for(let t of [.20,.45,.75,.98]){
   const en=plate.start.en.map((v,i)=>v+(plate.end.en[i]-v)*t),y=plate.start.y+(plate.end.y-plate.start.y)*t;
   ray.set(new T.Vector3(en[0],y+.15,en[1]),new T.Vector3(0,-1,0));ray.far=.30;
   let h=ray.intersectObjects(visible(),false).find(x=>x.object.userData.terminalState==='plate-open');
   if(!h||Math.abs(h.point.y-y)>.006)throw Error('open plate exact support mismatch');
   for(const o of open)o.visible=false;closed.visible=true;
   h=ray.intersectObjects(visible(),false).find(x=>x.object.userData.terminalState==='plate-open');if(h)throw Error('closed plate incorrectly visible');
   for(const o of open)o.visible=true;closed.visible=false;
   gateProof.push({bank,t,openSupport:true,closedPlateAbsent:true});
  }
  for(const o of open)o.visible=false;closed.visible=true;
  // Actual imported red barrier top rail lies across center access strip when closed.
  const a=[b.contact[0]+b.out[0]*(-.7),-1.48+1.13,b.contact[1]+b.out[1]*(-.7)];
  ray.set(new T.Vector3(...a),new T.Vector3(b.out[0],0,b.out[1]));ray.far=1.0;let hit=ray.intersectObjects([closed],true);
  if(!hit.length)throw Error('closed barrier physical ray missing '+bank);
  closed.visible=false;gateProof.push({bank,closedRailHitM:hit[0].distance,closedVisibleOnDemand:true});
 }
 return {meshes,triangles,lights,toggleCount:toggles.length,floorCounts:{west:floors.west.length,east:floors.east.length},proof,gateProof,bounds:new T.Box3().setFromObject(root).min.toArray()};
}
main().then(r=>window.terminalVerify=r).catch(e=>{window.terminalVerifyError=String(e.stack||e);console.error(e);});
