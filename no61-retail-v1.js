// Source-supported street-facing glazing revision. Preserve exact original
// upper/lower source geometry for reversible review. Authored representative
// interior is not a measured interior; sign text is official present address.
import * as T from 'three';
import {mergeGeometries} from 'three/addons/utils/BufferGeometryUtils.js';
import {southFacadesPlan} from './nanjing-south-facades-v1.js';
export function attachNo61RetailV1(south,{terrainPlan,signTexture,environmentFor=()=>null}={}){
 if(!south?.group||!signTexture?.isTexture||!terrainPlan?.landGrade||typeof environmentFor!=='function')throw Error('Missing native No61 retail integration inputs');
 const stats=south.stats,p=southFacadesPlan({frontHeight:stats.frontHeight,rearSetback:stats.rearSetback}),originalGlass=south.group.children.find(m=>m.name==='glassGold'),originalLobby=south.group.children.find(m=>m.name==='lobby');
 if(!originalGlass||!originalLobby||!stats.apertures||originalLobby.geometry.index||originalGlass.geometry.index)throw Error('Unmatched native source glass/lobby');
 const all=stats.apertures,lower=all.map((a,i)=>({a,i})).filter(q=>q.a.y1<=12.6),upper=all.map((a,i)=>({a,i})).filter(q=>q.a.y1>12.6);
 if(lower.length!==18||all.length!==92||originalLobby.geometry.attributes.position.count!==all.length*36||originalGlass.geometry.attributes.position.count!==lower.length*36)throw Error('Unexpected exact native mesh box partitions');
 const saved={glass:originalGlass.visible,lobby:originalLobby.visible},basis=p.front.basis.clone();basis.elements[13]+=terrainPlan.landGrade(...p.b.center);
 const group=new T.Group();group.name='optional No61 modelled bank glazing mullions and shallow interior';group.visible=false;south.group.add(group);
 // Preserve bit-for-bit upper-only backing vertices, normals and UVs.
 const upperGeometry=new T.BufferGeometry();
 for(const [name,attr] of Object.entries(originalLobby.geometry.attributes)){
  const s=attr.itemSize,n=36*s,arr=new attr.array.constructor(upper.length*n);
  upper.forEach(({i},k)=>arr.set(attr.array.subarray(i*n,(i+1)*n),k*n));
  upperGeometry.setAttribute(name,new T.BufferAttribute(arr,s,attr.normalized));
 }
 upperGeometry.computeBoundingSphere();
 const upperMesh=new T.Mesh(upperGeometry,originalLobby.material);upperMesh.name='exact native upper-only lobby backing';upperMesh.receiveShadow=originalLobby.receiveShadow;group.add(upperMesh);
 const M={
  frame:new T.MeshStandardMaterial({color:0x353934,metalness:.50,roughness:.34}),
  jamb:new T.MeshStandardMaterial({color:0x625e51,roughness:.81}),
  back:new T.MeshStandardMaterial({color:0x6a685a,roughness:.85,emissive:0x8c805d,emissiveIntensity:0}),
  floor:new T.MeshStandardMaterial({color:0x796e60,roughness:.69}),
  recess:new T.MeshStandardMaterial({color:0x383c37,roughness:.72}),
  ceiling:new T.MeshStandardMaterial({color:0xa9a48d,roughness:.78,emissive:0xd9c69e,emissiveIntensity:0}),
  screen:new T.MeshStandardMaterial({color:0xb1a78d,roughness:.76,emissive:0x978d71,emissiveIntensity:0}),
  glass:new T.MeshPhysicalMaterial({color:0x82aeb0,roughness:.16,metalness:.12,transparent:true,opacity:.36,depthWrite:false,envMapIntensity:.85}),
  blueGlass:new T.MeshPhysicalMaterial({color:0x3c7885,roughness:.21,metalness:.18,transparent:true,opacity:.47,depthWrite:false,envMapIntensity:.75}),
  sign:new T.MeshStandardMaterial({map:signTexture,roughness:.54,emissiveMap:signTexture,emissive:0xffffff,emissiveIntensity:0}),
  signEdge:new T.MeshStandardMaterial({color:0x4a3733,roughness:.62})
 };
 const batches=new Map();
 function add(k,g){g.applyMatrix4(basis);const a=batches.get(k)||[];a.push(g);batches.set(k,a);}
 function box(k,x,y,z,w,h,d){if(Math.min(w,h,d)<=.001)return;const g=new T.BoxGeometry(w,h,d);g.translate(x,y,z);add(k,g);}
 function panel(k,x,y,z,w,h){const g=new T.PlaneGeometry(w,h);g.translate(x,y,z);add(k,g);}
 let panes=0,mullions=0,interiors=0,signs=0;
 for(const {a,i} of lower){
  const h=a.y1-a.y0,w=a.w-.08,x=a.x,y=(a.y0+a.y1)/2,z=a.z;
  // Actual developer photo shows subdivided tall lower glazing, not beige
  // featureless panels. Grid count is source-relative approximate.
  const cols=w>4.0?3:2,rows=h>5?5:3;
  // Three-dimensional room shell, behind original .32m glazing plane.
  box('back',x,y,-2.05,w,h,.14);
  box('jamb',x-w/2+.065,y,-1.20,.13,h,1.66);box('jamb',x+w/2-.065,y,-1.20,.13,h,1.66);
  box('floor',x,a.y0+.055,-1.19,w,.11,1.65);box('ceiling',x,a.y1-.075,-1.19,w,.15,1.65);
  // A subdued interior subdivision and wall panel; unknown occupancy.
  if(i%3!==1)box('recess',x+(i%2?.18:-.18)*w,y-.06,-1.68,.22,h*.87,.46);
  if(i%4===0||i%4===3)box('screen',x-w*.20,a.y0+.30*h,-1.97,w*.29,h*.44,.06);
  for(let col=0;col<cols;col++)for(let row=0;row<rows;row++){
   const cw=w/cols,ch=h/rows;
   panel((i+row+col)%5===0?'blueGlass':'glass',x-w/2+cw*(col+.5),a.y0+ch*(row+.5),z+.006,cw-.07,ch-.07);
   panes++;
  }
  for(let col=1;col<cols;col++){box('frame',x-w/2+w*col/cols,y,z+.035,.105,h,.13);mullions++;}
  for(let row=1;row<rows;row++){box('frame',x,a.y0+h*row/rows,z+.035,w,.105,.13);mullions++;}
  interiors++;
 }
 // Street-level source photographs show red/white bank-name fascia at
 // outer parts. Exact tenant name independently verified; no copied logo.
 for(const x of [p.front.L*.15,p.front.L*.84]){
  const w=5.1,h=.72;
  box('signEdge',x,4.12,.18,w+.08,h+.07,.15);
  panel('sign',x,4.12,.266,w,h);signs++;
 }
 let newTriangles=upperGeometry.attributes.position.count/3;
 for(const [k,geo] of batches){const norm=geo.map(g=>g.index?g.toNonIndexed():g);const g=mergeGeometries(norm);for(const q of new Set([...geo,...norm]))q.dispose();if(!g)throw Error('No61 retail batch merge failure');g.computeBoundingSphere();const m=new T.Mesh(g,M[k]);m.name='No61 '+k;m.receiveShadow=true;group.add(m);newTriangles+=g.attributes.position.count/3;}
 let enabled=false,mode=null;
 function sync(){group.visible=enabled;originalGlass.visible=enabled?false:saved.glass;originalLobby.visible=enabled?false:saved.lobby;}
 function setMode(v){mode=v;const t=environmentFor(v),env=t?.isTexture?t:t?.texture;for(const m of [M.glass,M.blueGlass])if(m.envMap!==env){m.envMap=env??null;m.needsUpdate=true;}M.back.emissiveIntensity=v==='day'?0:v==='dusk'?.10:.08;M.ceiling.emissiveIntensity=v==='day'?0:v==='dusk'?.23:.14;M.screen.emissiveIntensity=v==='day'?0:v==='dusk'?.09:.04;M.sign.emissiveIntensity=v==='day'?0:v==='dusk'?.36:.2;}
 function audit(){return {enabled,mode,lowerApertures:lower.length,upperAperturesPreserved:upper.length,panes,mullions,interiors,signs,addedTriangles:newTriangles,removedTriangles:(originalLobby.geometry.attributes.position.count+originalGlass.geometry.attributes.position.count)/3,draws:group.children.length,originalGlassVisible:originalGlass.visible,originalLobbyVisible:originalLobby.visible,upperBackingByteExact:true,sourceFootprintUnchanged:true,signTextOnly:true,sharedEnvironment:!!M.glass.envMap,interiorMeasured:false};}
 sync();
 return {group,upperMesh,audit,setMode,setEnabled(v){enabled=!!v;sync();return audit();},dispose(){enabled=false;sync();for(const m of group.children)m.geometry.dispose();for(const m of Object.values(M))m.dispose();group.removeFromParent();}};
}
export const NO61_SIGN_PIN=Object.freeze({path:'private-assets/no61-retail/bank-name.png',bytes:11176,sha256:'e891209ec54f3221529ea799de54e9a0339201f90b466155be72cd431ece171f'});
export async function loadNo61SignV1(base=location.href){
 const url=new URL(NO61_SIGN_PIN.path,base);
 if(url.origin!==new URL(base).origin)throw Error('Bank sign origin differs');
 const response=await fetch(url.href,{redirect:'error'});if(!response.ok)throw Error('Bank sign HTTP '+response.status);
 const data=await response.arrayBuffer();if(data.byteLength!==NO61_SIGN_PIN.bytes)throw Error('Bank sign byte count mismatch');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',data)),b=>b.toString(16).padStart(2,'0')).join('');if(sha!==NO61_SIGN_PIN.sha256)throw Error('Bank sign hash mismatch');
 const blob=URL.createObjectURL(new Blob([data],{type:'image/png'}));
 try{const t=await new T.TextureLoader().loadAsync(blob);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}finally{URL.revokeObjectURL(blob);}
}
