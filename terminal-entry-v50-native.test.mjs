/** CPU-native exact V50 deck and F03/F05 route, no browser/renderer. */
import fs from 'node:fs';import crypto from 'node:crypto';import assert from 'node:assert/strict';import * as T from 'three';
import {buildTerminalF05} from './.slice-components-f05/ferry-side-berth-f05.js';
import {buildContemporaryF04} from './.slice-components-f05/ferry-contemporary-f04.js';
import {crossingF05,dockedSide,sampleF05} from './.slice-components-f05/ferry-side-berth-f05-domain.js';
import {buildConnectorF03} from './.slice-components-f03b/connector-world.js';
import {connectorSample,CONNECTOR_LENGTH,rootConnectorStart} from './.slice-components-f03b/connector-route.js';
import {createHeritageGround as createV6Ground} from './.slice-components-v6/heritage-ground.js';
import {createStreetProfile} from './.slice-components-v6/heritage-street.js';
import {boundedProfile} from './joined-terrain.js';
import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {toWorld} from './bund-frame.js';
import {prepareTerminalEntryV50} from './terminal-entry-v50-control.js';
import {installF05WestEntryReview} from './terminal-entry-native-v2.js';
import {createTerminalFloorIrradiance} from './terminal-canopy-irradiance-v50-adapter.js';
import {geomDigestBrowser} from './hotel-lod-replace.js';
globalThis.ImageData=class {constructor(data,width,height){this.data=data;this.width=width;this.height=height;}};
const proxy=new Proxy({}, {get(t,k){if(k in t)return t[k];if(k==='createImageData')return (w,h)=>new ImageData(new Uint8ClampedArray(w*h*4),w,h);if(k==='createRadialGradient'||k==='createLinearGradient')return ()=>({addColorStop(){}});if(k==='measureText')return text=>({width:String(text).length*12});return ()=>{};}});
globalThis.document={createElement:()=>({width:1,height:1,getContext:()=>proxy})};
const dummy=()=>new T.DataTexture(new Uint8Array(512*512*4),512,512);
T.TextureLoader.prototype.loadAsync=async()=>dummy();T.TextureLoader.prototype.load=function(url,success){const t=dummy();success?.(t);return t;};
const scene=new T.Scene(),deckY=-3.63+3.5,tide=0;assert.notEqual(deckY,-.13);
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json')),profile=boundedProfile(createStreetProfile(controls,true,true),roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)));
const ground=createV6Ground(scene,'./private-assets/heritage-v7/texture',{wet:false,block3:true,street:profile});
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function groundHit(e,s,objects){ray.set(new T.Vector3(...toWorld(e,s,8)),down);return ray.intersectObjects(objects,true)[0]??null;}
scene.updateMatrixWorld(true);const rootY=groundHit(...rootConnectorStart,[ground])?.point.y;assert.ok(Number.isFinite(rootY)&&Math.abs(rootY)<=.012);
const term=buildTerminalF05(scene,{deckY,tide,includeEastBridge:false,includeShore:false}),west=term.previous.west;
const conn=await buildConnectorF03(scene,{rootY,deckY,textureBase:'./private-assets/f03-textures/',includeContext:false,includeTower:true,includeRail:true,includeDeck:true,startAtSouthing:270,includeSouthernHeroes:true});
const ferry=buildContemporaryF04();scene.add(ferry.vessel);
function ferryAt(t){const pose=crossingF05(t);ferry.vessel.position.set(pose.x,deckY+tide,pose.z);ferry.vessel.rotation.y=pose.yaw;ferry.update(t,dockedSide(t));ferry.vessel.updateMatrixWorld(true);term.setProgress(t);scene.updateMatrixWorld(true);}
ferryAt(0);const manifest=JSON.parse(fs.readFileSync('wire-source-manifest-v43.json')),bakedAtlas=fs.readFileSync('terminal-irradiance-assets/terminal-f05-canopy-floor-irradiance-v1.rgba'),args={sourcePin:'7d947be316fffeb4e9d88257c05543cd63be4319',graniteMaterial:conn.mat.stone,graniteManifest:manifest,bakedAtlas};
const md=(o)=>({material:o.material,roughness:o.material.roughness,metalness:o.material.metalness,map:o.material.map,normalMap:o.material.normalMap,roughnessMap:o.material.roughnessMap,emissiveIntensity:o.material.emissiveIntensity});
const hash=(a)=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const originalNodes=[],meshes=[],lights=[];scene.traverse(o=>{originalNodes.push(o);if(o.isMesh){meshes.push({o,g:o.geometry,mat:o.material,md:md(o),attrs:Object.fromEntries(Object.entries(o.geometry.attributes).map(([k,a])=>[k,{ref:a,sha:hash(a.array)}])),index:o.geometry.index,indexSHA:o.geometry.index?hash(o.geometry.index.array):null,groups:o.geometry.groups.map(g=>({...g})),visible:o.visible});}if(o.isLight)lights.push({o,intensity:o.intensity,parent:o.parent})});
const originalChildren=west.children.slice();
const asHit=h=>h?{uuid:h.object.uuid,faceIndex:h.faceIndex,point:h.point.toArray()}:null;
function support1749(){let out=[];for(let bank of ['west','east']){term.setProgress(bank==='west'?0:1);let rows=term.routes[bank],floors=term[bank].floors;for(let i=0;i<rows.length-1;i++){let A=rows[i].en,B=rows[i+1].en,dx=B[0]-A[0],ds=B[1]-A[1],length=Math.hypot(dx,ds),count=Math.max(1,Math.ceil(length/.25));if(length<1e-8)continue;for(let j=0;j<=count;j++)for(let d of [-.4,0,.4]){let t=j/count,e=A[0]+t*dx-d*ds/length,s=A[1]+t*ds+d*dx/length;out.push(asHit(groundHit(e,s,floors)));}}}term.setProgress(0);return out;}
function terminalRoot(){let rows=[],fail=0,maxFloorOffset=0;for(let bank of ['west','east']){ferryAt(bank==='west'?0:1);const length=term.routes[bank].at(-1).arc,arcs=[];for(let a=0;a<length;a+=.25)arcs.push(a);arcs.push(length);for(let arc of arcs){const p=sampleF05(bank,arc,0,deckY,tide,term.routes);for(let l of [-Math.min(.4,p.halfWidth*.65),0,Math.min(.4,p.halfWidth*.65)]){let p=sampleF05(bank,arc,l,deckY,tide,term.routes),w=p.world;ray.set(new T.Vector3(w[0],w[1]+.22,w[2]),down);let h=ray.intersectObjects([...term[bank].floors.filter(o=>o.visible),ferry.decks,ferry.steps],true).find(x=>Math.abs(x.point.y-w[1])<.075);if(!h)fail++;else maxFloorOffset=Math.max(maxFloorOffset,Math.abs(h.point.y-w[1]));rows.push(asHit(h));}}}ferryAt(0);return {rows,fail,maxFloorOffset};}
function connectorRoot(){let rows=[],fail=0,maxFloorOffset=0;for(let a=0;a<=CONNECTOR_LENGTH+.3;a+=.50)for(let l of [-1,0,1]){const p=connectorSample(Math.min(a,CONNECTOR_LENGTH),l,{rootY,deckY}),h=groundHit(...p.en,p.en[1]<=270.?[ground,...conn.floors]:conn.floors);if(!h||Math.abs(h.point.y-p.floor)>=.08)fail++;else maxFloorOffset=Math.max(maxFloorOffset,Math.abs(h.point.y-p.floor));rows.push(asHit(h));}const c=connectorSample(CONNECTOR_LENGTH,0,{rootY,deckY}),w=sampleF05('west',0,0,deckY,tide,term.routes),cp=groundHit(...c.en,conn.floors);ray.set(new T.Vector3(w.world[0],w.world[1]+.22,w.world[2]),down);const wp=ray.intersectObjects(term.west.floors.filter(o=>o.visible),true).find(x=>Math.abs(x.point.y-w.world[1])<.075);return {rows,fail,maxFloorOffset,centerSeamM:Math.hypot(c.en[0]-w.en[0],c.en[1]-w.en[1]),heightSeamM:Math.abs(cp.point.y-wp.point.y)};}
const supports=support1749(),terminal=terminalRoot(),connector=connectorRoot();assert.equal(supports.length,1749);assert.equal(terminal.rows.length,1641);assert.equal(connector.rows.length,3672);assert.equal(terminal.fail,0);assert.equal(connector.fail,0);
function verifyOriginal(){assert.deepEqual(west.children,originalChildren);for(let x of meshes){assert.equal(x.o.geometry,x.g);assert.equal(x.o.material,x.mat);assert.equal(x.o.visible,x.visible);assert.deepEqual(x.o.geometry.groups,x.groups);assert.deepEqual(md(x.o),x.md);for(let [n,a] of Object.entries(x.attrs)){assert.equal(x.g.attributes[n],a.ref);assert.equal(hash(a.ref.array),a.sha)}assert.equal(x.g.index,x.index);if(x.index)assert.equal(hash(x.index.array),x.indexSHA);}for(let l of lights){assert.equal(l.o.intensity,l.intensity);assert.equal(l.o.parent,l.parent);}let nodes=[];scene.traverse(o=>nodes.push(o));assert.deepEqual(nodes,originalNodes);}
const raw=await installF05WestEntryReview(term,args);
raw.setEnabled(true);
for(let p of raw.parts){assert.equal(p.o.geometry,p.g);for(let [name,a] of Object.entries(p.orig.attributes)){let b=p.g.attributes[name];for(let i=0;i<p.keep.length;i++)for(let j=0;j<a.itemSize;j++)assert.equal(b.array[i*a.itemSize+j],a.array[p.keep[i]*a.itemSize+j]);}}
const sill=raw.group.getObjectByName('F05 exposed window sill ends outside kiosk backing');assert.equal(raw.parts.find(p=>p.name==='frame').removed,12);assert.equal(sill.geometry.attributes.position.count/3,24);assert.equal(sill.material,term.materials.frame);
let clear=0;for(let x=-.4;x<=.401;x+=.05)for(let y=.12;y<=1.55;y+=.1){let A=west.localToWorld(new T.Vector3(x,y,1.3)),B=west.localToWorld(new T.Vector3(x,y,-1.7));ray.set(A,B.clone().sub(A).normalize());ray.far=A.distanceTo(B);assert.equal(ray.intersectObject(raw.group,true).length,0);clear++}ray.far=Infinity;assert.equal(clear,255);
const targets=new Set(raw.parts.map(p=>p.o)),planes=new Set(raw.planes.map(p=>p.o)),rawAudit=raw.audit();raw.dispose();verifyOriginal();
await assert.rejects(createTerminalFloorIrradiance({...term,deckY:deckY+1e-10},bakedAtlas,conn.mat.stone),/nominal deck/);
await assert.rejects(prepareTerminalEntryV50(term,{...args,sourcePin:'bad'}),/source/);verifyOriginal();
let bad=Buffer.from(bakedAtlas);bad[5]^=1;await assert.rejects(prepareTerminalEntryV50(term,{...args,bakedAtlas:bad}),/byte pin mismatch/);verifyOriginal();
const api=await prepareTerminalEntryV50(term,args);verifyOriginal();
let results=[];for(let [variant,mode] of [['baseline','day'],['canopy','dusk'],['combined','night'],['entry','day'],['combined','dusk'],['baseline','night']]){api.setMode(mode);const a=api.setVariant(variant);assert.equal(a.state,variant);assert.equal(a.mode,mode);assert.equal(a.entry.on,variant==='combined'||variant==='entry');assert.equal(a.canopy.baked.enabled,variant==='combined'||variant==='canopy');assert.equal(a.canopy.baked.addedGlobalSpotLights,0);
 let allowedMaterials=new Set();if(a.canopy.baked.enabled){for(let x of meshes){let o=x.o;if(o.parent===west&&[term.materials.metal,term.materials.led].includes(x.mat))allowedMaterials.add(o);else if(o.material?.name?.includes('[native F05 baked direct]'))allowedMaterials.add(o);}assert.equal(allowedMaterials.size,9);}
 for(let x of meshes){if(!(a.entry.on&&targets.has(x.o)))assert.equal(x.o.geometry,x.g);if(!(a.entry.on&&planes.has(x.o)))assert.equal(x.o.visible,x.visible);if(!allowedMaterials.has(x.o))assert.equal(x.o.material,x.mat);assert.deepEqual({...x.md},md({material:x.mat}));}
 for(let l of lights){let muted=l.parent===west&&l.o.isPointLight&&Math.abs(l.o.position.y-3.11)<.00015&&[1.7,5.7].some(z=>Math.abs(l.o.position.z-z)<.00015);assert.equal(l.o.intensity,a.canopy.baked.enabled&&muted?0:l.intensity);assert.equal(l.o.parent,l.parent);}
 if(variant==='combined'&&mode==='night'){assert.deepEqual(support1749(),supports);assert.deepEqual(terminalRoot(),terminal);assert.deepEqual(connectorRoot(),connector)}
 results.push(a);
}
assert.throws(()=>api.setVariant('not-a-mode'),/Invalid/);verifyOriginal();api.dispose();verifyOriginal();
const report={rootCommit:'c4383f2a1f55fc887cb9eaf9626d757b7131567a',deckY,nominalDifference:deckY+.13,rootY,sourceMeshes:meshes.length,sourceLights:lights.length,sourceNodes:originalNodes.length,support1749:{probes:supports.length,baselineFloorMisses:supports.filter(x=>!x).length,exact:true},nativeRootTerminal:{probes:terminal.rows.length,failed:terminal.fail,maxFloorOffset:terminal.maxFloorOffset,exact:true},nativeRootConnector:{probes:connector.rows.length,failed:connector.fail,maxFloorOffset:connector.maxFloorOffset,centerSeamM:connector.centerSeamM,heightSeamM:connector.heightSeamM,exact:true},openLaneClearanceRays:clear,rawAudit,results,exactBaselineRestored:true,sourceScope:'V50 native root ground with mirror allocation excluded (unchanged floor source), F03B connector, contemporary F04 vessel and F05 nominal routes; no actual browser or full city renderer.'};
fs.writeFileSync('../terminal-entry-v50-native.report.json',JSON.stringify(report,null,2));console.log('PASS',report.support1749,report.nativeRootTerminal,report.nativeRootConnector,report.openLaneClearanceRays);
