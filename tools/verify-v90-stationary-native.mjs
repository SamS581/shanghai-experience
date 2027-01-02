import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import assert from 'node:assert/strict';import {pathToFileURL} from 'node:url';
import {stationaryV90Layout,auditStationaryV90Layout,stationaryV90ReviewPose} from '../heritage-stationary-v90-layout.mjs';
import {scanSoles,placeScanOnNativeFloor} from '../heritage-stationary-v90.js';
const [rootArg,assetArg,outArg]=process.argv.slice(2);if(!rootArg||!assetArg||!outArg)throw Error('Usage: node tools/verify-v90-stationary-native.mjs <root V89> <native asset directory> <out.json>');
const root=path.resolve(rootArg),assetDir=path.resolve(assetArg),imp=p=>import(pathToFileURL(root+'/'+p).href),read=p=>JSON.parse(fs.readFileSync(root+'/'+p)),hash=p=>crypto.createHash('sha256').update(fs.readFileSync(root+'/'+p)).digest('hex');
const T=await imp('node_modules/three/build/three.module.js');
T.TextureLoader.prototype.load=function(){return new T.Texture();};
const [{createHeritageGround},{createStreetProfile},{boundedProfile,createJoinedTerrainPlan},{addNanjingApproachV40},{toWorld,bundFrame},{createRoamController}]=await Promise.all(['.slice-components-v6/heritage-ground.js','.slice-components-v6/heritage-street.js','joined-terrain.js','nanjing-approach-v40.js','bund-frame.js','unified-roam-v25.js'].map(imp));
const controls=read('private-assets/heritage-v6/v4-sources/street-controls.json'),rows=read('.slice-components-v6/reference/bund-heritage-road-v3.json').rows.filter(r=>r.slice(1).every(Number.isFinite)),baseRows=read('.slice-components-v6/reference/bund-heritage-road.json').rows.filter(r=>r.slice(1).every(Number.isFinite));
const scene=new T.Scene(),prof=boundedProfile(createStreetProfile(controls,true,true),rows),terrainPlan=createJoinedTerrainPlan(prof,rows,baseRows,controls),ground=createHeritageGround(scene,'unused',{wet:false,block3:true,street:prof}),ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);scene.updateMatrixWorld(true);
const hit=(e,s,object)=>{ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObject(object,true)[0]?.point.y;};
const D=addNanjingApproachV40(scene,ground,(e,s)=>hit(e,s,ground));scene.updateMatrixWorld(true);
const floorAt=(e,s)=>hit(e,s,D.floor),heritage=read('.slice-components-v6/reference/bund-heritage-source.json'),ids=new Set(heritage.buildings.map(b=>b.id)),rings=[...heritage.buildings,...bundFrame.context.filter(b=>b.bank==='west'&&!ids.has(b.id))].map(b=>b.ring);
function sd(e,s,ring){let inside=false,best=Infinity;for(let i=0;i<ring.length;i++){const a=ring[i],b=ring[(i+1)%ring.length],dx=b[0]-a[0],dz=b[1]-a[1],n=dx*dx+dz*dz,t=n?Math.max(0,Math.min(1,((e-a[0])*dx+(s-a[1])*dz)/n)):0;best=Math.min(best,Math.hypot(e-a[0]-dx*t,s-a[1]-dz*t));if((a[1]>s)!=(b[1]>s)&&e<(b[0]-a[0])*(s-a[1])/(b[1]-a[1])+a[0])inside=!inside;}return inside?-best:best;}
const margin=(e,s)=>Math.min(...rings.map(r=>sd(e,s,r)));
const L=stationaryV90Layout(D),layout=auditStationaryV90Layout(D,L,{groundAt:floorAt,mappedMargin:margin}),placements=[],cameraPoses=[];
assert(layout.valid);
for(const a of L.actors){
 const bytes=fs.readFileSync(path.join(assetDir,a.alias+'.glb'));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),a.sha256);assert.equal(bytes.length,a.bytes);
 const n=bytes.readUInt32LE(12),j=JSON.parse(bytes.subarray(20,20+n)),B=bytes.subarray(28+n),pr=j.meshes[0].primitives[0];
 function acc(i){const q=j.accessors[i],v=j.bufferViews[q.bufferView],Ctor=q.componentType===5126?Float32Array:q.componentType===5125?Uint32Array:Uint16Array;return new Ctor(B.buffer,B.byteOffset+v.byteOffset+(q.byteOffset??0),v.byteLength/Ctor.BYTES_PER_ELEMENT);}
 const geo=new T.BufferGeometry();for(const [attr,id,sz] of [['position',pr.attributes.POSITION,3],['normal',pr.attributes.NORMAL,3],['uv',pr.attributes.TEXCOORD_0,2]])geo.setAttribute(attr,new T.BufferAttribute(acc(id),sz));geo.setIndex(new T.BufferAttribute(acc(pr.indices),1));
 const m=j.materials[0].pbrMetallicRoughness,model=new T.Group();model.add(new T.Mesh(geo,new T.MeshStandardMaterial({map:new T.Texture(),metalness:m.metallicFactor,roughness:m.roughnessFactor})));
 const native=scanSoles(model,a),placement=placeScanOnNativeFloor(a,native,floorAt);placements.push({alias:a.alias,bodyRadius:native.maxRadius,placement,exactSourceSha256:a.sha256});
 for(const distance of [3,8])cameraPoses.push(stationaryV90ReviewPose(D,L,{alias:a.alias,distance,groundAt:floorAt,mappedMargin:margin}));
 const start={e:a.e+2.2*Math.sin(a.yaw),s:a.s+2.2*Math.cos(a.yaw)},bearing=(Math.atan2(a.e-start.e,-(a.s-start.s))*180/Math.PI+360)%360;
 const make=on=>createRoamController({terrainPlan,mouth:[D.rows[0].center[0],D.rows[0].center[1]],reveal:terrainPlan.center(terrainPlan.routeStart),footprintMargin:(e,s)=>Math.min(margin(e,s),on?L.collisionMargin(e,s):Infinity),groundHeight:(e,s)=>hit(e,s,ground),deckSupported:()=>false,routePath:D.path,extraLandDomain:D.allowed});
 const off=make(false),on=make(true);off.startLand(start.e,start.s,bearing,0);on.startLand(start.e,start.s,bearing,0);
 const b=off.advance(2,{forward:1}),c=on.advance(2,{forward:1});const gap=s=>Math.hypot(s.e-a.e,s.s-a.s);
 assert(gap(c)>=1.169&&gap(b)<1.17&&c.blockedMoves>0);
 placements.at(-1).collision={disabledFinalDistanceM:gap(b),enabledFinalDistanceM:gap(c),blockedMoves:c.blockedMoves};
 const x=make(false),y=make(true),g=D.path[0];x.startLand(g.e,g.s,95,4);y.startLand(g.e,g.s,95,4);x.setGuide(true);y.setGuide(true);
 let maxDelta=0;for(let t=0;t<64;t+=.25){const c=x.advance(.25),d=y.advance(.25);maxDelta=Math.max(maxDelta,Math.hypot(c.e-d.e,c.s-d.s));}assert.equal(maxDelta,0);placements.at(-1).guidedLocalPathMaxDeltaM=maxDelta;
}
const filePins=['act34-roam-v89-ferry-cabin.js','act34-roam-v89-ferry-cabin.html','reference/nanjing-east-approach-v1.json','reference/nanjing-lightrow-v40.json','reference/bund-frame.json','.slice-components-v6/reference/bund-heritage-source.json','.slice-components-v6/reference/bund-heritage-road-v3.json','.slice-components-v6/heritage-ground.js','.slice-components-v6/heritage-street.js','joined-terrain.js','nanjing-approach-v40.js','heritage-people-v70-human-look.mjs','heritage-people-v70-layout.mjs','heritage-people-v74-layout.mjs','heritage-people-v79-layout.mjs','unified-roam-v25.js','private-assets/heritage-v6/v4-sources/street-controls.json'].map(p=>({file:p,sha256:hash(p)}));
const report={layout,placements,cameraPoses,sourcePins:filePins,limits:'Actual Three source-native paver and root ground geometry Raycaster CPU, exact source GLB accessors, static collision and guided-path controller. Texture decode/lighting/reflection/actual browser/visual approval pending; no hardware claim.'};
fs.writeFileSync(outArg,JSON.stringify(report,null,2)+'\n');console.log(JSON.stringify({layout,placements,cameraPoses},null,2));
