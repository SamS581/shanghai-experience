/** Optional, source-registered far-bank flora appearance. No new trees, source-identical trunks.
 * 6 fixed, non-billboard depth-layer planes per original crown component, actual Poly Haven native foliage albedo/alpha.
 * Prior tree bounding volumes are inferred, not surveyed. No species assertion.
 */
import * as T from 'three';
import {toWorld} from './bund-frame.js';
const V=(x,y,z)=>new T.Vector3(x,y,z),sourceCounts=[92,644,30912],per=[1,7,336];
const sourceGroupName='Prior-bank planting appearance trial';
const tiles=[
 {axis:[1,0,0],right:[0,1,0],up:[0,0,1],offset:.5},
 {axis:[1,0,0],right:[0,1,0],up:[0,0,1],offset:-.5},
 {axis:[0,1,0],right:[-1,0,0],up:[0,0,1],offset:.5},
 {axis:[0,1,0],right:[-1,0,0],up:[0,0,1],offset:-.5},
 {axis:[0,0,1],right:[1,0,0],up:[0,1,0],offset:.5},
 {axis:[0,0,1],right:[1,0,0],up:[0,1,0],offset:-.5}
];
const cen=a=>a.min.map((x,k)=>(x+a.max[k])/2),extent=a=>a.min.map((x,k)=>(a.max[k]-x)/2);
const cpToWorld=p=>V(...toWorld(p[0],-p[1],p[2]+1.97));
const tri=o=>(o.geometry.index?.count??o.geometry.attributes.position.count)/3;
const identity=new T.Matrix4(),matrix=new T.Matrix4();
const corners=[[-1,-1],[1,-1],[1,1],[-1,1]];
const posOf=(root,half,v)=>root.map((x,k)=>x+half[k]*v[k]);
export function validateBankV91(group,components){
 if(group?.name!==sourceGroupName||group.children.length!==3||components?.length!==736)throw Error('Exact CP1424/V89 bank source required');
 group.updateMatrixWorld(true);
 if(!group.matrixWorld.equals(identity))throw Error('History bank transform changed');
 for(let i=0;i<3;i++){let o=group.children[i];if(!o.isInstancedMesh||o.count!==sourceCounts[i]||!o.matrixWorld.equals(identity)||o.instanceMatrix.array.length!==o.count*16||!o.instanceColor&&i!==0||o.instanceColor&&o.instanceColor.count!==o.count||!o.material||Array.isArray(o.material)||o.children.length)throw Error('Native bank batch contract changed '+i);}
 let maxCenter=0;
 for(let i=0;i<92;i++)for(let j=0;j<8;j++){
  const a=components[i*8+j];
  if(a.n!==(j===0?12:42)||a.min.length!==3||a.max.length!==3||a.min.some((x,k)=>!Number.isFinite(x)||!(a.max[k]>x)))throw Error('Malformed source CP1424 bounds');
  const src=group.children[j===0?0:1],index=j===0?i:i*7+j-1;
  src.getMatrixAt(index,matrix);
  const c=V(0,0,0).setFromMatrixPosition(matrix),expected=cpToWorld(cen(a));maxCenter=Math.max(maxCenter,c.distanceTo(expected));
  if(c.distanceTo(expected)>.0001)throw Error('Source instance center mismatch '+i+'/'+j);
 }
 return {maxCenterErrorM:maxCenter,originalTriangleCount:group.children.reduce((n,o)=>n+tri(o)*o.count,0),originalTrunkCount:92,originalTrunkTriangles:tri(group.children[0])*92,lobes:644,priorLeafClusters:30912};
}
/** Build one independent geometry per source tree; bounds stay within all prior component boxes. */
export function buildBankV91Tree(components,i){
 const P=[],UV=[],I=[];let maxOut=0;
 const a0=components[i*8],trunk=cpToWorld(cen(a0));
 for(let j=1;j<8;j++){
  const a=components[i*8+j],c=cen(a),h=extent(a);
  for(let k=0;k<6;k++){
   const t=tiles[k],start=P.length/3,cellX=k%4*512,cellY=Math.floor(k/4)*512;
   for(const [x,y] of corners){
    const n0=t.axis.map((a,n)=>a*t.offset+t.right[n]*x+t.up[n]*y);
    // Quarter-turn source morphologies in the normalized box, not new tree positions or altered dimensions.
    const turn=(Math.imul(i+1,73)+Math.imul(j,19))&3;const normalized=turn===0?n0:turn===1?[-n0[1],n0[0],n0[2]]:turn===2?[-n0[0],-n0[1],n0[2]]:[n0[1],-n0[0],n0[2]];const q=posOf(c,h,normalized);
    for(let n=0;n<3;n++)maxOut=Math.max(maxOut,a.min[n]-q[n],q[n]-a.max[n]);
    const v=cpToWorld(q);P.push(...v.toArray());
    UV.push((cellX+16+(x+1)*240)/2048,1-(cellY+16+(1-y)*240)/1024);
   }
   I.push(start,start+1,start+2,start,start+2,start+3);
  }
 }
 if(maxOut>1e-8)throw Error('Source component envelope exceeded');
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(UV,2));g.setIndex(I);g.computeVertexNormals();g.computeBoundingBox();g.computeBoundingSphere();
 return {geometry:g,trunk,treeIndex:i,maxOut};
}
function sourceSlice(o,start,count){
 const g=new T.InstancedMesh(o.geometry,o.material,count);
 g.instanceMatrix=new T.InstancedBufferAttribute(o.instanceMatrix.array.subarray(start*16,(start+count)*16),16);
 if(o.instanceColor)g.instanceColor=new T.InstancedBufferAttribute(o.instanceColor.array.subarray(start*3,(start+count)*3),3);
 g.computeBoundingSphere();g.computeBoundingBox();g.castShadow=o.castShadow;g.receiveShadow=o.receiveShadow;g.raycast=()=>{};return g;
}
function mergeIndexed(list){
 const p=[],uv=[],ix=[],norm=[];let v=0;
 for(const g of list){p.push(...g.attributes.position.array);uv.push(...g.attributes.uv.array);norm.push(...g.attributes.normal.array);ix.push(...Array.from(g.index.array,i=>i+v));v+=g.attributes.position.count;}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(norm,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function attachBankFoliageV91({scene,group,components,atlas,bankChunks=null,nearEnter=90,nearLeave=110}){
 if(!atlas?.isTexture||nearEnter>=nearLeave||nearEnter<40)throw Error('Pinned foliage texture and LOD hysteresis required');
 const chunkActive=!!bankChunks?.audit().enabled;
 if(chunkActive)bankChunks.setEnabled(false);
 let source;
 try{source=validateBankV91(group,components);}finally{if(chunkActive)bankChunks.setEnabled(true);}
 const originals=group.children.slice(0,3),[trunks,crowns,leaves]=originals;
 // Original renderer's same mode-driven bank uplight closure retained exactly. RGB native albedo, approximate foliage microfacet roughness; no new light.
 const mat=new T.MeshStandardMaterial({name:'V91 source-native leaf albedo/alpha',color:0xffffff,map:atlas,alphaTest:.28,side:T.DoubleSide,roughness:.86,metalness:0});
 mat.onBeforeCompile=leaves.material.onBeforeCompile;mat.customProgramCacheKey=()=> 'bank-foliage-v91-native-atlas';
 const trial=new T.Group();trial.name='V91 fixed source foliage depth slabs';trial.visible=false;scene.add(trial);
 const trees=Array.from({length:92},(_,i)=>buildBankV91Tree(components,i));
 const chunks=[];
 for(let i=0;i<92;i+=12){
  const indices=Array.from({length:Math.min(12,92-i)},(_,k)=>i+k);
  const mesh=new T.Mesh(mergeIndexed(indices.map(j=>trees[j].geometry)),mat);mesh.name='V91 source crowns '+i;mesh.raycast=()=>{};mesh.castShadow=false;mesh.receiveShadow=leaves.receiveShadow;trial.add(mesh);chunks.push({mesh,indices,signature:'all'});
 }
 // Near fallback uses exact source buffer subranges (source geometry and materials, no pose or color modification). Off this never renders.
 const native=trees.map(({treeIndex:i})=>{let a=sourceSlice(crowns,i*7,7),b=sourceSlice(leaves,i*336,336);a.visible=b.visible=false;trial.add(a,b);return[a,b];});
 let enabled=false,wasChunked=chunkActive,vis=[],near=new Set();
 function applyNear(next){
  near=next;
  for(let i=0;i<native.length;i++)for(const mesh of native[i])mesh.visible=near.has(i);
  for(const ch of chunks){let idx=ch.indices.filter(j=>!near.has(j));const key=idx.length===ch.indices.length?'all':idx.join(',');
   if(key!==ch.signature){ch.mesh.geometry.dispose();ch.mesh.geometry=idx.length?mergeIndexed(idx.map(j=>trees[j].geometry)):new T.BufferGeometry();ch.signature=key;}ch.mesh.visible=idx.length>0;
  }
 }
 function update(position){if(!enabled||!position)return;const next=new Set();for(const t of trees){const d=position.distanceTo(t.trunk);if(d<(near.has(t.treeIndex)?nearLeave:nearEnter))next.add(t.treeIndex);}
 if(next.size!==near.size||[...next].some(i=>!near.has(i)))applyNear(next);}
 function setEnabled(on,position=null){
  on=!!on;if(on===enabled)return audit();
  if(on){
   wasChunked=!!bankChunks?.audit().enabled;if(wasChunked)bankChunks.setEnabled(false);
   try{validateBankV91(group,components);vis=originals.map(x=>x.visible);if(!vis.every(Boolean))throw Error('Unexpected original bank visibility ownership');}catch(e){if(wasChunked)bankChunks.setEnabled(true);throw e;}
   crowns.visible=leaves.visible=false;trial.visible=true;enabled=true;update(position);
  }else{
   trial.visible=false;enabled=false;originals.forEach((x,i)=>x.visible=vis[i]);applyNear(new Set());if(wasChunked)bankChunks.setEnabled(true);
  }
  return audit();
 }
 function audit(){return {...source,enabled,visibleFarTrees:enabled?92-near.size:0,visibleNearTrees:enabled?near.size:0,farCrownTriangles:enabled?(92-near.size)*84:0,nearCrownTriangles:enabled?near.size*(7*tri(crowns)+336*tri(leaves)):0,originalTrunkPreserved:trunks===originals[0],fixedDepthLayers:6,chunkCount:chunks.length,nearEnter,nearLeave,sourceExtentMaxErrorM:Math.max(...trees.map(t=>t.maxOut)),limits:'Existing inferred tree roots and 644 CP1424 component boxes retained; genuine source morphology proxy not actual Shanghai species; static depth slabs only on distant extents. Exact native 3D original retained closer.'};}
 return {group:trial,setEnabled,update,audit,dispose(){setEnabled(false);scene.remove(trial);for(const ch of chunks)ch.mesh.geometry.dispose();for(const t of trees)t.geometry.dispose();for(const a of native)for(const m of a)m.dispose();mat.dispose();}};
}

export const BANK_FOLIAGE_V91_PIN={source:{url:'./private-assets/bank-tree-components.json',sha:'68c763608a1e2290da7930a30f4fe73796266b1e6a77e3351642c920fb34e55b'},atlas:{url:'./bank-foliage-v91-assets/bank-foliage-v91-atlas.png',sha:'6be071e327251ec87e0385fd8ff3a87b6f9c2f7665fb838b97d5d2f3b986969f',bytes:1898384}};
/** No unverified URL fallback. Explicit review only. */
export async function loadBankFoliageV91({base=location.href}={}){
 async function pinned(spec){
  const u=new URL(spec.url,base),r=await fetch(u,{redirect:'error'});if(!r.ok||r.redirected)throw Error('V91 source fetch failed');
  const buf=await r.arrayBuffer(),sum=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',buf)),x=>x.toString(16).padStart(2,'0')).join('');
  if(sum!==spec.sha||spec.bytes&&buf.byteLength!==spec.bytes)throw Error('V91 SHA mismatch');return buf;
 }
 const [raw,bytes]=await Promise.all([pinned(BANK_FOLIAGE_V91_PIN.source),pinned(BANK_FOLIAGE_V91_PIN.atlas)]),url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));
 try{
  const im=new Image();im.src=url;await im.decode();if(im.naturalWidth!==2048||im.naturalHeight!==1024)throw Error('V91 source texture size mismatch');
  const atlas=new T.Texture(im);atlas.colorSpace=T.SRGBColorSpace;atlas.anisotropy=4;atlas.needsUpdate=true;return {components:JSON.parse(new TextDecoder().decode(raw)),atlas};
 }finally{URL.revokeObjectURL(url);}
}
