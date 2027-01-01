// Source-informed east waterfront life and lighting. All lamp and distant
// visitor positions are candidate placements on existing native mesh support,
// NOT surveyed real fixtures or actual individuals. Explicitly limited to
// long-distance scale; not a replacement for close human assets.
import * as T from 'three';
import {bundFrame,toWorld,fromWorld} from './bund-frame.js';
const GROUND=/^(East retaining stone(?:\.00[12])?|estimated far riverfront concrete|estimated river retaining concrete)$/;
const WATER_Y=-3.63;
function rng(seed=20421){return ()=>{seed=(1664525*seed+1013904223)>>>0;return seed/4294967296}}
export function attachBankWash(night, sourceName){
 if(!GROUND.test(sourceName))return;
 const prev=night.onBeforeCompile,prior=night.customProgramCacheKey?.bind(night);
 night.onBeforeCompile=(sh,r)=>{
  prev.call(night,sh,r);
  // Conditioning only changes actual east retaining material primitives:
  // subdued warm wall lights and violet spill in the museum sector.
  sh.fragmentShader=sh.fragmentShader.replace('totalEmissiveRadiance=emit*neonPhase;',`
   float bankS=-452.59435-w.z;
   float central=smoothstep(-520.,-370.,bankS)*(1.-smoothstep(370.,520.,bankS));
   float museum=exp(-pow((bankS+54.)/93.,2.));
   float lightHeight=exp(-pow((w.y+.65)/1.28,2.));
   float lampRhythm=pow(.5+.5*cos(bankS*.49+.4*sin(bankS*.033)),14.);
   vec3 baseWash=mix(vec3(.10,.089,.073),vec3(.11,.080,.15),museum);
   vec3 localWash=baseWash*lightHeight*(.42+.49*lampRhythm)*central;
   totalEmissiveRadiance=(emit+localWash*(.6+.4*facade))*neonPhase;`);
 };
 night.customProgramCacheKey=()=> (prior?prior():'')+',east-bank-source-wash-v1';
 night.needsUpdate=true;
}
export function createBankLife(scene,nativeGroup){
 const root=new T.Group();root.name='Distant bank activity and candidate recessed lighting';scene.add(root);
 nativeGroup.updateMatrixWorld(true);
 const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0),random=rng();
 const stats={tested:0,lamps:0,visitors:0,walking:0,rejected:0,groundMaterials:{}};
 function support(e,s){
  stats.tested++;
  const O=new T.Vector3(...toWorld(e,s,8.0));ray.set(O,down);
  const hits=ray.intersectObject(nativeGroup,true);
  // First solid intersection must itself be a suitable native surface;
  // never select a floor hidden by a building or a roof/vegetation.
  const h=hits[0];if(!h||!GROUND.test(h.object.material.name)||h.point.y<WATER_Y+.30||h.point.y>2.0||Math.abs(h.face.normal.y)<.8){stats.rejected++;return null;}
  stats.groundMaterials[h.object.material.name]=(stats.groundMaterials[h.object.material.name]||0)+1;return h.point.clone();
 }
 const rows=bundFrame.shoreline.filter(q=>q[0]>-510&&q[0]<510);
 const lamps=[],visitors=[];
 // Coarse mapped shoreline interpolation: every candidate is separately
 // native-ray tested before placement. Do not extrapolate on pier.
 for(let i=1;i<rows.length-1;i+=2){
  const [s,_,e]=rows[i],prev=rows[i-1],next=rows[i+1];
  let tangent=new T.Vector3(...toWorld(next[2],next[0],0)).sub(new T.Vector3(...toWorld(prev[2],prev[0],0))).normalize();
  const lamp=support(e+2.7,s);
  if(lamp)lamps.push({p:lamp,yaw:Math.atan2(tangent.x,tangent.z)});
  // Source photos show sparse, intermittent groups, not a continuous crowd.
  if(random()<.66){
   const count=1+Math.floor(random()*3);
   for(let j=0;j<count;j++){
    const ss=s+(j-1)*.92,ee=e+5.0+random()*3.5,p=support(ee,ss);
    if(!p)continue;
    const es=fromWorld(...p.toArray()),bearing=random()*Math.PI*2;
    const walk=random()<.55,dist=walk?.54+random()*.42:0;
    const d=new T.Vector3(Math.sin(bearing)*dist,0,Math.cos(bearing)*dist);
    const a=fromWorld(...p.clone().add(d).toArray()),bb=fromWorld(...p.clone().sub(d).toArray());
    const endA=walk?support(a[0],a[1]):null,endB=walk?support(bb[0],bb[1]):null;
    const walking=!!(endA&&endB&&Math.abs(endA.y-p.y)<.08&&Math.abs(endB.y-p.y)<.08);
    visitors.push({p,h:1.55+random()*.26,color:new T.Color().setHSL(random(),.13+random()*.28,.14+random()*.31),bearing,phase:random()*6.28,walking,d:walking?d:new T.Vector3()});
   }
  }
 }
 const dummy=new T.Object3D();
 const lampMat=new T.MeshBasicMaterial({color:new T.Color(0)});
 const metal=new T.MeshStandardMaterial({color:0x30352f,roughness:.72});
 const fixtures=new T.InstancedMesh(new T.BoxGeometry(.22,.12,.43),metal,lamps.length);
 const emitters=new T.InstancedMesh(new T.BoxGeometry(.095,.06,.32),lampMat,lamps.length);
 for(let i=0;i<lamps.length;i++){
  const l=lamps[i];dummy.position.copy(l.p);dummy.position.y+=.10;dummy.rotation.set(0,l.yaw,0);dummy.updateMatrix();fixtures.setMatrixAt(i,dummy.matrix);
  dummy.position.y+=.07;dummy.updateMatrix();emitters.setMatrixAt(i,dummy.matrix);
 }
 fixtures.computeBoundingSphere();emitters.computeBoundingSphere();root.add(fixtures,emitters);
 const torsoMat=new T.MeshStandardMaterial({color:0xffffff,roughness:.92}),skinMat=new T.MeshStandardMaterial({color:0x9b806d,roughness:.95}),legMat=new T.MeshStandardMaterial({color:0x24282d,roughness:.91});
 const torso=new T.InstancedMesh(new T.CapsuleGeometry(.16,.42,3,7),torsoMat,visitors.length),heads=new T.InstancedMesh(new T.SphereGeometry(.105,7,5),skinMat,visitors.length),legs=new T.InstancedMesh(new T.CapsuleGeometry(.064,.46,2,5),legMat,visitors.length*2);
 root.add(torso,heads,legs);
 const offset=new T.Vector3(),vpos=new T.Vector3();
 for(let i=0;i<visitors.length;i++)torso.setColorAt(i,visitors[i].color);
 function setTime(t){
  for(let i=0;i<visitors.length;i++){
   const v=visitors[i],k=v.h/1.65;
   vpos.copy(v.p).addScaledVector(v.d,Math.sin(t*.61+v.phase));
   const gait=v.walking?Math.sin(t*5.4+v.phase)*.24:0;
   dummy.scale.set(k,k,k);dummy.rotation.set(0,v.bearing,0);
   dummy.position.copy(vpos);dummy.position.y+=k*1.04;dummy.updateMatrix();torso.setMatrixAt(i,dummy.matrix);
   dummy.position.copy(vpos);dummy.position.y+=k*1.52;dummy.updateMatrix();heads.setMatrixAt(i,dummy.matrix);
   for(let j=0;j<2;j++){
    const x=(j===0?-.086:.086)*k;
    offset.set(Math.cos(v.bearing)*x,0,-Math.sin(v.bearing)*x);
    dummy.position.copy(vpos).add(offset);dummy.position.y+=k*.38;
    dummy.rotation.set(gait*(j===0?-1:1),v.bearing,0);dummy.updateMatrix();legs.setMatrixAt(i*2+j,dummy.matrix);
   }
  }
  for(const o of [torso,heads,legs]){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();}
 }
 stats.lamps=lamps.length;stats.visitors=visitors.length;stats.walking=visitors.filter(v=>v.walking).length;
 setTime(0);
 function setMode(mode){
  lampMat.color.setRGB(...(mode==='night'?[2.1,1.66,1.13]:mode==='dusk'?[.75,.52,.34]:[.22,.20,.16]));
 }
 return{root,stats,setTime,setMode};
}
