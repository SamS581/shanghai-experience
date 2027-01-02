import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
import * as T from 'three';

globalThis.self=globalThis;if(!globalThis.ProgressEvent)globalThis.ProgressEvent=class ProgressEvent {constructor(type,opts={}){this.type=type;Object.assign(this,opts);}};
const [root,assets,out]=process.argv.slice(2);if(!root||!assets||!out)throw Error('usage root assets out');const src=n=>path.resolve(root,n);
const loadModule=n=>import(pathToFileURL(src(n)));
const readJSON=n=>JSON.parse(fs.readFileSync(src(n)));
const {toWorld,bundFrame}=await loadModule('bund-frame.js');const {createStreetProfile}=await loadModule('.slice-components-v6/heritage-street.js');const {createHeritageGround}=await loadModule('.slice-components-v6/heritage-ground.js');const {boundedProfile,createJoinedTerrainPlan,makeWestContextTerrain}=await loadModule('joined-terrain.js');const {prepareNanjingInlandContext}=await loadModule('nanjing-inland-context-v1.js');const {addNanjingApproachV40}=await loadModule('nanjing-approach-v40.js');
const road=readJSON('.slice-components-v6/reference/bund-heritage-road-v3.json'),heritage=readJSON('.slice-components-v6/reference/bund-heritage-source.json'),controls=readJSON('private-assets/heritage-v6/v4-sources/street-controls.json');
const rows=road.rows.filter(r=>r.slice(1).every(Number.isFinite)),base=readJSON('.slice-components/reference/bund-heritage-road.json').rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),rows),terrainPlan=createJoinedTerrainPlan(profile,rows,base,controls);
const scene=new T.Scene(),oldLoad=T.TextureLoader.prototype.load;T.TextureLoader.prototype.load=function(){return new T.Texture();};
const ground=createHeritageGround(scene,'unused',{wet:false,block3:true,street:profile});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function rootHit(e,s){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects([ground],true)[0]??null;}
const D=addNanjingApproachV40(scene,ground,(e,s)=>rootHit(e,s)?.point.y);T.TextureLoader.prototype.load=oldLoad;scene.updateMatrixWorld(true);
// Spatial index contains ONLY the actual source geometry's transformed triangle
// vertices (no height-field approximation). Verify direct barycentric support
// against the native Three Raycaster at independent sampled query positions.
function nativeIndex(obj){const cells=new Map(),cell=4,tmp=new T.Vector3();let triangles=0;
 obj.traverse(o=>{if(!o.isMesh||!o.visible)return;const g=o.geometry,ps=g.attributes.position,ix=g.index;const verts=[];for(let i=0;i<ps.count;i++)verts.push(tmp.fromBufferAttribute(ps,i).applyMatrix4(o.matrixWorld).toArray());const n=ix?ix.count:ps.count;
 for(let i=0;i<n;i+=3){const p=[0,1,2].map(j=>verts[ix?ix.getX(i+j):i+j]),[a,b,c]=p,x0=b[0]-a[0],z0=b[2]-a[2],x1=c[0]-a[0],z1=c[2]-a[2],det=x0*z1-x1*z0;if(Math.abs(det)<1e-10)continue;const row={p,x0,x1,z0,z1,det,o};const xs=p.map(a=>a[0]),zs=p.map(a=>a[2]);for(let x=Math.floor(Math.min(...xs)/cell);x<=Math.floor(Math.max(...xs)/cell);x++)for(let z=Math.floor(Math.min(...zs)/cell);z<=Math.floor(Math.max(...zs)/cell);z++){const k=x+','+z;if(!cells.has(k))cells.set(k,[]);cells.get(k).push(row);}triangles++;}});
 return {triangles,query(x,z){let best=null;for(const row of cells.get(Math.floor(x/cell)+','+Math.floor(z/cell))??[]){const {p,x0,x1,z0,z1,det,o}=row,[a,b,c]=p,dx=x-a[0],dz=z-a[2],u=(dx*z1-dz*x1)/det,v=(dz*x0-dx*z0)/det;if(u < -1e-8||v < -1e-8||u+v>1+1e-8)continue;const y=a[1]+u*(b[1]-a[1])+v*(c[1]-a[1]);if(!best||y>best.y)best={y,o};}return best;}};
}
const rootContextLand=makeWestContextTerrain(terrainPlan,new T.MeshStandardMaterial(),new T.MeshStandardMaterial())[0];scene.add(rootContextLand);scene.updateMatrixWorld(true);
const oldGround=nativeIndex(ground),oldContext=nativeIndex(rootContextLand);
function baseFloor(e,s){const [x,,z]=toWorld(e,s,8),a=oldGround.query(x,z),b=oldContext.query(x,z);return a&&b?Math.max(a.y,b.y):a?.y??b?.y;}
const inland=prepareNanjingInlandContext(scene,D,{enabled:true,noTextures:true,grade:(e,s)=>terrainPlan.landGrade(e,s),baseFloor,existingIds:bundFrame.context.filter(b=>b.bank==='west').map(b=>String(b.id))});
scene.updateMatrixWorld(true);
const groundIndex=nativeIndex(inland.group.children[1]);
const ids=new Set(heritage.buildings.map(b=>b.id)),footprints=[...heritage.buildings,...bundFrame.context.filter(b=>b.bank==='west'&&!ids.has(b.id)),...readJSON('reference/nanjing-inland-context-v1.json').buildings];
function signedDistance(e,s,ring){let inside=false,best=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=n?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dz)/n)):0;best=Math.min(best,Math.hypot(e-a[0]-dx*t,s-a[1]-dz*t));if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside?-best:best;}
const boxEn=footprints.map(x=>({x,minE:Math.min(...x.ring.map(v=>v[0])),maxE:Math.max(...x.ring.map(v=>v[0])),minS:Math.min(...x.ring.map(v=>v[1])),maxS:Math.max(...x.ring.map(v=>v[1]))}));function mappedMargin(e,s){let best=Infinity;for(const {x,minE,maxE,minS,maxS} of boxEn){const d=Math.hypot(Math.max(minE-e,e-maxE,0),Math.max(minS-s,s-maxS,0));if(d>best)continue;best=Math.min(best,signedDistance(e,s,x.ring));}return best;}



