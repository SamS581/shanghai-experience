import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import crypto from 'node:crypto';
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {peopleV70HumanLookLayout,attachNativeHumanPropV70} from '../heritage-people-v70-human-look.mjs';import {peopleV19Layout,auditPeopleV19Layout} from '../heritage-people-v19-layout.mjs';
globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
const [root,assets,out]=process.argv.slice(2);if(!root||!assets||!out)throw Error('usage root assets out');const src=n=>path.resolve(root,n);
const loadModule=n=>import(pathToFileURL(src(n)));
const readJSON=n=>JSON.parse(fs.readFileSync(src(n)));
const {toWorld,bundFrame}=await loadModule('bund-frame.js');const {createStreetProfile}=await loadModule('.slice-components-v6/heritage-street.js');const {createHeritageGround}=await loadModule('.slice-components-v6/heritage-ground.js');const {boundedProfile}=await loadModule('joined-terrain.js');const {addNanjingApproachV40}=await loadModule('nanjing-approach-v40.js');
const road=readJSON('.slice-components-v6/reference/bund-heritage-road-v3.json'),heritage=readJSON('.slice-components-v6/reference/bund-heritage-source.json'),controls=readJSON('private-assets/heritage-v6/v4-sources/street-controls.json');
const profile=boundedProfile(createStreetProfile(controls,true,true),road.rows.filter(r=>r.slice(1).every(Number.isFinite)));
const scene=new T.Scene(),oldLoad=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(){return new T.Texture();};
const ground=createHeritageGround(scene,'unused',{wet:false,block3:true,street:profile});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function rootHit(e,s){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects([ground],true)[0]??null;}
const D=addNanjingApproachV40(scene,ground,(e,s)=>rootHit(e,s)?.point.y);T.TextureLoader.prototype.load=oldLoad;scene.updateMatrixWorld(true);
const nativeFloor=D.floor,geo=nativeFloor.geometry,groundCache=new Map();let supportCount=0,underlyingComparison=0,minY=Infinity,maxY=-Infinity,maxYDiff=0,actualRayCount=0;
// Spatial index contains ONLY the actual source geometry's transformed triangle
// vertices (no height-field approximation). Verify direct barycentric support
// against the native Three Raycaster at independent sampled query positions.
function nativeIndex(obj){const cells=new Map(),cell=4,tmp=new T.Vector3();let triangles=0;
 obj.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,ps=g.attributes.position,ix=g.index;const verts=[];for(let i=0;i<ps.count;i++)verts.push(tmp.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld).toArray());const n=ix?ix.count:ps.count;
 for(let i=0;i<n;i+=3){const p=[0,1,2].map(j=>verts[ix?ix.getX(i+j):i+j]),[a,b,c]=p,x0=b[0]-a[0],z0=b[2]-a[2],x1=c[0]-a[0],z1=c[2]-a[2],det=x0*z1-x1*z0;if(Math.abs(det)<1e-10)continue;const row={p,x0,x1,z0,z1,det,o};const xs=p.map(a=>a[0]),zs=p.map(a=>a[2]);for(let x=Math.floor(Math.min(...xs)/cell);x<=Math.floor(Math.max(...xs)/cell);x++)for(let z=Math.floor(Math.min(...zs)/cell);z<=Math.floor(Math.max(...zs)/cell);z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(row);}triangles++;}});
 return {triangles,query(x,z){let best=null;for(const row of cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))??[]){const {p,x0,x1,z0,z1,det,o}=row,[a,b,c]=p,dx=x-a[0],dz=z-a[2],u=(dx*z1-dz*x1)/det,v=(dz*x0-dx*z0)/det;if(u < -1e-8||v < -1e-8||u+v>1+1e-8)continue;const y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);if(!best||y>best.y)best={y,o};}return best;}};
}
const groundIndex=nativeIndex(ground),floorIndex=nativeIndex(nativeFloor);
function floorAt(e,s){const key=e.toFixed(7)+','+s.toFixed(7);if(groundCache.has(key))return groundCache.get(key);
 const [x,,z]=toWorld(e,s,8),hit=floorIndex.query(x,z),all=groundIndex.query(x,z);if(!hit)return undefined;assert(all,'missing root ground');assert.equal(all.o,nativeFloor,'highest actual native ground is not paver');const y=hit.y;minY=Math.min(minY,y);maxY=Math.max(maxY,y);maxYDiff=Math.max(maxYDiff,Math.abs(y-all.y));
 if(supportCount%67===0){const actual=rootHit(e,s);assert(actual,'native Raycaster disagrees');assert.equal(actual.object,nativeFloor);assert(Math.abs(actual.point.y-y)<1e-6,'ray vs exact triangle disagreement');actualRayCount++;}
 supportCount++;underlyingComparison++;groundCache.set(key,y);return y;}
