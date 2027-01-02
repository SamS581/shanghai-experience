import * as T from 'three';
import assert from 'node:assert/strict';
import {writeFileSync} from 'node:fs';
import {createHash} from 'node:crypto';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {applyPalaceCornerPC1Core} from '../palace-corner-pc1.js';
import {palaceSurveyHeightV76 as H} from '../palace-survey-v76.js';
import {preparePalaceLowerV94} from '../palace-lower-v94.js';
const grade=0,sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);
const ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),scene=new T.Scene(),factory=createPeaceHotelV42({scene,useLocalProbe:false,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceControl:ctrl,palaceSurveyV76:true});
const native=createHeritage(scene,{detail:true,block3:true,frontage10:true,nanjingHotelStudy:factory.factory,customsStudy:customs13,groundElevation:()=>grade,palaceSurveyV76:true});applyPalaceCornerPC1Core(native,{worldEN,grade,h:H(28.65).y+.05});
native.userData.setNanjingHotelMode?.('dusk');scene.updateMatrixWorld(true);
const original=native.children.filter(x=>x.isMesh),geo=original.map(x=>x.geometry),mats=original.map(x=>x.material),children=[...native.children];
const p=preparePalaceLowerV94({heritageGroup:native,parent:scene,enabled:false}),{plan}=p,t=native.userData.nanjingHotelAudit.targetFaces.find(x=>x.kind==='palace'),ray=new T.Raycaster(),V=(x,y,z)=>new T.Vector3(x,y,z),W=(x,y,z)=>plan.A.clone().addScaledVector(plan.u,x).add(V(0,H(y).y,0)).addScaledVector(plan.n,z);
const originalShadow=plan.shadow.geometry,sha=a=>createHash('sha256').update(Buffer.from(a.array.buffer,a.array.byteOffset,a.array.byteLength)).digest('hex');
const originalShadowHashes=Object.fromEntries(Object.entries(originalShadow.attributes).map(([k,a])=>[k,sha(a)]));
function scopeAll(meshes){return meshes.map(o=>{const g=o.geometry,pp=g.attributes.position,ix=g.index;let arr;if(!ix)arr=pp.array;else{arr=new Float32Array(ix.count*3);for(let i=0;i<ix.count;i++){let j=ix.getX(i);arr[i*3]=pp.getX(j);arr[i*3+1]=pp.getY(j);arr[i*3+2]=pp.getZ(j);}}
const a=new Float64Array(arr.length);for(let i=0;i<arr.length;i+=3){let x=arr[i]-plan.A.x,y=arr[i+1]-plan.A.y,z=arr[i+2]-plan.A.z;a[i]=x*plan.u.x+z*plan.u.z;a[i+1]=y;a[i+2]=x*plan.n.x+z*plan.n.z;}return {o,arr,a};});}
function scope(list,o){const out=[];for(let {o:m,arr,a} of list){let v=[];for(let i=0;i<a.length;i+=9){let lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity];for(let j=0;j<3;j++)for(let k=0;k<3;k++){let n=a[i+j*3+k];lo[k]=Math.min(lo[k],n);hi[k]=Math.max(hi[k],n);}if(hi[0]<o.x-o.w/2-2||lo[0]>o.x+o.w/2+2||hi[1]<0||lo[1]>6.15||hi[2]<-3||lo[2]>6.1)continue;for(let j=0;j<9;j++)v.push(arr[i+j]);}
 if(v.length){let g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(v,3));let x=new T.Mesh(g,m.material);x.userData.original=m;out.push(x);}}return out;}
function records(list,o){const localMeshes=scope(list,o),cy=o.shape==='arch'?o.hi-o.w/2:o.hi,lowH=cy-o.lo,rows=[];
 for(let tx of [-1.6,0,1.6])for(let qx of [-.32,-.17,0,.17,.32])for(let qy of [.12,.24,.36,.48,.64,.78,.9]){
  const X=o.x+o.w*qx,Y=o.lo+lowH*qy,Tar=W(X,Y,-.80),O=W(X+tx,Y,6);ray.set(O,Tar.clone().sub(O).normalize());ray.far=9;const hits=ray.intersectObjects(localMeshes,false).map(h=>({...h,object:h.object.userData.original}));
  const glass=hits.find(z=>z.object.material?.userData?.palaceGlassV37),first=hits[0],opa=hits.find(z=>!z.object.material?.transparent);
  rows.push({tx,qx,qy,first:first?.object??null,firstDistance:first?.distance??null,glass:glass?.object??null,glassDistance:glass?.distance??null,opaque:opa?.object??null,opaqueDistance:opa?.distance??null,opaqueZ:opa?plan.local(opa.point)[2]:null});
 }
 for(const x of localMeshes)x.geometry.dispose();return rows;}
