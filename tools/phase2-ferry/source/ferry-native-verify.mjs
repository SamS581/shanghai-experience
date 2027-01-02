import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';
import {canOccupyMuseum,advanceF04Museum} from './ferry-central-museum-v1.js';
import {F04,navFloor} from './.slice-components-f05/ferry-f04-domain.js';
async function main(){
 const g=await new GLTFLoader().loadAsync('./Ferry11-native.glb');const root=g.scene;root.updateMatrixWorld(true);
 let meshes=0,tri=0,lights=0,gate=[];
 const report={gateTests:[],floorTests:0,maxFloorOffset:0,walkDomainSamples:0,stairsSourceConditional:true};
 root.traverse(o=>{if(o.isMesh){meshes++;tri+=(o.geometry.index?.count??o.geometry.attributes.position.count)/3;}if(o.isSpotLight)lights++;if(o.userData.ferryGateSide)gate.push(o);});
 if(meshes!==84||tri!==270286||lights!==8||gate.length!==2)throw Error('GLB scene mismatch '+[meshes,tri,lights,gate.length]);
 const b=new T.Box3().setFromObject(root,true);if(Math.abs(b.min.x+5.3)>1e-4||Math.abs(b.max.z-13.5)>1e-4)throw Error('bounds');
 const ray=new T.Raycaster();const visible=()=>{let arr=[];root.traverseVisible(o=>{if(o.isMesh)arr.push(o)});return arr;};
 for(const side of [-1,1]){
  const gr=gate.find(o=>o.userData.ferryGateSide===side);
  for(const height of [-2.4,-1.7,-1.07,-.75])for(const z of [-.65,0,.65]){
   ray.set(new T.Vector3(side*5.31,height,z),new T.Vector3(-side,0,0));ray.far=1.1;gr.visible=true;
   // Actual imported door leaf is within passage when closed; while open
   // no physical obstruction across padded central strip.
   const closed=ray.intersectObjects(visible(),false);gr.visible=false;
   const open=ray.intersectObjects(visible(),false);gr.visible=true;
   if(!closed.length||open.length)throw Error('gate obstruction '+JSON.stringify({side,height,z,closed:closed.map(a=>[a.object.name,a.distance]),open:open.map(a=>[a.object.name,a.distance])}));
   report.gateTests.push({side,height,z,closedDistanceM:closed[0].distance,openClear:true});
  }
 }
 const floors=visible().filter(o=>o.name.includes('native_floor')||o.name.includes('native floor')||o.name.includes('stair_tread')||o.name.includes('stair tread'));
 if(floors.length!==18)throw Error('native floor/stairs missing '+floors.map(o=>o.name));
 const floor=(level,x,z)=>{
  if(!canOccupyMuseum(level,x,z,0))return;
  report.walkDomainSamples++;
  const y=navFloor(level,x,z);ray.set(new T.Vector3(x,y+.10,z),new T.Vector3(0,-1,0));ray.far=.24;
  const h=ray.intersectObjects(floors,false)[0];if(!h)throw Error('floor missing '+JSON.stringify({level,x,z,y}));
  report.floorTests++;report.maxFloorOffset=Math.max(report.maxFloorOffset,Math.abs(h.point.y-y));
 };
 // Board lower cross-aisle and use bounded side paths away from rail and seat volumes.
 for(const x of [-4.3,-3,-1.6,0,1.6,3,4.3])for(const z of [-.5,0,.5])floor('lower',x,z);
 for(const side of [-1,1]){
  for(let z=0;z<=6.9;z+=.10)floor('lower',side*1.6,z);
  for(let z=-7.8;z<=7.8;z+=.1)for(let x=side*4.18;side*x<=4.88;x+=side*.20)floor('upper',x,z);
 }
 for(let z=F04.stair.z0+.05;z<=F04.stair.z1-.05;z+=.09)floor('stair',-.86,z);
 if(report.maxFloorOffset>.02)throw Error('floor offset '+report.maxFloorOffset);
 return {...report,meshes,tri,lights,bounds:[b.min.toArray(),b.max.toArray()]};
}
main().then(r=>window.ferryVerify=r).catch(e=>{window.ferryVerifyError=String(e.stack||e);console.error(e);});
