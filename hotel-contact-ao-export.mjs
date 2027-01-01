/** Export exact decoded near source geometry without any UV/color rewrites.
 * Build local opaque occluder set from HN1 near geometry and adjacent native core.
 */
import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {makeNativeHotelV42} from './hotel-lod-profile.mjs';const nativeGeomDigest=g=>{const h=crypto.createHash('sha256');for(let k of Object.keys(g.attributes).sort()){let a=g.attributes[k];h.update(k+':'+a.itemSize+':'+a.array.constructor.name);h.update(new Uint8Array(a.array.buffer,a.array.byteOffset,a.array.byteLength));}if(g.index){let a=g.index.array;h.update('index:'+a.constructor.name);h.update(new Uint8Array(a.buffer,a.byteOffset,a.byteLength));}return h.digest('hex');};
await MeshoptDecoder.ready;const dest='../ao-native',pin='24ead323cb5b20670295e78dcddbd804a00189bd',ids=[26,54,83],file='../V42-hotel-near-geometry-meshopt.glb',b=fs.readFileSync(file),sha=x=>crypto.createHash('sha256').update(x).digest('hex');
if(sha(b)!=='d6fa66a7629a23284b16058af90e27f0bdc61a481b206529dcdb6190d41fa11f')throw Error('wrong near source asset');
const {group}=makeNativeHotelV42({materialPlaceholders:true}),gltf=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(b.buffer.slice(b.byteOffset,b.byteOffset+b.byteLength),'');
const src=new Map();gltf.scene.traverse(o=>{if(o.isMesh){let id=o.userData.sourceMeshIndex;if(nativeGeomDigest(o.geometry)!==o.userData.nativeGeometrySHA256||nativeGeomDigest(group.children[id].geometry)!==o.userData.sourceGeometrySHA256)throw Error('native source hash mismatch '+id);src.set(id,o);}});
fs.mkdirSync(dest,{recursive:true});
const targetBounds=ids.map(id=>{let o=src.get(id);o.geometry.computeBoundingBox();return o.geometry.boundingBox.clone().expandByScalar(.40);});const rows=[];
for(let [id,o] of group.children.entries()){
 if(!o.isMesh||o.material.transparent||o.material.alphaTest>0)continue;const g=src.get(id)?.geometry??o.geometry;
 g.computeBoundingBox();if(!targetBounds.some(b=>b.intersectsBox(g.boundingBox)))continue;
 if(!o.matrixWorld.equals(new T.Matrix4()))throw Error('nonidentity native transform requires explicit conversion');
 const p=g.attributes.position.array,n=g.attributes.normal.array,ix=g.index?new Uint32Array(g.index.array):Uint32Array.from({length:p.length/3},(_,i)=>i);
 // Clip triangle occluders by target bound to avoid huge unrelated heritage meshes.
 const f=[];let min=new T.Vector3(),max=new T.Vector3(),q=new T.Vector3(),tb=new T.Box3(min,max);
 for(let i=0;i<ix.length;i+=3){min.set(Infinity,Infinity,Infinity);max.set(-Infinity,-Infinity,-Infinity);for(let j=0;j<3;j++){q.fromArray(p,ix[i+j]*3);min.min(q);max.max(q);}if(targetBounds.some(b=>b.intersectsBox(tb))){f.push(ix[i],ix[i+1],ix[i+2]);}}
 if(!f.length)continue;
 function write(name,a){let b=Buffer.from(a.buffer,a.byteOffset,a.byteLength);fs.writeFileSync(dest+'/'+name,b);return {name,sha256:sha(b),bytes:b.length};}
 const row={id,target:ids.includes(id),vertices:p.length/3,triangles:f.length/3,geometrySHA256:nativeGeomDigest(g),position:write(id+'-p.bin',p),indices:write(id+'-i.bin',new Uint32Array(f)),opaque:true};
 if(row.target){row.normal=write(id+'-n.bin',n);row.targetIndices=write(id+'-target-i.bin',ix);row.sourceOriginalSHA256=src.get(id).userData.sourceGeometrySHA256;row.sourceNativeSHA256=src.get(id).userData.nativeGeometrySHA256;row.targetVertexCount=p.length/3;}
 rows.push(row);
}
if(rows.filter(r=>r.target).length!==3)throw Error('missing target geometry');
let manifest={sourcePin:pin,sourceNearGLBSHA256:sha(b),targetIDs:ids,rows,occluderTriangles:rows.reduce((n,r)=>n+r.triangles,0)};fs.writeFileSync(dest+'/native-input.json',JSON.stringify(manifest,null,2));console.log('AO targets',rows.filter(r=>r.target).map(r=>[r.id,r.vertices,r.triangles]),'occluder triangles',manifest.occluderTriangles);
