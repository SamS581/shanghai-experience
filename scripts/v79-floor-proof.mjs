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




const approachIndex=nativeIndex(D.floor);

const {peopleV79Layout}=await import('../heritage-people-v79-layout.mjs');
const L=peopleV79Layout(D),cache=new Map(),hitObjects={};let count=0,rays=0,minY=Infinity,maxY=-Infinity,maxYDiff=0,minMap=Infinity,minPole=Infinity,minGuide=Infinity,maxRingStep=0,maxRouteStep=0,ringCount=0;const failures=[];
function floor(e,s,far){const key=[e.toFixed(7),s.toFixed(7),far].join(',');if(cache.has(key))return cache.get(key);const [x,,z]=toWorld(e,s,8),p=(far?groundIndex:approachIndex).query(x,z);if(!p||far&&p.o.name!=='Visual continuation of native paver surface')return NaN;minY=Math.min(minY,p.y);maxY=Math.max(maxY,p.y);hitObjects[p.o.name]=(hitObjects[p.o.name]??0)+1;
if(count%119===0){ray.set(new T.Vector3(...toWorld(e,s,8)),down);const actual=ray.intersectObjects([far?inland.group.children[1]:D.floor],true)[0];assert(actual);assert.equal(actual.object.name,p.o.name);maxYDiff=Math.max(maxYDiff,Math.abs(actual.point.y-p.y));assert(Math.abs(actual.point.y-p.y)<1e-6);rays++;}count++;cache.set(key,p.y);return p.y;}
function test(p,far,stationary=false){const cy=floor(p.e,p.s,far);if(!Number.isFinite(cy))failures.push(['center-floor',p.e,p.s,far]);minPole=Math.min(minPole,...D.poles.map(v=>Math.hypot(p.e-v[0],p.s-v[1])));minGuide=Math.min(minGuide,...D.path.map(v=>Math.hypot(p.e-v.e,p.s-v.s)));
for(let i=0;i<16;i++){const a=i*Math.PI/8,e=p.e+.85*Math.cos(a),s=p.s+.85*Math.sin(a),y=floor(e,s,far),margin=mappedMargin(e,s);ringCount++;minMap=Math.min(minMap,margin);if(!Number.isFinite(y))failures.push(['ring-floor',e,s,far]);else{maxRingStep=Math.max(maxRingStep,Math.abs(y-cy));if(Math.abs(y-cy)>.09)failures.push(['ring-step',e,s]);}if(margin<.25)failures.push(['mapped',e,s,margin]);if(stationary&&!D.allowed(e,s))failures.push(['stationary-user-domain',e,s]);}
return cy;}
for(const a of L.actors.filter(a=>a.loop<0))test(a,false,true);
for(const [i,l] of L.loops.entries()){let prev=null;const n=Math.ceil(l.length/.1);for(let j=0;j<=n;j++){const p=l.pose(l.length*j/n),y=test(p,i>=4);if(Number.isFinite(y)&&prev!==null){maxRouteStep=Math.max(maxRouteStep,Math.abs(y-prev));if(Math.abs(y-prev)>.04)failures.push(['route-step',i,j,y-prev]);}prev=Number.isFinite(y)?y:null;}}
const outR={valid:!failures.length&&minPole>1.6&&minGuide>1.65,failureCount:failures.length,failures:failures.slice(0,20),population:L.actors.length,near:L.actors.filter(a=>a.zone==='near').length,far:L.actors.filter(a=>a.zone==='far').length,ringCount,supportSamples:count,actualRays:rays,hitObjects,maxYDiff,minY,maxY,minMapM:minMap,minPoleM:minPole,minGuideM:minGuide,maxRingStep,maxRouteStep,approachTriangles:approachIndex.triangles,inlandTriangles:groundIndex.triangles,limits:'Actual paver mesh transformed triangle interpolation compared with independent native Raycaster; no backing terrain/asphalt. Guide path unchanged; body ring may enter outer camera buffer but not leave actual paver or mapped clearance. Stationary center-strip ring also passes D.allowed.'};
fs.writeFileSync(out,JSON.stringify(outR,null,2));console.log(JSON.stringify(outR));assert(outR.valid);
