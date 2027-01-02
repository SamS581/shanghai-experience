import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';import crypto from 'node:crypto';
import * as T from 'three';import {GLTFLoader} from 'three/addons/loaders/GLTFLoader.js';import {clone} from 'three/addons/utils/SkeletonUtils.js';
import {peopleV19Layout} from '../heritage-people-v19-layout.mjs';import {peopleV20FarLayout,auditV20FarLayout} from '../heritage-people-v20-layout.mjs';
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

const L=peopleV20FarLayout(D),N=peopleV19Layout(D),ALL=[...N.actors,...L.actors],layout=auditV20FarLayout(D,L,{groundAt:floorAt,mappedMargin});console.log('layout',JSON.stringify(layout));assert(layout.valid,JSON.stringify(layout));
const near=JSON.parse(fs.readFileSync(src('reference/v19-native-report.json'))).source.models,far=JSON.parse(fs.readFileSync(src('reference/v20-palette-report.json'))).records,boundsData=new Map();for(const a of ALL)boundsData.set(a.id,a.id<12?near.find(m=>m.id===a.id):{horizontalBoundsAtScaleM:far.find(m=>m.name===a.model).horizontalEnvelopeM.map(x=>x*a.scale)});
function axes(yaw){return [[Math.cos(yaw),-Math.sin(yaw)],[Math.sin(yaw),Math.cos(yaw)]];}
function envelope(a,p){const data=boundsData.get(a.id),[xmin,xmax,zmin,zmax]=data.horizontalBoundsAtScaleM,[u,v]=axes(p.yaw),cx=(xmin+xmax)*.5,cz=(zmin+zmax)*.5;return {x:-p.e+cx*u[0]+cz*v[0],z:-p.s+cx*u[1]+cz*v[1],u,v,hx:(xmax-xmin)*.5,hz:(zmax-zmin)*.5};}
function dot(a,b){return a[0]*b[0]+a[1]*b[1];}
function separation(a,b){return Math.max(...[a.u,a.v,b.u,b.v].map(n=>Math.abs(dot([b.x-a.x,b.z-a.z],n))-(Math.abs(dot(a.u,n))*a.hx+Math.abs(dot(a.v,n))*a.hz+Math.abs(dot(b.u,n))*b.hx+Math.abs(dot(b.v,n))*b.hz)));}
let minSeparation=Infinity,collisionCount=0,minPoleEnvelope=Infinity,minGuideEnvelope=Infinity,bodyEnvelopeSamples=0;const collisionExamples=[];
for(let t=0;t<=1200;t+=.25){const pp=ALL.map(a=>(a.id<12?N:L).pose(a,t)),bb=ALL.map((a,i)=>envelope(a,pp[i]));for(let i=0;i<bb.length;i++)for(let j=i+1;j<bb.length;j++){if(i<12&&j<12)continue;const s=separation(bb[i],bb[j]);minSeparation=Math.min(minSeparation,s);if(s<=0){collisionCount++;if(collisionExamples.length<20)collisionExamples.push({t,i,j,separationM:s});}}}
// Every path sample checks source silhouette envelope corners vs native actual
// floor and mapped footprints and clear guide/lamp region.
for(const a of L.actors){
 const paths=a.loop<0?[a]:Array.from({length:Math.ceil(L.loops[a.loop].length/.45)},(_,i)=>L.loops[a.loop].pose(i*.45));
 const local=boundsData.get(a.id).horizontalBoundsAtScaleM;
 for(const p of paths){const [u,v]=axes(p.yaw),[xmin,xmax,zmin,zmax]=local;for(const X of [xmin,xmax])for(const Z of [zmin,zmax]){const e=p.e-(X*u[0]+Z*v[0]),s=p.s-(X*u[1]+Z*v[1]);assert(D.allowed(e,s),'source envelope outside domain '+a.model);assert(Number.isFinite(floorAt(e,s)),'source envelope missing floor '+a.model);assert(mappedMargin(e,s)>.2,'source envelope intersects building '+a.model);minPoleEnvelope=Math.min(minPoleEnvelope,...D.poles.map(q=>Math.hypot(q[0]-e,q[1]-s)));minGuideEnvelope=Math.min(minGuideEnvelope,...D.path.map(q=>Math.hypot(q.e-e,q.s-s)));bodyEnvelopeSamples++;}}
}

const report={layout,nativeFloorTriangles:geo.index.count/3,supportCount,actualRayCount,minY,maxY,maxYDiff,sourceEnvelopeTests:{minSeparation,collisionCount,collisionExamples,minPoleEnvelope,minGuideEnvelope,bodyEnvelopeSamples},limits:'Uses exact native V47 paving and prior source V19 body envelopes; added V20 source-conditioned envelopes from GPU palette CPU interpolation proof. Tests all additional near/far combinations through 20 minutes. No hardware rendering.'};
fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));assert.equal(collisionCount,0);assert(minGuideEnvelope>1&&minPoleEnvelope>1.1);
