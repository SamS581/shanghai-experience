// Real source-derived cast iron integrated street fixtures; authored dimensions
// from photo ratios and nominal placement from published 14m spacing.
// No unrelated ornaments on protected fast-zone corridor.
import * as T from 'three';
import {RoundedBoxGeometry} from 'three/addons/geometries/RoundedBoxGeometry.js';
import {toWorld} from './bund-frame.js';
import evidence from './reference/nanjing-lightrow-v40.json' with {type:'json'};
export const NANJING_LIGHTROW=evidence;
export function makeContinuationFixtureBatchV71(scene,rows,floorAt,{arcs,physicalLightArcs=[]}={}){
 if(!Array.isArray(arcs)||!arcs.length||arcs.some(a=>!Number.isFinite(a)))throw Error("Expected exact continuation arc list");
 const group=new T.Group();group.name='optional source-shaped continuation central axis lighting row';scene.add(group);group.visible=false;
 const iron=new T.MeshStandardMaterial({color:0x3c4040,roughness:.64,metalness:.52});
 const dark=new T.MeshStandardMaterial({color:0x252b2b,roughness:.58,metalness:.48});
 const lens=new T.MeshPhysicalMaterial({color:0xe5e5df,metalness:0,roughness:.15,transparent:true,opacity:.25,depthWrite:false,side:T.DoubleSide,clearcoat:.65});
 const core=new T.MeshStandardMaterial({color:0xdedbd1,roughness:.62,emissive:0xffe4c8,emissiveIntensity:0});
 const projectorLens=new T.MeshStandardMaterial({color:0x7a8686,roughness:.30,metalness:.26,emissive:0xffe3c1,emissiveIntensity:0});
 const lightbase=arcs.map(a=>{const r=rows.find(x=>Math.abs(x.arc-a)<1e-6);if(!r)throw Error('Missing native mapped continuation lamp arc '+a);return r;});
 const H=evidence.nominalHeightM, clearHeight=evidence.glassHeightM, cap=.11, glassLow=H-cap-clearHeight;
 const castProfile=[[.10,0],[.11,.008],[.11,.037],[.101,.046],[.096,.085],[.095,glassLow-.14],[.105,glassLow-.13],[.105,glassLow-.045],[.112,glassLow-.04],[.112,glassLow]];
 const shaft=new T.LatheGeometry(castProfile.map(([r,y])=>new T.Vector2(r,y)),24);
 const capGeo=new T.LatheGeometry([[.112,0],[.112,.025],[.106,.095],[.102,.11],[0,.11]].map(([r,y])=>new T.Vector2(r,y)),24);
 const clearGeo=new T.CylinderGeometry(.108,.108,clearHeight,24,1,true);
 const opalGeo=new T.CylinderGeometry(.061,.061,clearHeight-.045,20);
 const bottomRing=new T.CylinderGeometry(.110,.110,.028,24),topRing=bottomRing.clone();
 const sideBody=new RoundedBoxGeometry(.126,.81,.16,2,.012);
 const sidePlate=new RoundedBoxGeometry(.012,.66,.12,1,.005);
 const sideInset=new T.BoxGeometry(.007,.085,.085);
 const dummy=new T.Object3D(), poleStart=[], targets=[], lamps=[], beams=[];
 const batch=(geometry,material,count,name)=>{const mesh=new T.InstancedMesh(geometry,material,count);mesh.name=name;group.add(mesh);return mesh};
 const shafts=batch(shaft,iron,lightbase.length,'source-shape graphite cast iron shafts'),
 caps=batch(capGeo,dark,lightbase.length,'dark top caps'),
 glasses=batch(clearGeo,lens,lightbase.length,'cylindrical clear housings'),
 opals=batch(opalGeo,core,lightbase.length,'internal opal luminaires'),
 bottom=batch(bottomRing,iron,lightbase.length,'lower glazing collars'),
 top=batch(topRing,iron,lightbase.length,'upper glazing collars'),
 sides=batch(sideBody,dark,lightbase.length*2,'paired integrated projector/service housings'),
 plates=batch(sidePlate,iron,lightbase.length*2,'housing side inset plates'),
 insets=batch(sideInset,projectorLens,lightbase.length*2,'recessed projector windows');
 function at(mesh,i,pos,rot=0){
  dummy.position.copy(pos);dummy.rotation.set(0,rot,0);dummy.scale.set(1,1,1);dummy.updateMatrix();mesh.setMatrixAt(i,dummy.matrix)
 }
 for(let i=0;i<lightbase.length;i++){
  const r=lightbase[i],e=r.center[0],s=r.center[1],y=floorAt(e,s);
  if(!Number.isFinite(y))throw Error('Native floor missing at source lamp');
  const base=new T.Vector3(...toWorld(e,s,y));poleStart.push(base);
  const p=(dy,off=0)=>new T.Vector3(...toWorld(e+r.normal[0]*off,s+r.normal[1]*off,y+dy));
  at(shafts,i,base);at(caps,i,p(H-cap));at(glasses,i,p(glassLow+clearHeight*.5));at(opals,i,p(glassLow+clearHeight*.5));at(bottom,i,p(glassLow+.013));at(top,i,p(H-cap-.013));
  // Narrow rectangular modules seen on either side of the actual shaft.
  // local box x points laterally; local z aligns along the street.
  const n=p(0,1).sub(base).normalize(),yaw=Math.atan2(-n.z,n.x);
  for(const [j,q] of [-1,1].entries()){
   const h=evidence.sideModuleCenterHeightM,k=i*2+j,rot=yaw;
   at(sides,k,p(h,q*.137),rot);at(plates,k,p(h,q*.199),rot);at(insets,k,p(h-.295,q*.202),rot);
   if(!physicalLightArcs.includes(arcs[i]))continue;
   const light=new T.SpotLight(0xffe5c4,0,13,.63,.75,2);
   light.name='source-informed modest downward street projector';
   light.position.copy(p(h-.26,q*.18));
   const target=new T.Object3D();target.position.copy(p(.02,q*3.8));scene.add(target);light.target=target;targets.push(target);
   group.add(light);lamps.push(light);beams.push({pole:i,side:q,origin:light.position.toArray(),target:target.position.toArray()});
  }
 }
 for(const o of group.children)if(o.isInstancedMesh){o.instanceMatrix.needsUpdate=true;o.computeBoundingSphere();o.computeBoundingBox();}
 let mode='day';
 function setMode(m){mode=m;core.emissiveIntensity=m==='day'?0:m==='night'?2.25:1.30;projectorLens.emissiveIntensity=m==='day'?0:m==='night'?.32:.18;
  // Authored visual photometry, not actual fixture IES. Wide matched pair
  // covers path sides; no added shadow-map pass or flare billboards.
  for(const l of lamps)l.intensity=m==='day'?0:m==='night'?92:54;
 }
 setMode('day');
 function audit(){return {source:evidence.sourceCountEastSection,nominalSpacingM:evidence.sourceNominalSpacingM,arcs,physicalLightArcs,poles:poleStart.length,actualPoleBases:poleStart.map(p=>p.toArray()),height:H,glassHeight:clearHeight,glassCasing:true,projectorCount:lamps.length,beams,mode,fixtureMeshes:group.children.filter(o=>o.isInstancedMesh).length,lightsCastShadows:lamps.some(l=>l.castShadow),scope:'V40 source shape and inferred central 14m phase extended only within documented Sichuan section. Physical illumination only first three continuation poles, remaining emissive heads approximate; no surveyed installation or IES.'}}
 return {group,setMode,audit,setVisible(on){group.visible=!!on;},dispose(){for(const t of targets)scene.remove(t);group.removeFromParent();for(const o of group.children)if(o.geometry)o.geometry.dispose();for(const m of [iron,dark,lens,core,projectorLens])m.dispose();}};
}