const offs=scopeAll(original),before=t.groundOpenings.map(o=>records(offs,o));console.log('Native 1470 source rays complete');
p.setEnabled(true);const audit=p.audit();assert(audit.shadowCorrectionActive&&audit.active);assert.equal(audit.clippedSourceTriangles,3);
const edited=plan.shadow.geometry,inserted=p.group.children,ons=scopeAll([...original,...inserted]),after=t.groundOpenings.map(o=>records(ons,o));
console.log('Native 1470 candidate rays complete');let corrected=0,blockedBefore=0,rectFirst=0,centralFirst=0,westGlass=0,newInteriorHits=0,sourceInteriorPreserved=0,glassPins=0,errors=[];
for(let i=0;i<before.length;i++)for(let k=0;k<before[i].length;k++){
 const a=before[i][k],b=after[i][k],o=t.groundOpenings[i];
 if(a.glass){assert.equal(b.glass,a.glass);assert(Math.abs(a.glassDistance-b.glassDistance)<1e-7);glassPins++;}
 if(o.retail){assert.equal(b.first,a.first);assert(Math.abs(a.firstDistance-b.firstDistance)<1e-7);rectFirst++;if(a.opaque===plan.selected.bdb9a8){assert.equal(a.opaque,b.opaque);sourceInteriorPreserved++;}}
 else if(!o.westArch){assert.equal(b.first,a.first);assert.equal(b.opaque,a.opaque);assert.equal(b.opaqueDistance,a.opaqueDistance);centralFirst++;}
 else{
  if(a.first===plan.shadow){blockedBefore++;if(b.first===a.glass){corrected++;}else errors.push({i,k,b:b.first?.material?.userData,a:a.first?.material?.userData});}
  else {assert.equal(b.first,a.first);assert(Math.abs(a.firstDistance-b.firstDistance)<1e-7);westGlass++;}
  if(inserted.includes(b.opaque))newInteriorHits++;
 }
}
assert.equal(blockedBefore,21);assert.equal(corrected,21,'Not all genuine source obstruction rays were corrected');assert.ok(newInteriorHits>80);assert.equal(rectFirst,630);assert.equal(centralFirst,315);
assert.deepEqual(native.children,children);
// Each untouched source triangle is copied in order and byte-exact. When a target replacement block appears, find next untouched original triangle sequence.
const offsets=new Set(plan.offsets);let at=0,untouched=0;
function equalTriangle(a,b,i,j){return Object.keys(a.attributes).every(k=>{const x=a.attributes[k],y=b.attributes[k],s=x.itemSize;return x.array.subarray(i*3*s,i*3*s+s*3).every((v,k)=>Object.is(v,y.array[j*3*s+k]));});}
for(let i=0;i<audit.sourceTriangles;i++){if(offsets.has(i*3))continue;while(at<audit.clippedTriangles&&!equalTriangle(originalShadow,edited,i,at))at++;assert(at<audit.clippedTriangles,'Unrelated source native triangle changed '+i);at++;untouched++;}
assert.equal(untouched,633);
const matChanges=original.filter((o,i)=>o.material!==mats[i]);assert.equal(matChanges.length,5);assert(matChanges.every(o=>Object.values(plan.selected).includes(o)));
assert(original.every((o,i)=>o===plan.shadow||o.geometry===geo[i]));
// Original structural glass, trim, frames and all other native materials/geometry stay exact; actual candidate vertices behind original glass and within lower case bounds.
let boxVerts=0,minGlassClear=Infinity,maxExtent=0;
for(let g of inserted){let P=g.geometry.attributes.position;for(let i=0;i<P.count;i++){let q=plan.local(V(0,0,0).fromBufferAttribute(P,i)),o=[...plan.rect,...plan.west].find(b=>Math.abs(q[0]-b.x)<b.w*.50);
 assert(o,'Outside source bay');const rect=o.shape!=='arch';let gz=rect?-.474:-.52;let clear=gz-q[2];minGlassClear=Math.min(minGlassClear,clear);assert(clear>.008,'Case physical geometry crosses original glass');assert(q[1]>H(o.lo).y&&q[1]<H(rect?o.lo+(o.hi-o.lo)*.51:o.hi-o.w/2).y);boxVerts++;maxExtent=Math.max(maxExtent,Math.abs(q[0]-o.x)/(o.w*.5));}}
let nativeShaderHooks=0;for(const material of [plan.selected['53483a'].material,plan.selected['bdb9a8'].material,plan.selected['d9d9d3'].material,...p.group.children.slice(0,3).map(x=>x.material)]){let shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};material.onBeforeCompile(shader);assert(shader.vertexShader.includes('v94World=(modelMatrix*vec4(transformed,1.)).xyz')&&shader.fragmentShader.includes('float v94Lamp')&&shader.fragmentShader.includes('reflectedLight.indirectDiffuse+=diffuseColor.rgb')&&shader.uniforms.v94Mode.value===1);nativeShaderHooks++;}assert.equal(nativeShaderHooks,6);
p.setMode('day');assert(!p.audit().active&&p.audit().shadowCorrectionActive);assert.equal(plan.shadow.geometry,edited);assert(original.every((o,i)=>o.material===mats[i]));
p.setMode('night');assert(p.audit().active);p.setGain(0);assert(!p.audit().active&&p.audit().shadowCorrectionActive);p.setEnabled(false);assert(!p.audit().active&&!p.audit().shadowCorrectionActive);
assert(original.every((o,i)=>o.material===mats[i]&&o.geometry===geo[i]));
assert.deepEqual(Object.fromEntries(Object.entries(originalShadow.attributes).map(([k,a])=>[k,sha(a)])),originalShadowHashes);
p.dispose();assert.deepEqual(native.children,children);
let result={audit,nativeRaysBefore:1470,nativeRaysAfter:1470,glassPins,rectFirstSurfaceUnchanged:rectFirst,centralFirstOpaqueUnchanged:centralFirst,sourcePaperFirstOpaquePreserved:sourceInteriorPreserved,westUnblockedFirstSurfaceUnchanged:westGlass,shadowBeforeFrontHits:blockedBefore,shadowCorrected:corrected,westNewPhysicalInteriorHits:newInteriorHits,unchangedExactShadowTriangles:untouched,sourceNativeMeshes:original.length,caseVertices:boxVerts,minBehindNativeGlassM:minGlassClear,maxCaseWidthFraction:maxExtent,exactRestore:true,nativeShaderHooks,errors,limits:'Native geometry triangle-scoped exact actual Three raycasting; no WebGL shader or photoreal real-world claim.'};writeFileSync(process.argv[2],JSON.stringify(result,null,2));console.log(JSON.stringify(result,null,2));