const {peopleV61Layout,auditV61Layout}=await import('../heritage-people-v61-layout.mjs');
const L=peopleV61Layout(D,{midDensityV70:true});let count=0,maxYDiff=0,minY=Infinity,maxY=-Infinity,actualRayCount=0;const hitObjects={};let stepMax=0;const cache=new Map();
function farFloor(e,s){const key=e.toFixed(7)+','+s.toFixed(7);if(cache.has(key))return cache.get(key);const [x,,z]=toWorld(e,s,8),hit=groundIndex.query(x,z);assert(hit,'missing native continuation ground');const y=hit.y,old=oldGround.query(x,z);assert(!old||y>=old.y-1e-6,'candidate pavement below backing');hitObjects[hit.o.name]=(hitObjects[hit.o.name]??0)+1;minY=Math.min(minY,y);maxY=Math.max(maxY,y);if(count%73===0){ray.set(new T.Vector3(...toWorld(e,s,8)),down);const actual=ray.intersectObjects([ground,...inland.group.children[1].children],true)[0];assert(actual,'ray miss');assert.equal(actual.object.name,hit.o.name);maxYDiff=Math.max(maxYDiff,Math.abs(actual.point.y-y));assert(Math.abs(actual.point.y-y)<1e-6);actualRayCount++;}count++;cache.set(key,y);return y;}
const layout=auditV61Layout(D,L,{groundAt:farFloor,mappedMargin,nearDensityV65:true,nearHumanLookV70:true,midDensityV70:true});console.log(JSON.stringify(layout));assert(layout.valid);
for(const loop of L.loops){const n=Math.ceil(loop.length/.30);let prev=null;for(let i=0;i<=n;i++){const p=loop.pose(i*loop.length/n),y=farFloor(p.e,p.s);if(prev!==null)stepMax=Math.max(stepMax,Math.abs(y-prev));prev=y;}}assert(stepMax<.09);
let envelopeRingSamples=0,minEnvelopeMapped=Infinity,minEnvelopeGuide=Infinity;for(const loop of L.loops){const n=Math.ceil(loop.length/.30);for(let i=0;i<n;i++){const p=loop.pose(i*loop.length/n);for(let k=0;k<8;k++){const a=k*Math.PI/4,e=p.e+.85*Math.cos(a),q=p.s+.85*Math.sin(a);assert(L.domain.allowed(e,q),'Conservative source body envelope outside context domain');assert(Number.isFinite(farFloor(e,q)),'Missing native source body envelope floor');minEnvelopeMapped=Math.min(minEnvelopeMapped,mappedMargin(e,q));minEnvelopeGuide=Math.min(minEnvelopeGuide,...D.path.map(x=>Math.hypot(x.e-e,x.s-q)));envelopeRingSamples++;}}}
assert(minEnvelopeMapped>.2&&minEnvelopeGuide>6);
const report={layout,envelopeRingSamples,minEnvelopeMapped,minEnvelopeGuide,declaredSourceRadiusM:.85,inland:inland.audit(),hitObjects,stepMax,nativeTriangles:groundIndex.triangles,supportSamples:count,actualRayCount,minY,maxY,maxYDiff,limits:'Exact V62 inland native ground candidate + V70 near activity + layered context and old V60 root floor. Actual highest visible native floor and newly mapped building footprints. Source morphology/grade are modeled; no new walkable route. No browser.'};fs.writeFileSync(out,JSON.stringify(report,null,2));console.log(JSON.stringify(report));
