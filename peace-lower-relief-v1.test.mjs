import {test} from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from './.slice-hn1/heritage-geometry-hn1.js';import {createPeaceHotelV42} from './peace-hotel-reflection-v42.js';import {preparePalaceV37} from './palace-surface-v39.js';import {customs13} from './.slice-c13/customs13.js';import {createStreetProfile} from './.slice-components-v6/heritage-street.js';import {boundedProfile} from './joined-terrain.js';import roadV6 from './.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};import {applyPalaceCornerPC1Core} from './palace-corner-pc1.js';
import pin from './reference/peace-retail-v86-pins.json' with {type:'json'};import {preparePeaceRetailV86} from './peace-retail-v86.js';
function setup(survey=false){const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
 const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:survey,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:survey});scene.updateMatrixWorld(true);applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});scene.updateMatrixWorld(true);return{scene,group};}
import {preparePeaceLowerReliefV1,peaceLowerReliefV1Calibration as C} from './peace-lower-relief-v1.js';
import {preparePeaceLowerGraniteV1,makePeaceLowerGraniteTextureV1,loadPeaceLowerGraniteV1} from './peace-lower-granite-v1.js';
import gp from './reference/peace-granite-relative-v1.json' with {type:'json'};
import bakePin from './reference/peace-upper-light-v4-pins.json' with {type:'json'};
import {bindPeaceUpperLight} from './peace-upper-light-v2.js';
const {scene,group}=setup(),ss=group.children.map(o=>({o,g:o.geometry,m:o.material})),route=JSON.stringify(group.userData.nanjingHotelAudit);
const p=preparePeaceLowerReliefV1({heritageGroup:group,parent:scene,worldEN});
const ray=new T.Raycaster(),F=p.F,V=(x,y,z)=>F.A.clone().addScaledVector(F.U,x).add(new T.Vector3(0,y,0)).addScaledVector(F.N,z);
function hit(x,y){scene.updateMatrixWorld(true);ray.set(V(x,y,10),F.N.clone().negate());return ray.intersectObjects([group,p.group],true).filter(h=>{for(let o=h.object;o;o=o.parent)if(!o.visible)return false;return true;}).map(h=>({z:F.local(h.point)[2],o:h.object}));}
function allRestored(){for(const s of ss){assert.equal(s.o.geometry,s.g);assert.equal(s.o.material,s.m);}assert.equal(JSON.stringify(group.userData.nanjingHotelAudit),route);}
const report={schema:1};
test('PLR1 exact native source partition, geometry preservation, and physical relief rays',()=>{
 allRestored();assert.equal(p.group.visible,false);
 const outside=[[24,7.84],[39,7.84],[91,7.84],[110,7.84],[55,6.45],[66,4.2],[65,8.4]];
 const q0=outside.map(([x,y])=>hit(x,y)[0]);const a=p.setEnabled(true);report.relief=a;try {
 assert.equal(a.sourceRemovedTriangles,2664);assert.equal(a.disks,26);assert.equal(a.drawsAdded,1);assert.ok(a.reliefTriangles>2664);assert.ok(a.reliefTriangles<35000,String(a.reliefTriangles));
 assert.ok(a.bounds[0][0]>43.3&&a.bounds[1][0]<86.36);assert.ok(a.bounds[0][1]>7.62&&a.bounds[1][1]<8.045);assert.ok(a.bounds[1][2]<=.535);
 let changed=0;for(const s of ss){assert.equal(s.o.material,s.m);if(s.o.geometry===s.g)continue;changed++;const g=s.o.geometry;for(const[k,v]of Object.entries(s.g.attributes))assert.equal(g.attributes[k],v);const idx=g.index.array;assert.ok(idx.length<s.g.attributes.position.count);assert.ok(idx.every((n,i)=>i===0||n>idx[i-1]));}assert.equal(changed,2);
 for(const [x,y]of outside.entries()){const h=hit(...y)[0];assert.equal(h?.o,q0[x]?.o);assert.equal(h?.z,q0[x]?.z);}
 const disks=C.diskPixels.map(px=>C.centerPortalM+(px-C.centerPortalPx)/C.pixelsPerM);for(const x of disks){let h=hit(x,C.centerHeightM)[0];assert.ok(h.o.name.includes('PLR1'),JSON.stringify({x,z:h.z}));assert.ok(h.z>.51&&h.z<.535);}
 const blank=hit(C.centerPortalM,C.centerHeightM)[0];assert.ok(!blank.o.name.includes('PLR1'));report.centralBlankDepth=blank.z;
 p.setEnabled(false);allRestored();p.setEnabled(true);p.setEnabled(false);allRestored();}finally{p.setEnabled(false);}
});
test('PLG1 source-only bounded texture and compile hooks restore exactly',async()=>{
 const file=process.env.PLG1_BYTES;assert.ok(file,'set PLG1_BYTES to private reproducible source asset');
 const bytes=new Uint8Array(fs.readFileSync(file));assert.equal(crypto.createHash('sha256').update(bytes).digest('hex'),gp.sha256);
 assert.ok(bytes.every(b=>b>=102&&b<=153));const tex=await loadPeaceLowerGraniteV1('private',async()=>({ok:true,redirected:false,arrayBuffer:async()=>bytes.buffer}));
 const bad=bytes.slice();bad[0]^=1;await assert.rejects(loadPeaceLowerGraniteV1('private',async()=>({ok:true,redirected:false,arrayBuffer:async()=>bad.buffer})),/checksum/);
 const rec=ss.filter(s=>['ffffff','f9f3e7'].includes(s.m?.color?.getHexString())&&s.m.customProgramCacheKey?.()==='hn1-wash-peace-0.67-hr2-macro-v1').map(s=>({m:s.m,hook:s.m.onBeforeCompile,key:s.m.customProgramCacheKey}));assert.equal(rec.length,2);
 const b=preparePeaceLowerGraniteV1({heritageGroup:group,texture:tex});
 const sh=()=>({uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\n#include <color_fragment>\n#include <lights_fragment_end>'});
 const before=rec.map(r=>{let s=sh();r.m.onBeforeCompile(s);return s.fragmentShader;});
 b.setEnabled(true);for(const r of rec){let s=sh();r.m.onBeforeCompile(s);assert.ok(s.fragmentShader.includes('uniform sampler2D plgRelative'));assert.ok(s.fragmentShader.includes('clamp(2.*plgR,.8,1.2)'));assert.equal(s.uniforms.plgRelative.value,tex);}
 assert.equal(b.audit().additionalDraws,0);assert.equal(b.audit().nativePBRShared,true);report.granite=b.audit();b.setEnabled(false);rec.forEach((r,i)=>{assert.equal(r.m.onBeforeCompile,r.hook);assert.equal(r.m.customProgramCacheKey,r.key);let s=sh();r.m.onBeforeCompile(s);assert.equal(s.fragmentShader,before[i]);});
 b.dispose();tex.dispose();allRestored();
});
test('PLR1 fails closed on changed source then restores original identity',()=>{let s=ss.find(s=>s.m?.color?.getHexString()==='d9cfbe'&&s.m.customProgramCacheKey?.()==='hn1-wash-peace-1.00');let prior=s.m.customProgramCacheKey;s.m.customProgramCacheKey=()=> 'wrong';assert.throws(()=>p.setEnabled(true),/ownership/);s.m.customProgramCacheKey=prior;allRestored();p.dispose();allRestored();assert.equal(scene.getObjectByName('PLR1 Peace Hotel source carved Deco frieze'),undefined);});
test('V76 exact selected source: existing Peace V4 bake + PRV86 active; identical ornament partition and reversible granite',async()=>{
 const {scene,group}=setup(true),sourceBefore=group.children.map(o=>({o,g:o.geometry,m:o.material})),bakeBytes=fs.readFileSync(process.env.PEACE_V4_UV??'peace-light-v4-assets/peace-upper-light-uv.u16');
 const bakeTex=new T.DataTexture(new Uint8Array([128,128,128,255]),1,1);bakeTex.channel=2;bakeTex.colorSpace=T.NoColorSpace;
 const bake=await bindPeaceUpperLight({group,pins:bakePin,uvBytes:bakeBytes.buffer.slice(bakeBytes.byteOffset,bakeBytes.byteOffset+bakeBytes.byteLength),texture:bakeTex,enabled:false});bake.setGain(96);bake.setEnabled(true);
 const retail=preparePeaceRetailV86({heritageGroup:group,parent:scene,worldEN,enabled:false});retail.setEnabled(true);
 const base=group.children.find(o=>o.isMesh&&o.material.color?.getHexString()==='b7afa0'&&o.material.customProgramCacheKey?.()==='hn1-wash-peace-0.72');assert.equal(base.geometry.attributes.position.count,4104);
 const original=base.geometry,before=group.children.map(o=>({o,g:o.geometry,m:o.material,hook:o.material?.onBeforeCompile}));
 const relief=preparePeaceLowerReliefV1({heritageGroup:group,parent:scene,worldEN,enabled:false});
 const tex=makePeaceLowerGraniteTextureV1(new Uint8Array(fs.readFileSync(process.env.PLG1_BYTES))),granite=preparePeaceLowerGraniteV1({heritageGroup:group,texture:tex});
 try{
  const a=relief.setEnabled(true);granite.setEnabled(true);assert.equal(a.sourceVariant,'survey-v76');assert.equal(a.sourceRemovedTriangles,2664);assert.equal(a.reliefTriangles,26312);
  assert.equal(base.geometry.index.array.length,4104-444*3);for(let i=0;i<base.geometry.index.count;i++)assert.equal(base.geometry.index.array[i],i<444*3?i:i+444*3);
  assert.equal(bake.audit().enabled,true);assert.equal(bake.audit().unchangedGeometry,true);assert.equal(retail.audit().enabled,true);
  assert.equal(granite.audit().nativePBRShared,true);
  granite.setEnabled(false);relief.setEnabled(false);
  for(const s of before){assert.equal(s.o.geometry,s.g);assert.equal(s.o.material,s.m);assert.equal(s.o.material?.onBeforeCompile,s.hook);}
  // Mutated position in target with unchanged geometry count/key must reject.
  const a0=original.attributes.position.array,i=444*9,old=a0[i];a0[i]+=.01;
  relief.dispose();assert.throws(()=>preparePeaceLowerReliefV1({heritageGroup:group,parent:scene,worldEN}),/partition changed/);a0[i]=old;
  report.surveySelected={bake:bake.audit(),retail:retail.audit(),relief:a,granite:granite.audit(),sameLocalFNV:'272f7323',v76PositionCount:4104};
 }finally{granite.dispose();relief.dispose();retail.dispose();tex.dispose();bakeTex.dispose();}
 for(const s of sourceBefore){assert.equal(s.o.geometry,s.g);assert.equal(s.o.material,s.m);}
});
process.on('exit',()=>{if(process.env.PLR1_REPORT)fs.writeFileSync(process.env.PLR1_REPORT,JSON.stringify(report,null,2));});
