/** Native exact input attributes, lossy FAR-only candidate. No implicit scene mutation. */
import * as T from 'three';import {MeshoptSimplifier} from 'meshoptimizer';
import {geometryBytes,meshTriangles} from './hotel-lod-profile.mjs';
export const meshoptReady=MeshoptSimplifier.ready;
// Exact IEEE-754 attribute tuples. Do not quantize or merge near seams.
export function exactIndexGeometry(source){
 if(source.index)throw Error('expected original nonindexed native geometry');
 const names=Object.keys(source.attributes).sort(),attrs=names.map(k=>source.attributes[k]),n=attrs[0].count;
 if(attrs.some(a=>a.count!==n||a.isInterleavedBufferAttribute||a.array.constructor!==Float32Array))throw Error('unsupported native attributes');
 const bits=attrs.map(a=>new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length)),unique=[],map=new Map(),index=new Uint32Array(n);
 for(let i=0;i<n;i++){let key='';for(let j=0;j<attrs.length;j++){let s=attrs[j].itemSize;for(let k=0;k<s;k++)key+=bits[j][i*s+k].toString(36)+',';}let id=map.get(key);if(id===undefined){id=unique.length;map.set(key,id);unique.push(i);}index[i]=id;}
 const g=new T.BufferGeometry();for(let j=0;j<attrs.length;j++){let s=attrs[j].itemSize,out=new Float32Array(unique.length*s),view=new Uint32Array(out.buffer);for(let i=0;i<unique.length;i++)for(let k=0;k<s;k++)view[i*s+k]=bits[j][unique[i]*s+k];let a=new T.BufferAttribute(out,s,attrs[j].normalized);a.name=attrs[j].name;g.setAttribute(names[j],a);}
 g.setIndex(new T.BufferAttribute(unique.length<65536?new Uint16Array(index):index,1));g.computeBoundingBox();g.computeBoundingSphere();return g;
}
export function verifyIndexExpansion(source,g){const names=Object.keys(source.attributes).sort(),ix=g.index.array;for(let k of names){let a=source.attributes[k],b=g.attributes[k],u=new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length),v=new Uint32Array(b.array.buffer,b.array.byteOffset,b.array.length);for(let i=0;i<ix.length;i++)for(let j=0;j<a.itemSize;j++)if(u[i*a.itemSize+j]!==v[ix[i]*a.itemSize+j])return false;}return true;}
// All triangles remain source vertex locations. No lossy vertex update,
// no attribute dropping. FAR only; index count and topology error audited.
export function farCandidate(g,{ratio=.35,errorM=.055,flags=['ErrorAbsolute','Permissive','Prune'],attributeWeights=null}={}){
 const p=g.attributes.position.array,n=g.attributes.normal.array,uv=g.attributes.uv.array,uv1=g.attributes.uv1?.array;const v=g.attributes.position.count,stride=uv1?7:5,attr=new Float32Array(v*stride);
 for(let i=0;i<v;i++){attr.set(n.subarray(i*3,i*3+3),i*stride);attr.set(uv.subarray(i*2,i*2+2),i*stride+3);if(uv1)attr.set(uv1.subarray(i*2,i*2+2),i*stride+5);}
 const weights=attributeWeights??(uv1?[.35,.35,.35,.35,.35,.25,.25]:[.35,.35,.35,.35,.35]);const old=new Uint32Array(g.index.array),target=Math.max(3,Math.floor(old.length/3*ratio)*3);let [index,error]=MeshoptSimplifier.simplifyWithAttributes(old,p,3,attr,stride,weights,null,target,errorM,flags);
 return compactFar(g,index,{errorM:error,flags,requestedErrorM:errorM,ratio});
}
export function farCandidateSloppy(g,{ratio=.20,errorM=.04}={}){const p=g.attributes.position.array,s=MeshoptSimplifier.getScale(p,3),old=new Uint32Array(g.index.array),target=Math.max(3,Math.floor(old.length/3*ratio)*3);let [index,error]=MeshoptSimplifier.simplifySloppy(old,p,3,null,target,errorM/s);return compactFar(g,index,{errorM:error*s,flags:['Sloppy'],requestedErrorM:errorM,ratio});}
function compactFar(g,index,meta){
 // Fully compact selected source vertex tuples, preserving the exact attributes.
 const map=new Map(),unique=[],ix=new Uint32Array(index.length);for(let i=0;i<index.length;i++){let v=index[i],id=map.get(v);if(id===undefined){id=unique.length;map.set(v,id);unique.push(v);}ix[i]=id;}
 const far=new T.BufferGeometry();for(let k of Object.keys(g.attributes)){const a=g.attributes[k],s=a.itemSize,src=new Uint32Array(a.array.buffer,a.array.byteOffset,a.array.length),out=new Float32Array(unique.length*s),dst=new Uint32Array(out.buffer);for(let i=0;i<unique.length;i++)for(let j=0;j<s;j++)dst[i*s+j]=src[unique[i]*s+j];far.setAttribute(k,new T.BufferAttribute(out,s,a.normalized));}
 far.setIndex(new T.BufferAttribute(unique.length<65536?new Uint16Array(ix):ix,1));far.computeBoundingBox();far.computeBoundingSphere();return {geometry:far,triangles:index.length/3,sourceVertexCount:unique.length,...meta};
}
