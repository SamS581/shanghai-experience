// Source-centered East Nanjing Road pocket: existing mapped façade footprint
// envelope, physically lit planar paving, no false assertion of surveyed lamps.
import * as T from 'three';
import {toWorld} from './bund-frame.js';
import plan from './reference/nanjing-east-approach-v1.json' with {type:'json'};
const rows=plan.rows;
const point=(r,l)=>[r.center[0]+r.normal[0]*l,r.center[1]+r.normal[1]*l];
const bounds=r=>[Math.max(-11.5,r.limits[0]+.85),Math.min(8.7,r.limits[1]-.85)];
const lane=r=>Math.min(1.7,r.arc*.5); // offset north of modeled central light row
const lightsAt=[12,32,52,72]; // approximate from source central-row design
const lightRows=lightsAt.map(a=>rows[Math.round(a*2)]);
const poles=lightRows.map(r=>r.center);
const distance=(a,b)=>Math.hypot(a[0]-b[0],a[1]-b[1]);
export function makeNanjingDomain(){
 const path=rows.slice().reverse().map(r=>{const [e,s]=point(r,lane(r));return {e,s}});
 const end=rows[0].center;path.push({e:end[0]+1.35,s:end[1]});
 function nearest(e,s){
  let best=null;
  for(let i=0;i<rows.length-1;i++){const a=rows[i],b=rows[i+1],dx=b.center[0]-a.center[0],dy=b.center[1]-a.center[1],l2=dx*dx+dy*dy;
   const raw=((e-a.center[0])*dx+(s-a.center[1])*dy)/l2,t=Math.max(0,Math.min(1,raw)),p=[a.center[0]+dx*t,a.center[1]+dy*t],d=distance(p,[e,s]);if(!best||d<best.distance)best={i,t,raw,p,distance:d,l:(e-p[0])*a.normal[0]+(s-p[1])*a.normal[1]};
  }
  return best;
 }
 function allowed(e,s){
  if(e>=end[0]-.2&&e<=end[0]+1.55&&Math.abs(s-end[1])<=.82)return true;
  const n=nearest(e,s),r=rows[n.i],b=bounds(r),edgeOverflow=(n.i===0&&n.raw<-.4)||(n.i===rows.length-2&&n.raw>1.4);
  return !edgeOverflow&&n.l>=b[0]+.65&&n.l<=b[1]-.65&&poles.every(p=>distance(p,[e,s])>.76);
 }
 return {path,allowed,poles,rows,bounds,lane};
}
function pavingMaterial(path){
 const m=new T.MeshStandardMaterial({color:0xbdb6a9,roughness:.72,metalness:0,side:T.DoubleSide});
 const loader=new T.TextureLoader();
 for(const [key,name] of [['map','stone'],['normalMap','normal'],['roughnessMap','rough']]){
  const t=loader.load(path+'/'+name+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(key==='map')t.colorSpace=T.SRGBColorSpace;m[key]=t;
 }
 m.normalScale.set(.58,.58);
 const wet={value:.88};
 m.onBeforeCompile=sh=>{
  sh.uniforms.njWet=wet;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec2 njMetres;').replace('#include <project_vertex>','#include <project_vertex>\nnjMetres=uv*2.8;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 njMetres;uniform float njWet;
  float njHash(vec2 q){return fract(sin(dot(q,vec2(23.41,77.13)))*43758.53);}
  float njNoise(vec2 q){vec2 b=floor(q),p=fract(q);p=p*p*(3.-2.*p);return mix(mix(njHash(b),njHash(b+vec2(1.,0.)),p.x),mix(njHash(b+vec2(0.,1.)),njHash(b+1.),p.x),p.y);}
  `).replace('#include <map_fragment>',`#include <map_fragment>
   vec2 nm=njMetres;float shift=step(.5,mod(floor(nm.x/.70),2.))*.45;
   vec2 cell=vec2(nm.x/.70,(nm.y+shift)/.90);
   vec2 line=min(fract(cell),1.-fract(cell));
   float seam=1.-smoothstep(.006,.010+max(fwidth(cell.x),fwidth(cell.y)),min(line.x,line.y));
   float variant=.88+.16*njHash(floor(cell));
   float band=1.-smoothstep(.48,.54,abs(nm.x));
   float strip=1.-smoothstep(.07,.105,abs(abs(nm.x)-.68));
   float wetFilm=smoothstep(.35,.76,njNoise(nm*.52)*.64+njNoise(nm*1.9)*.26+njNoise(nm*11.)*.10)*njWet;
   diffuseColor.rgb*=variant*(1.-seam*.28)*(1.-wetFilm*.19);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.69,.75,.80),band*.70);
   diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.25,1.20,1.13),strip*.72);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(max(.38,roughnessFactor),.19,wetFilm);
  `);
 };
 m.customProgramCacheKey=()=> 'nanjing-source-guided-stone-v1';
 return {m,wet};
}
export function addNanjingApproach(scene,ground,floorAt,{path='./bank12-stone'}={}){
 const D=makeNanjingDomain(),paving=pavingMaterial(path),pos=[],uv=[],ix=[];
 // Use the pre-existing lower-ground native surface as grade datum, not a
 // fabricated surveyed slope. One continuous triangulated paver surface.
 const across=18;
 for(let i=0;i<rows.length;i++){const r=rows[i],b=bounds(r);
  for(let j=0;j<=across;j++){const l=b[0]+(b[1]-b[0])*j/across;const [e,s]=point(r,l);const y=floorAt(e,s);
   if(!Number.isFinite(y))throw Error('Nanjing native underlying floor missing');
   pos.push(...toWorld(e,s,y+.018));uv.push(l/2.8,r.arc/2.8);
  }
  if(i)for(let j=0;j<across;j++){const a=(i-1)*(across+1)+j,b=i*(across+1)+j;ix.push(a,b,a+1,b,b+1,a+1);}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
 // Orient all surface triangles upward, independent of signed strip winding.
 if(g.attributes.normal.getY(Math.floor(g.attributes.normal.count/2))<0){for(let i=0;i<ix.length;i+=3)[ix[i+1],ix[i+2]]=[ix[i+2],ix[i+1]];g.setIndex(ix);g.computeVertexNormals();}
 const floor=new T.Mesh(g,paving.m);floor.name='Nanjing East Extension continuous directional stone candidate';floor.receiveShadow=true;ground.add(floor);
 const group=new T.Group();group.name='source-informed central axis lighting row';scene.add(group);
 const metal=new T.MeshStandardMaterial({color:0x282b29,roughness:.50,metalness:.70}),glass=new T.MeshStandardMaterial({color:0xe8e5d6,emissive:0xffe6bc,emissiveIntensity:0,roughness:.36});
 function cylinder(top,bottom,height,m,y,e,s){const o=new T.Mesh(new T.CylinderGeometry(top,bottom,height,12),m);o.position.set(...toWorld(e,s,y));group.add(o);}
 for(const r of lightRows){const [e,s]=r.center,h=floorAt(e,s);cylinder(.085,.15,.22,metal,h+.11,e,s);cylinder(.075,.095,5.55,metal,h+2.99,e,s);cylinder(.073,.073,.77,glass,h+6.15,e,s);cylinder(.08,.08,.08,metal,h+6.575,e,s);
  const mid=new T.Mesh(new T.BoxGeometry(.20,.58,.13),metal);mid.position.set(...toWorld(e,s,h+3.35));group.add(mid);
 }
 return {...D,group,floor,setMode(mode){paving.wet.value=mode==='day'?.15:mode==='night'?.75:.88;glass.emissiveIntensity=mode==='day'?0:mode==='dusk'?1.1:1.55;},audit(){return {enabled:true,sourceArc:plan.selectedArcM,sourceWayLength:plan.wayLengthM,rows:rows.length,pavingTriangles:ix.length/3,lamps:poles.length,limits:'Map-derived centre line/footprint bounds. Paving grain from CC0, joint scale, band location and central lamp placement are visual estimates; no survey and no actual retail interiors.'}}};
}
