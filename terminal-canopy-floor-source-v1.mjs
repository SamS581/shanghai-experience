/** Export exact native west F05 geometry in local coordinates for CPU visibility bake.
 * No document image data is required; source geometry/matrix identity retained.
 */
import fs from 'node:fs';
import {createHash} from 'node:crypto';
import * as T from 'three';
import {buildTerminalF05} from './.slice-components-f05/ferry-side-berth-f05.js';
import {geomDigestBrowser} from './hotel-lod-replace.js';
if(!process.argv[2]) throw Error('usage: node terminal-canopy-floor-source-v1.mjs OUTPUT_PREFIX');
globalThis.ImageData=class {constructor(data,width,height){this.data=data;this.width=width;this.height=height;}};
const proxy=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createImageData')return (w,h)=>new ImageData(new Uint8ClampedArray(w*h*4),w,h);if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});if(k==='measureText')return text=>({width:String(text).length*12});return ()=>{};}});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>proxy})};
const scene=new T.Scene(),term=buildTerminalF05(scene,{deckY:-.13,tide:0,includeEastBridge:false,includeShore:false});scene.updateMatrixWorld(true);
const west=term.previous.west,mat=new T.Matrix4().copy(west.matrixWorld).invert(),records=[],xyz=[],receivers=[];
const floorSet=new Set([
 ...west.children.filter(o=>o.isMesh&&o.material===term.materials.stone),
 ...term.west.floors.filter(o=>o.name.startsWith('west F05 fixed segment '))
]);
if(floorSet.size!==7)throw Error('F05 native exact receiver count mismatch: '+floorSet.size);
const meshes=[];for(const group of [west,term.west.group])group.traverse(o=>{if(o.isMesh&&o.visible) meshes.push(o);});
for(const o of meshes){
 const g=o.geometry,idx=g.index,p=g.attributes.position,M=new T.Matrix4().multiplyMatrices(mat,o.matrixWorld);
 const pos=new T.Vector3(),v=[],s=xyz.length/9;
 for(let i=0;i<(idx?.count??p.count);i+=3){
  for(let j=0;j<3;j++){const k=idx?idx.getX(i+j):i+j;pos.fromBufferAttribute(p,k).applyMatrix4(M);v.push(pos.x,pos.y,pos.z);}
 }
 const n=v.length/9;
 for(const x of v)xyz.push(x);const row={name:o.name,material:o.material.name||'',geometrySHA256:await geomDigestBrowser(g),localMatrix:M.elements,firstTriangle:s,triangles:n,receiver:floorSet.has(o)};
 records.push(row);if(row.receiver)receivers.push(row);
}
const points=west.children.filter(o=>o.isPointLight&&Math.abs(o.position.y-3.11)<.00015&&[1.7,5.7].some(z=>Math.abs(o.position.z-z)<.00015));
if(points.length!==10)throw Error('Fixture count mismatch');
const bin=Buffer.from(new Float32Array(xyz).buffer),prefix=process.argv[2];
fs.writeFileSync(prefix+'.f32',bin);
const result={source:'7d947be316fffeb4e9d88257c05543cd63be4319',scope:'west F05 previous architecture + contemporary west group, nominal deckY=-0.13/tide=0, no city/remote geometry',meshCount:records.length,triangleCount:xyz.length/9,triangleSoupSHA256:createHash('sha256').update(bin).digest('hex'),records,points:points.map(o=>({position:o.position.toArray(),intensity:o.intensity,distance:o.distance,decay:o.decay,colorLinear:o.color.toArray()})),receiverCount:receivers.length,receiverTriangleCount:receivers.reduce((v,o)=>v+o.triangles,0)};
fs.writeFileSync(prefix+'.json',JSON.stringify(result,null,2));console.log('Native mesh export',result.meshCount,result.triangleCount,'receivers',result.receiverCount,result.receiverTriangleCount,result.triangleSoupSHA256);
