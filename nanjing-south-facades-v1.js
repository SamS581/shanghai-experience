/** NSF1: optional source-backed northern street elevation of No.61
 * Xinhuangpu financial building. Jialing research separate; leave its
 * current native geometry untouched pending calibrated photo detail.
 */
import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {bundFrame,toWorld} from './bund-frame.js';
import evidence from './reference/nanjing-south-facades-v1.json' with {type:'json'};
export const NANJING_SOUTH_FACADE_IDS=Object.freeze(['1196704494']);
const W=p=>new T.Vector3(...toWorld(p[0],p[1],0));
const mat=(color,roughness,metalness=0,extra={})=>new T.MeshStandardMaterial({color,roughness,metalness,...extra});
function face(a,b,center){
 const dir=b.clone().sub(a).normalize(),mid=a.clone().add(b).multiplyScalar(.5),n=new T.Vector3(-dir.z,0,dir.x);
 if(n.dot(mid.clone().sub(center))<0)n.negate();
 const d=new T.Vector3(n.z,0,-n.x),origin=dir.dot(d)>0?a:b;
 return {L:a.distanceTo(b),d,n,origin,basis:new T.Matrix4().makeBasis(d,new T.Vector3(0,1,0),n).setPosition(origin)};
}
export function southFacadesPlan({frontHeight=38.5,rearSetback=18}={}){
 const b=bundFrame.context.find(b=>b.id==='1196704494'),p=evidence.buildings.find(b=>b.id==='1196704494');
 if(!b||JSON.stringify(b.ring)!==JSON.stringify(p.ring)||b.height!==p.nativeHeight)throw Error('NSF1 frozen footprint mismatch');
 if(frontHeight<32||frontHeight>45||rearSetback<10||rearSetback>24)throw Error('NSF1 interpretation outside declared range');
 const ring=b.ring.map(W),center=ring.reduce((a,b)=>a.add(b),new T.Vector3()).divideScalar(ring.length),faces=ring.map((a,i)=>face(a,ring[(i+1)%ring.length],center)),front=faces[0];
 // Clip rear upper envelope against exact mapped footprint, distance from
 // street-facing plane. This conservative setback is NOT a survey.
 const val=p=>-front.n.dot(p.clone().sub(front.origin))-rearSetback;
 const rear=[];
 for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],u=val(a),v=val(b);if(u>=0)rear.push(a.clone());if((u>=0)!==(v>=0))rear.push(a.clone().lerp(b,u/(u-v)));}
 if(rear.length<3)throw Error('NSF1 empty rear mass');
 return {b,ring,center,faces,front,frontHeight,rearSetback,rear,rearHeight:b.height};
}
export function addNanjingSouthFacades(scene,{terrainPlan=null,enabled=true,mineralMaps=null,frontHeight=38.5,rearSetback=18}={}){
 if(mineralMaps&&['map','normalMap','roughnessMap'].some(k=>!mineralMaps[k]?.isTexture))throw Error('NSF1 requires caller-owned PBR map trio');
 const p=southFacadesPlan({frontHeight,rearSetback}),[ce,cs]=p.b.center,grade=terrainPlan?terrainPlan.landGrade(ce,cs):0;
 const group=new T.Group();group.name='NSF1 No.61 Xinhuangpu optional';group.visible=enabled;scene.add(group);
 const M={
  rose:mat(0xa58c7d,.42,.04),roseShadow:mat(0x93786a,.45,.04),roseLight:mat(0xb9a395,.39,.04),joints:mat(0x79695f,.65,.02),
  bronze:mat(0xa58b54,.42,.55),dark:mat(0x343b3c,.49,.30),
  teal:mat(0x28616a,.18,.24,{envMapIntensity:1.05}),tealShadow:mat(0x29484b,.23,.22,{envMapIntensity:.97}),
  glassGold:mat(0x747d71,.26,.18,{emissive:0xd9b486,emissiveIntensity:0}),glassBlue:mat(0x38656e,.24,.14,{emissive:0x608db0,emissiveIntensity:0}),
  lobby:mat(0x55514b,.87),roof:mat(0x67696a,.82),canopy:mat(0x464d4b,.53,.27),rear:mat(0x8e8075,.78)
 };
 for(const k of ['rose','roseShadow','roseLight','rear'])if(mineralMaps){Object.assign(M[k],mineralMaps);M[k].normalScale.set(.27,.27)}
 const batch=new Map(),add=(k,g)=>{if(!batch.has(k))batch.set(k,[]);batch.get(k).push(g)};
 const apertures=[];
 function emitter(f){
  const basis=f.basis.clone();basis.elements[13]+=grade;
  const box=(k,x,y,z,w,h,d)=>{if(w<=.001||h<=.001||d<=.001)return;const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);
   if(M[k].map){const a=g.attributes.uv,q=g.attributes.normal,v=g.attributes.position;for(let i=0;i<a.count;i++){a.setXY(i,(Math.abs(q.getX(i))>.8?v.getZ(i):v.getX(i))/1.53,(Math.abs(q.getY(i))>.8?v.getZ(i):v.getY(i))/1.53)}}
   g.applyMatrix4(basis);add(k,g)};
  const block=(k,a,b,y0,y1,z=0,d=.43)=>box(k,(a+b)*.5,(y0+y1)*.5,z-d*.5,b-a,y1-y0,d);
  const glazing=(x,w,y0,y1,k='teal',arch=false)=>{
   const y=(y0+y1)*.5,h=y1-y0,z=-.32;
   block('lobby',x-w*.5,x+w*.5,y0,y1,z-.18,.18);
   for(const s of [-1,1])box('roseShadow',x+s*(w*.5-.025),y,z*.5,.05,h,.34);
   for(const yy of [y0+.02,y1-.02])box('roseShadow',x,yy,z*.5,w,.04,.34);
   box(k,x,y,z,w-.025,h-.02,.02);
   for(const s of [-1,1])box('dark',x+s*(w*.5-.04),y,z+.035,.075,h,.07);
   for(const yy of [y0+.04,y1-.04])box('dark',x,yy,z+.035,w,.075,.07);
   if(h>w*1.6){box('dark',x,y,z+.04,.066,h,.08);box('dark',x,y0+h*.55,z+.04,w,.06,.08)}
   block('roseLight',x-w*.5-.045,x+w*.5+.045,y0-.08,y0+.025,.07,.17);
   if(arch){
     // Tall upper feature: raised shaped crown & curved metal tracery,
     // physically outlined; photo arch geometry interpreted.
     const r=w*.52,arc=new T.Shape();arc.moveTo(-r,0);arc.absarc(0,0,r,Math.PI,0,true);arc.lineTo(r,0);arc.lineTo(-r,0);
     const g=new T.ExtrudeGeometry(arc,{depth:.11,bevelEnabled:false,curveSegments:12});g.translate(x,y1-.02,z+.01);g.applyMatrix4(basis);add(k,g);
     const curve=new T.CatmullRomCurve3(Array.from({length:13},(_,i)=>new T.Vector3(x-r*Math.cos(i*Math.PI/12),y1+r*Math.sin(i*Math.PI/12),-.02).applyMatrix4(basis)));
     add('dark',new T.TubeGeometry(curve,12,.065,5,false));
   }
   apertures.push({x,w,y0,y1,z,arch});
  };
  return {box,block,glazing,basis};
 }
 const H=p.frontHeight,L=p.front.L,f=emitter(p.front),{block,box,glazing}=f;
 const cell=(a,b,y0,y1,slots,z=0)=>{
  let prev=a;for(const q of slots){let lo=q.x-q.w*.5,hi=q.x+q.w*.5;block('rose',prev,lo,y0,y1,z,.45);block('roseShadow',lo,hi,y0,q.y0,z,.45);if(q.arch){
     const r=q.w*.52,ns=14;
     for(let j=0;j<ns;j++){const aa=lo+q.w*j/ns,bb=lo+q.w*(j+1)/ns,mid=(aa+bb)*.5-q.x;
      const cap=q.y1+Math.sqrt(Math.max(0,r*r-mid*mid));block('rose',aa,bb,cap,y1,z,.45);}
    }else block('rose',lo,hi,q.y1,y1,z,.45);glazing(q.x,q.w,q.y0,q.y1,q.k,q.arch);prev=hi;}block('rose',prev,b,y0,y1,z,.45);
 };
 // Source photograph: four paired macro-bays left and right, narrow inner
 // single slots near a projecting central monumental glazed axis.
 const widths=[1.17,1.08,1.05,.72,1.22,.72,1.05,1.08,1.17],sum=widths.reduce((a,b)=>a+b,0);let a=0;
 for(let i=0;i<widths.length;i++){
  const w=L*widths[i]/sum,b=a+w,x=(a+b)*.5,central=i===4,inner=i===3||i===5;
  let cw=w*(central?.72:.69);
  cell(a,b,0,4.4,[{x,w:cw,y0:.38,y1:3.88,k:'glassGold'}]);
  cell(a,b,4.4,12.6,[{x,w:cw,y0:4.7,y1:11.45,k:'glassGold'}]);
  block('bronze',a+.19,b-.19,11.74,12.13,.14,.23);
  // Raised pale pilaster between slab fields, restrained historic-style relief.
  block('roseLight',a+.10,a+.58,4.1,H-.45,.11,.44);
  block('roseLight',b-.58,b-.10,4.1,H-.45,.11,.44);
  if(central){
   for(const [lo,hi] of [[12.8,23.0],[23.25,H-1.42]]){
    const sw=cw*.47,sep=.28;
    cell(a,b,lo,hi,[{x:x-sw*.5-sep*.5,w:sw,y0:lo+.24,y1:hi-.25,k:'teal'},{x:x+sw*.5+sep*.5,w:sw,y0:lo+.24,y1:hi-.25,k:'teal'}]);
    block('bronze',a+.47,a+.77,lo,hi,.19,.32);block('bronze',b-.77,b-.47,lo,hi,.19,.32);
    for(let j=1;j<5;j++)box('dark',x,lo+(hi-lo)*j/5,-.27,cw,.055,.05);
   }
   // Source shallow curved canopy silhouette over the central bay.
   const r=cw*.67,arc=new T.Shape();arc.moveTo(-r,0);arc.quadraticCurveTo(0,r*.60,r,0);arc.lineTo(-r,0);
   const g=new T.ExtrudeGeometry(arc,{depth:2.5,bevelEnabled:false,curveSegments:20});g.translate(x,H-.1,-2);g.applyMatrix4(f.basis);add('canopy',g);
   block('rose',a,b,23.0,23.25,0,.4);
  }else{
   const n=inner?1:2,ww=w*(inner?.32:.235),xs=n===1?[x]:[x-w*.20,x+w*.20];
   const lo=12.8,top=H-7.5,dy=(top-lo)/4;
   for(let j=0;j<4;j++){
    const y=lo+j*dy;const s=xs.map((x,k)=>({x,w:ww,y0:y+dy*.26,y1:y+dy*.74,k:(i+j+k)%6===1?'tealShadow':'teal'}));
    cell(a,b,y,y+dy,s);
    block('joints',a,b,y+.026,y+.044,.012,.02);
   }
   cell(a,b,top,H-.58,xs.map(x=>({x,w:ww,y0:top+.45,y1:H-1.85,k:'teal',arch:true})));
  }
  block('roseLight',a,b,H-.58,H-.25,.12,.43);
  // Thin stone course lines on solid spandrels only, never across glazing.
  block('joints',a,b,12.45,12.48,.013,.024);
  a=b;
 }
 block('rose',0,L,12.60,12.80,0,.4);
 block('roseLight',0,L,H-.25,H,.16,.48);
 // Unseen side/rear walls are deliberately quiet. Keep a physical closed
 // lower body and exact clipped high native envelope, not extra fake roofs.
 for(let i=1;i<p.faces.length;i++){
  const q=p.faces[i],e=emitter(q);e.block('rear',0,q.L,0,H,0,.45);
  for(const yy of [4.4,12.6,H-.28])e.block('roseShadow',0,q.L,yy-.07,yy+.07,.04,.10);
 }
 function solid(ring,y,height,k){const s=new T.Shape(ring.map(q=>new T.Vector2(q.x,-q.z))),g=new T.ExtrudeGeometry(s,{depth:height,bevelEnabled:false,steps:1});g.rotateX(-Math.PI/2);g.translate(0,grade+y,0);add(k,g)}
 solid(p.ring,H-.24,.24,'roof');solid(p.rear,H,p.rearHeight-H,'rear');
 let tris=0;for(const [k,geo] of batch){ // normalize indexed/nonindexed inputs for merged extrusion mix.
  const norm=geo.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(norm);for(const q of new Set([...geo,...norm]))q.dispose();if(!g)throw Error('NSF1 geometry merge failed '+k);
  g.computeBoundingSphere();const m=new T.Mesh(g,M[k]);m.name=k;m.receiveShadow=true;group.add(m);tris+=g.attributes.position.count/3;
 }
 return {group,stats:{triangles:tris,draws:group.children.length,apertures,frontHeight:H,rearHeight:p.rearHeight,rearSetback},setMode(mode){const a=mode==='night'?1:mode==='dusk'?.55:0;M.glassGold.emissiveIntensity=.24*a;M.glassBlue.emissiveIntensity=.16*a;},setEnabled(e){group.visible=!!e},dispose(){scene.remove(group);group.children.forEach(m=>m.geometry.dispose());Object.values(M).forEach(m=>m.dispose())}};
}
