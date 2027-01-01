/** Bounded replace-not-add GLB adapter for exact V42 HN1 source meshes.
 * Original material/object identity (including dynamic mode callbacks) retained.
 * Diagnostic: no automatic LOD switching until actual integrated visual proof.
 */
const expectedPin='24ead323cb5b20670295e78dcddbd804a00189bd';
const bytes=a=>new Uint8Array(a.buffer,a.byteOffset,a.byteLength);
export async function geomDigestBrowser(g){let arrays=[],size=0;const te=new TextEncoder();for(let k of Object.keys(g.attributes).sort()){let a=g.attributes[k];if(a.isInterleavedBufferAttribute)throw Error('hotel LOD expected explicit native attributes');let text=te.encode(k+':'+a.itemSize+':'+a.array.constructor.name),raw=bytes(a.array);arrays.push(text,raw);size+=text.length+raw.length;}if(g.index){let text=te.encode('index:'+g.index.array.constructor.name),raw=bytes(g.index.array);arrays.push(text,raw);size+=text.length+raw.length;}
 let all=new Uint8Array(size),off=0;for(let a of arrays){all.set(a,off);off+=a.length;}const hash=new Uint8Array(await crypto.subtle.digest('SHA-256',all));return [...hash].map(x=>x.toString(16).padStart(2,'0')).join('');}
export async function replaceHotelGeometryFromGLB(group,gltf,{mode,sourcePin=expectedPin,disposeOriginal=false}={}){
 if(!['near','far'].includes(mode)||sourcePin!==expectedPin)throw Error('hotel LOD source/mode invalid');const own=gltf.parser?.json?.extras;if(!own||own.sourcePin!==sourcePin||own.mode!==mode)throw Error('hotel LOD GLB source/mode mismatch');let selected=new Map();gltf.scene.traverse(o=>{if(!o.isMesh)return;let id=o.userData.sourceMeshIndex;if(!Number.isInteger(id)||selected.has(id))throw Error('hotel LOD duplicate/missing source mesh id');selected.set(id,o);});
 const targets=group.children.map((o,i)=>[i,o]).filter(([_,o])=>o.isMesh&&o.material.userData.hn1Material);if(targets.length!==67||selected.size!==targets.length)throw Error('hotel LOD target count mismatch');
 const changes=[];for(let [id,o] of targets){const decoded=selected.get(id);if(!decoded||!o.geometry||!decoded.geometry||o.geometry===decoded.geometry)throw Error('hotel LOD missing source mesh');const pin=decoded.userData.sourceGeometrySHA256,tag=decoded.userData.sourceMaterialTag;if(tag!==(o.material.userData.heritageMaterial??o.material.type)||!pin)throw Error('hotel LOD material tag mismatch '+id);const originalPin=o.userData.hotelLOD?.sourceGeometrySHA256??pin,expectedCurrent=o.userData.hotelLOD?.currentGeometrySHA256??pin;if(originalPin!==pin||await geomDigestBrowser(o.geometry)!==expectedCurrent)throw Error('hotel LOD native source geometry digest mismatch '+id);const hash=await geomDigestBrowser(decoded.geometry);if(hash!==decoded.userData.nativeGeometrySHA256)throw Error('hotel LOD decoded geometry digest mismatch '+id);changes.push({id,o,old:o.geometry,next:decoded.geometry,hash,pin,oldState:o.userData.hotelLOD,material:o.material});}
 // Only after every validation passed. Same mesh and material UUIDs, names,
 // transforms, cast/receiveShadow flags; no add/remove/hiding scene objects.
 for(let c of changes){c.o.geometry=c.next;c.o.userData.hotelLOD={sourceGeometrySHA256:c.pin,currentGeometrySHA256:c.hash,mode};}
 if(disposeOriginal)for(let c of changes)c.old.dispose();
 const triangles=g=>(g.index?.count??g.attributes.position.count)/3;
 const audit={mode,sourcePin,meshes:changes.length,drawIdentityUnchanged:changes.every(c=>c.o.material===c.material),originalTriangles:changes.reduce((n,c)=>n+triangles(c.old),0),selectedTriangles:changes.reduce((n,c)=>n+triangles(c.next),0),sourceHashesVerified:true,decodedHashesVerified:true,disposedOriginal:disposeOriginal,restore:disposeOriginal?null:()=>{for(let c of changes){if(c.o.geometry!==c.next)throw Error('hotel LOD geometry modified after replace');c.o.geometry=c.old;if(c.oldState)c.o.userData.hotelLOD=c.oldState;else delete c.o.userData.hotelLOD;}}};
 return audit;
}
