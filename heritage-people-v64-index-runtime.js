import * as T from 'three';
import sourcePins from './heritage-v19-source-pins.json' with {type:'json'};
// Immutable descriptor: hash typed source attributes/index bytes, item size,
// count and normalized flags. Exact original GLB is independently pinned by
// V19 owner; never trust a candidate generated from a different source.
export function geometryLayoutDescriptor(g){
 const out=[];for(const k of Object.keys(g.attributes).sort()){
  const a=g.attributes[k];if(a.isInterleavedBufferAttribute||!a.array)throw Error('Unsupported source attribute layout '+k);
  out.push({name:k,type:a.array.constructor.name,itemSize:a.itemSize,count:a.count,normalized:a.normalized,bytes:new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength)});
 }
 const i=g.index;if(!i||!i.array)throw Error('Missing native index');
 out.push({name:'index',type:i.array.constructor.name,itemSize:i.itemSize,count:i.count,normalized:i.normalized,bytes:new Uint8Array(i.array.buffer,i.array.byteOffset,i.array.byteLength)});
 return out;
}
export async function geometrySourceDigest(g){
 const descriptors=geometryLayoutDescriptor(g),enc=new TextEncoder(),prefix=enc.encode(JSON.stringify(descriptors.map(({bytes,...a})=>({...a,bytes:bytes.byteLength}))));
 const all=new Uint8Array(prefix.byteLength+descriptors.reduce((n,a)=>n+a.bytes.byteLength,0));all.set(prefix);let o=prefix.byteLength;for(const a of descriptors){all.set(a.bytes,o);o+=a.bytes.byteLength;}return sha256(all);
}
export async function sha256(bytes){if(!globalThis.crypto?.subtle)throw Error('Secure context required for exact V64 artifact integrity');const raw=await crypto.subtle.digest('SHA-256',bytes);return [...new Uint8Array(raw)].map(x=>x.toString(16).padStart(2,'0')).join('');}
function decode(s){const txt=atob(s),a=new Uint8Array(txt.length);for(let i=0;i<txt.length;i++)a[i]=txt.charCodeAt(i);return a;}
export function attachIndexLOD(sourceGeometry,lodIndex){
 const g=new T.BufferGeometry();for(const [k,a] of Object.entries(sourceGeometry.attributes))g.setAttribute(k,a);
 g.setIndex(new T.BufferAttribute(lodIndex,1));g.groups=sourceGeometry.groups.map(x=>({...x}));if(g.groups.length===1)g.groups[0].count=lodIndex.length;
 g.boundingBox=sourceGeometry.boundingBox?.clone()??null;g.boundingSphere=sourceGeometry.boundingSphere?.clone()??null;
 return g;
}
export function disposeIndexLOD(g){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);g.dispose();}
export function selectFarLOD(wasLOD,actorPosition,actorHeight,distance,camera,{enterPx=40,returnPx=48}={}){
 const h=camera?.viewportHeight??(globalThis.innerHeight?globalThis.innerHeight*(globalThis.devicePixelRatio||1):null),fov=camera?.verticalFOV,bearing=camera?.bearing,elevation=camera?.elevation;
 if(!Number.isFinite(h)||!Number.isFinite(fov)||fov<=0||fov>=160||!Number.isFinite(distance)||distance<35||!camera?.position||!Number.isFinite(bearing)||!Number.isFinite(elevation))return false;
 const az=bearing*Math.PI/180,el=elevation*Math.PI/180,dx=actorPosition.x-camera.position.x,dy=actorPosition.y+actorHeight*.5-camera.position.y,dz=actorPosition.z-camera.position.z,depth=-dx*Math.sin(az)*Math.cos(el)+dy*Math.sin(el)+dz*Math.cos(az)*Math.cos(el);
 const focal=h/(2*Math.tan(fov*Math.PI/360));
 // Bound projected height using forward view depth (more conservative than
 // radial distance off-axis) and subtract body height + horizontal mirror
 // vertical-depth margin. Exact reflection visual gate still required.
 const px=focal*actorHeight/Math.max(.01,Math.min(distance,depth)-2*actorHeight-2);
 return px<=(wasLOD?returnPx:enterPx);
}
export async function loadV64IndexPack(pin,{signal}={}){
 const url=new URL(pin.path,globalThis.location.href);if(url.origin!==globalThis.location.origin)throw Error('V64 native pack same-origin required');
 const res=await fetch(url,{redirect:'error',signal});if(!res.ok)throw Error('Missing V64 native index pack '+res.status);const bytes=await res.arrayBuffer();if(bytes.byteLength!==pin.bytes||await sha256(bytes)!==pin.sha256)throw Error('V64 pack hash or size mismatch');
 const json=JSON.parse(new TextDecoder().decode(bytes));if(json.schema!=='v64-native-source-index-lod-v1'||!Array.isArray(json.models)||json.models.length!==Object.keys(sourcePins.webp).length)throw Error('Invalid source LOD pack schema');return json;
}
export async function prepareV64IndexResources(pack,sourceAsset){
 if(!pack||pack.schema!=='v64-native-source-index-lod-v1'||!Array.isArray(pack.models)||pack.models.length!==Object.keys(sourcePins.webp).length)throw Error('Missing complete V64 source pack');
 const resources=new Map(),reports=[],names=new Set();
 try{for(const r of pack.models){
  if(names.has(r.name)||!sourcePins.webp[r.name]||r.sourceSHA256!==sourcePins.webp[r.name].sha256)throw Error('V64 source hash or duplicate model');names.add(r.name);
  const a=sourceAsset(r.name);if(!a?.scene)throw Error('V64 requires verified source owner');
  const meshes=new Map();a.scene.traverse(m=>{if(m.isSkinnedMesh){if(meshes.has(m.name))throw Error('Ambiguous native mesh name '+m.name);meshes.set(m.name,m);}});
  let original=0,reduced=0;for(const m of meshes.values()){original+=m.geometry.index.count/3;reduced+=m.geometry.index.count/3;}
  for(const item of r.meshes){
   const m=meshes.get(item.mesh);if(!m||resources.has(m.geometry)||m.name==='Hair'||m.material.transparent||m.material.alphaTest>0||/opacity/i.test(m.material.name))throw Error('V64 refuses alpha or duplicate source primitive');
   if(await geometrySourceDigest(m.geometry)!==item.sourceGeometrySHA256||m.geometry.index.count!==item.originalIndexCount)throw Error('V64 borrowed native attributes/index hash mismatch');
   const bytes=decode(item.indexBase64);if(bytes.byteLength!==item.indexBytes||await sha256(bytes)!==item.indexSHA256)throw Error('V64 LOD index hash mismatch');
   const C=item.indexType==='Uint16Array'?Uint16Array:item.indexType==='Uint32Array'?Uint32Array:null;if(!C||C!==m.geometry.index.array.constructor||bytes.byteLength%C.BYTES_PER_ELEMENT)throw Error('V64 index representation mismatch');
   const index=new C(bytes.buffer);if(index.length%3||index.length>=m.geometry.index.count||index.some(x=>x>=m.geometry.attributes.position.count))throw Error('V64 index domain invalid');
   const g=attachIndexLOD(m.geometry,index);resources.set(m.geometry,{g,sourceTriangles:m.geometry.index.count/3,lodTriangles:index.length/3,mesh:m.name,model:r.name});reduced+=(index.length-m.geometry.index.count)/3;
  }reports.push({name:r.name,originalTriangles:original,lodTriangles:reduced});
 }
 return {resources,reports,dispose(){for(const q of resources.values())disposeIndexLOD(q.g);resources.clear();}};
 }catch(e){for(const q of resources.values())disposeIndexLOD(q.g);throw e;}
}
