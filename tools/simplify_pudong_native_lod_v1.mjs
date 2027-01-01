// Source-preserving index-only LOD sweep. Never modify source positions or attributes.
// Native world-metre error; conservative locked borders and attribute weights.
import * as T from 'three';import fs from 'node:fs/promises';import crypto from 'node:crypto';
import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {MeshoptDecoder} from 'three/addons/libs/meshopt_decoder.module.js';import {MeshoptSimplifier} from 'meshoptimizer';
import {bundFrame,fromWorld} from '../bund-frame.js';
const [asset,outDir,mode]=process.argv.slice(2);const v2=mode==='shanghai-v2';await fs.mkdir(outDir,{recursive:true});globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1,close(){}});globalThis.ProgressEvent=class ProgressEvent extends Event{constructor(t,p){super(t);Object.assign(this,p)}};
const bytes=await fs.readFile(asset),sha=crypto.createHash('sha256').update(bytes).digest('hex');if(sha!=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef')throw Error('wrong asset');
const g=(await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).parseAsync(bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),'')).scene;g.rotation.y=Math.PI;g.position.set(bundFrame.frame.anchorEN[0],1.97,bundFrame.frame.anchorEN[1]-320);g.updateMatrixWorld(true);await MeshoptSimplifier.ready;
const targets=new Map([['SWFC blue silver glass','swfc-glass'],['Shanghai Tower parametric curtain wall','shanghai-tower-shell'],['Pearl observed lattice','pearl-lattice'],['Jin Mao stainless steel','jin-mao-shell'],['SWFC recessed mullions','swfc-mullions']]);
const meshes=[];g.traverse(o=>{if(o.isMesh&&targets.has(o.material.name)&&(!v2||o.material.name==='Shanghai Tower parametric curtain wall'))meshes.push(o);});if(meshes.length!==(v2?1:5))throw Error('target count mismatch');
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');const v=new T.Vector3(),nn=new T.Vector3();const report={sourceSHA256:sha,meshoptimizer:'1.0.1 MIT',scope:'candidate index only, all vertex attributes reused, no measured/near source mutation',settings:{mode:v2?'shanghai-v2 high UV-weight (train-only correction)':'v1',errorM:v2?[.12,.16,.22]:[.08,.16,.28],targetRatio:.18,flags:['LockBorder','ErrorAbsolute'],attributeWeights:v2?[3,3,3,80,80,10,10]:[3,3,3,20,20,10,10]},meshes:[]};
for(const m of meshes){const geom=m.geometry,pa=geom.attributes.position,na=geom.attributes.normal,uv=geom.attributes.uv,uv1=geom.attributes.uv1,n=pa.count,idx=Uint32Array.from(geom.index.array),pos=new Float32Array(n*3),att=new Float32Array(n*7),lock=new Uint8Array(n),nmat=new T.Matrix3().getNormalMatrix(m.matrixWorld);
 const box=new T.Box3();for(let i=0;i<n;i++){v.fromBufferAttribute(pa,i).applyMatrix4(m.matrixWorld);box.expandByPoint(v);pos.set(v.toArray(),i*3);nn.fromBufferAttribute(na,i).applyMatrix3(nmat).normalize();att.set([...nn.toArray(),uv.getX(i),uv.getY(i),uv1.getX(i),uv1.getY(i)],i*7);}
 // Lock exact vertices at every world-axis extremum; all native topological
 // boundaries additionally locked by simplifier flag. No Prune/permissive.
 for(let i=0;i<n;i++){const p=pos.subarray(i*3,i*3+3);for(let k=0;k<3;k++)if(Math.abs(p[k]-box.min.getComponent(k))<.035||Math.abs(p[k]-box.max.getComponent(k))<.035)lock[i]=1;}
 const slug=targets.get(m.material.name),sourceIndexHash=hash(geom.index.array),sourceAttributes=Object.fromEntries(Object.entries(geom.attributes).map(([k,a])=>[k,{sha:hash(a.array),type:a.array.constructor.name,normalized:a.normalized,itemSize:a.itemSize,count:a.count}]));
 // World positions and UV/normal attributes are private proof data, exact
 // decoded source topology. Store typed little-endian arrays for CPU raster gate.
 await fs.writeFile(outDir+'/'+slug+'-world.float32',Buffer.from(pos.buffer));await fs.writeFile(outDir+'/'+slug+'-attributes.float32',Buffer.from(att.buffer));await fs.writeFile(outDir+'/'+slug+'-native.uint32',Buffer.from(idx.buffer));
 const r={slug,sourceMesh:m.name,sourceMaterial:m.material.name,sourceIndexHash,sourceAttributes,sourceTriangles:idx.length/3,vertexCount:n,lockedExtrema:lock.reduce((a,b)=>a+b,0),boundsWorld:[box.min.toArray(),box.max.toArray()],variants:[]};
 for(const e of report.settings.errorM){const count=Math.floor(idx.length*report.settings.targetRatio/3)*3;const [q,err]=MeshoptSimplifier.simplifyWithAttributes(idx,pos,3,att,7,report.settings.attributeWeights,lock,count,e,report.settings.flags);
  if(q.some(i=>i>=n)||q.length%3)throw Error('LOD invalid index buffer');const name=slug+'-e'+String(e).replace('.','')+'.uint32';await fs.writeFile(outDir+'/'+name,Buffer.from(q.buffer,q.byteOffset,q.byteLength));
  const v={errorLimitM:e,reportedCombinedErrorM:err,triangles:q.length/3,reduction:1-q.length/idx.length,filename:name,bytes:q.byteLength,sha256:hash(q)};r.variants.push(v);}
 report.meshes.push(r);console.log(slug,r.sourceTriangles,r.variants.map(x=>[x.errorLimitM,x.triangles,x.reportedCombinedErrorM]));
}
await fs.writeFile(outDir+'/lod-sweep.json',JSON.stringify(report,null,2)+'\n');