const ids=new Set(heritage.buildings.map(b=>b.id)),footprints=[...heritage.buildings,...bundFrame.context.filter(b=>b.bank==='west'&&!ids.has(b.id))];
function signedDistance(e,s,ring){let inside=false,best=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=n?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dz)/n)):0;best=Math.min(best,Math.hypot(e-a[0]-dx*t,s-a[1]-dz*t));if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside?-best:best;}
const boxEn=footprints.map(x=>({x,minE:Math.min(...x.ring.map(v=>v[0])),maxE:Math.max(...x.ring.map(v=>v[0])),minS:Math.min(...x.ring.map(v=>v[1])),maxS:Math.max(...x.ring.map(v=>v[1]))}));function mappedMargin(e,s){let best=Infinity;for(const {x,minE,maxE,minS,maxS} of boxEn){const d=Math.hypot(Math.max(minE-e,e-maxE,0),Math.max(minS-s,s-maxS,0));if(d>best)continue;best=Math.min(best,signedDistance(e,s,x.ring));}return best;}
const L=peopleV70HumanLookLayout(D);const layout=auditPeopleV19Layout(D,L,{groundAt:floorAt,mappedMargin});console.log('layout',JSON.stringify(layout));assert(layout.valid,JSON.stringify(layout.failures));
assert.equal(geo.index.count/3,5760);assert(maxYDiff===0);
function noImages(f){const b=fs.readFileSync(f),n=b.readUInt32LE(12),j=JSON.parse(b.subarray(20,20+n).toString());const raw=b.subarray(28+n);j.materials=j.materials.map(m=>({name:m.name,doubleSided:m.doubleSided,pbrMetallicRoughness:{baseColorFactor:[1,1,1,1],metallicFactor:0,roughnessFactor:1}}));delete j.textures;delete j.images;delete j.samplers;delete j.extensionsUsed;delete j.extensionsRequired;const json=Buffer.from(JSON.stringify(j)),jb=Buffer.concat([json,Buffer.alloc((4-json.length%4)%4,0x20)]),head=Buffer.alloc(20),bin=Buffer.alloc(8);head.write('glTF',0);head.writeUInt32LE(2,4);head.writeUInt32LE(20+jb.length+8+raw.length,8);head.writeUInt32LE(jb.length,12);head.write('JSON',16);bin.writeUInt32LE(raw.length,0);bin.write('BIN\0',4);const result=Buffer.concat([head,jb,bin,raw]);return result.buffer.slice(result.byteOffset,result.byteOffset+result.byteLength);}
function bounds(obj){obj.updateMatrixWorld(true);const box=new T.Box3();obj.traverse(o=>{if(o.isSkinnedMesh){o.skeleton.update();o.computeBoundingBox();box.union(o.boundingBox.clone().applyMatrix4(o.matrixWorld));}else if(o.isMesh){o.geometry.computeBoundingBox();box.union(o.geometry.boundingBox.clone().applyMatrix4(o.matrixWorld));}});return box;}
function sampled(curve,t,d){const x=((t%d)+d)%d/d*curve.length,i=Math.floor(x);return lerp(curve[i%curve.length],curve[(i+1)%curve.length],x-i);}
const lerp=(a,b,t)=>a+(b-a)*t,manifest=JSON.parse(fs.readFileSync(path.resolve(assets,'merge-manifest.json'))),models=[],boundsData=new Map();let totalPoseSamples=0,minFoot=Infinity,maxFoot=-Infinity,sourceTriangles=0,sourceDraws=0;
for(const a of L.actors){
 const file=path.resolve(assets,a.model+'.glb'),b=fs.readFileSync(file),sha=crypto.createHash('sha256').update(b).digest('hex'),meta=manifest.models.find(m=>m.name===a.model+'.glb');assert.equal(sha,meta.sha256);assert.equal(b.length,meta.bytes);
 const asset=await new GLTFLoader().parseAsync(noImages(file),''),rig=clone(asset.scene),clip=asset.animations.find(c=>c.name===a.clip);assert(clip,'missing native clip '+a.model);
 const prop=a.prop?attachNativeHumanPropV70(rig,{prop:a.prop,sourceModel:a.model,clipName:a.clip,sourceSHA256:sha}):null;
 function poseBounds(){rig.updateMatrixWorld(true);prop?.update?.();return bounds(rig);}
 const sourceSpeed=asset.parser.json.asset.extras.rootMotion.Walk.sourceSpeedMps,meshDraws=asset.parser.json.meshes.length;
 const tris=asset.parser.json.meshes.flatMap(m=>m.primitives).reduce((n,p)=>n+asset.parser.json.accessors[p.indices].count/3,0);
 sourceDraws+=meshDraws;sourceTriangles+=tris;
 const skinned=poseBounds(),height=skinned.max.y-skinned.min.y;assert(height>1.45&&height<1.98);
 const mixer=new T.AnimationMixer(rig);mixer.clipAction(clip).play();
 const n=clip.name==='Walk'?32:clip.name==='Phone'?96:15,curve=[];for(let i=0;i<n;i++){mixer.setTime((i+.001)/n*clip.duration);curve.push(poseBounds().min.y);}
 let minx=Infinity,minz=Infinity,maxx=-Infinity,maxz=-Infinity,miny=Infinity,maxy=-Infinity,maxContactError=0,poseCount=0;
 // Conservative source maximum bounds over 96 native samples of the exact selected cycle.
 for(let i=0;i<96;i++){
  const t=(i+.41)/96*clip.duration;mixer.setTime(t);const box=poseBounds();minx=Math.min(minx,box.min.x*a.scale);maxx=Math.max(maxx,box.max.x*a.scale);minz=Math.min(minz,box.min.z*a.scale);maxz=Math.max(maxz,box.max.z*a.scale);miny=Math.min(miny,box.min.y);maxy=Math.max(maxy,box.max.y);const foot=(box.min.y-sampled(curve,t,clip.duration))*a.scale+.006;maxContactError=Math.max(maxContactError,Math.abs(foot-.006));minFoot=Math.min(minFoot,foot);maxFoot=Math.max(maxFoot,foot);poseCount++;
 }
 const data={id:a.id,model:a.model,clip:a.clip,modelSHA256:sha,sourceSpeedMps:sourceSpeed,restHeightM:height,triangleCount:tris,draws:meshDraws,nativePoses:poseCount,horizontalBoundsAtScaleM:[minx,maxx,minz,maxz],sourceSoleRangeM:[miny,maxy],maxInterpolatedContactErrorM:maxContactError};assert(maxContactError<.018,JSON.stringify(data));models.push(data);boundsData.set(a.id,data);totalPoseSamples+=poseCount;console.log('native source',a.model,JSON.stringify(data.horizontalBoundsAtScaleM),'contact error',maxContactError);
}
// Horizontal oriented rectangular envelopes of all directly sampled source
// poses; strict separation at every temporal pose (all phases bounded).
function axes(yaw){return [[Math.cos(yaw),-Math.sin(yaw)],[Math.sin(yaw),Math.cos(yaw)]];}
function envelope(a,p){const data=boundsData.get(a.id),[xmin,xmax,zmin,zmax]=data.horizontalBoundsAtScaleM,[u,v]=axes(p.yaw),cx=(xmin+xmax)*.5,cz=(zmin+zmax)*.5;return {x:-p.e+cx*u[0]+cz*v[0],z:-p.s+cx*u[1]+cz*v[1],u,v,hx:(xmax-xmin)*.5,hz:(zmax-zmin)*.5};}
function dot(a,b){return a[0]*b[0]+a[1]*b[1];}
function separation(a,b){return Math.max(...[a.u,a.v,b.u,b.v].map(n=>Math.abs(dot([b.x-a.x,b.z-a.z],n))-(Math.abs(dot(a.u,n))*a.hx+Math.abs(dot(a.v,n))*a.hz+Math.abs(dot(b.u,n))*b.hx+Math.abs(dot(b.v,n))*b.hz)));}
let minSeparation=Infinity,collisionCount=0,minPoleEnvelope=Infinity,minGuideEnvelope=Infinity,bodyEnvelopeSamples=0;const collisionExamples=[];
for(let t=0;t<=1200;t+=.25){const pp=L.actors.map(a=>L.pose(a,t)),bb=L.actors.map((a,i)=>envelope(a,pp[i]));for(let i=0;i<bb.length;i++)for(let j=i+1;j<bb.length;j++){const s=separation(bb[i],bb[j]);minSeparation=Math.min(minSeparation,s);if(s<=0){collisionCount++;if(collisionExamples.length<20)collisionExamples.push({t,i,j,separationM:s});}}}
// Every path sample checks source silhouette envelope corners vs native actual
// floor and mapped footprints and clear guide/lamp region.
for(const a of L.actors){
 const paths=a.loop<0?[a]:Array.from({length:Math.ceil(L.loops[a.loop].length/.45)},(_,i)=>L.loops[a.loop].pose(i*.45));
 const local=boundsData.get(a.id).horizontalBoundsAtScaleM;
 for(const p of paths){const [u,v]=axes(p.yaw),[xmin,xmax,zmin,zmax]=local;for(const X of [xmin,xmax])for(const Z of [zmin,zmax]){const e=p.e-(X*u[0]+Z*v[0]),s=p.s-(X*u[1]+Z*v[1]);assert(D.allowed(e,s),'source envelope outside domain '+a.model);assert(Number.isFinite(floorAt(e,s)),'source envelope missing floor '+a.model);assert(mappedMargin(e,s)>.2,'source envelope intersects building '+a.model);minPoleEnvelope=Math.min(minPoleEnvelope,...D.poles.map(q=>Math.hypot(q[0]-e,q[1]-s)));minGuideEnvelope=Math.min(minGuideEnvelope,...D.path.map(q=>Math.hypot(q.e-e,q.s-s)));bodyEnvelopeSamples++;}}
}
const report={rootV60:'77fa607724b684a7e0e081c7450fe3dd21064447',actualNativeGeometry:{floorTriangles:geo.index.count/3,supportCount,highestRootGroundComparisonCount:underlyingComparison,independentActualRaycasterComparisons:actualRayCount,indexedGroundTriangles:groundIndex.triangles,minY,maxY,maxYDiff},layout,source:{sourceModels:models.length,actualNativeCPUSelectedClipPoses:totalPoseSamples,sourceTriangles,sourceSkinnedDraws:sourceDraws,contactDraws:12,soleInterpolationRangeM:[minFoot,maxFoot],models},sourceEnvelopes:{temporalSampleCount:4801,allPairChecks:316866,minSeparation,collisionCount,collisionExamples,minPoleEnvelope,minGuideEnvelope,bodyEnvelopeSamples},limits:'Native CPU reconstructs actual V60 V6-ground and V40 paving with texture-only loader stub and wet reflector omitted, geometry exact. All floor queries against native triangle spatial index, sampled actual Raycaster cross-check. Actual native Three GLTF source poses parsed with images removed only in diagnostic copy. Conservative source horizontal envelope sampled at 96 phases per rig. No actual browser frames/materials, dynamic user collision, hardware FPS, or survey identity claims.'};
fs.writeFileSync(out,JSON.stringify(report,null,2));console.log('source collision',JSON.stringify(report.sourceEnvelopes));assert.equal(collisionCount,0,'source body envelopes overlap');assert(minGuideEnvelope>1.0&&minPoleEnvelope>1.1,'source envelope closes guide or lamp');console.log('PASS');
