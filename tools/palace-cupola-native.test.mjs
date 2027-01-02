/** Bake bounded low-frequency reflected radiance proxy from exact native V46
 * façade triangles, never photograph pixels. CPU orthographic nearest-surface
 * rasterization with actual geometry positions and native source materials.
 * Preserve source scene; analytic mood radiance is authored, not calibrated.
 */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};

const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);

import test from 'node:test';import assert from 'node:assert/strict';import {bindPalaceCupola} from '../palace-cupola-v1.js';
import {applyPalaceCornerPC1Core} from '../palace-corner-pc1.js';
applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});
const pins=JSON.parse(fs.readFileSync('reference/palace-cupola-v1-native-pins.json'));
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
test('exact source subset, physical arches, bounded source ratio and reversible replacement',async()=>{
 const original=group.children.map(o=>[o,o.geometry,o.material]);const initial=group.children.length;
 const bad=structuredClone(pins);bad.rows[0].positionSHA256='wrong';
 await assert.rejects(bindPalaceCupola({group,pins:bad}),/native shadow position changed/);assert.equal(group.children.length,initial);
 const A=await bindPalaceCupola({group,pins,brickTextures:Object.fromEntries(['color','normal','roughness'].map(s=>[s,new T.Texture({width:1024,height:1024})]))});assert(A.audit().baselineRestored);assert(A.audit().nonTargetsUnchanged);
 A.setEnabled(true);const a=A.audit();assert(a.nonTargetsUnchanged);assert.equal(a.suppressedNativeTriangles,1752);assert.equal(a.arches.length,8);assert(a.candidateDraws<12);assert(a.skirtRatio>.50&&a.skirtRatio<.57);assert(a.lanternRatio>.85&&a.lanternRatio<.92);
 for(const row of pins.rows.filter(x=>x.selectForReplacement)){let [o,orig,m]=original[row.i];assert.equal(o.material,m);assert.equal(orig.attributes.position.count-o.geometry.attributes.position.count,row.inside*3);assert.equal(hash(orig.attributes.position.array),row.positionSHA256);}
 const scene=A.group;scene.updateMatrixWorld(true);
 const c=new T.Vector3(...pins.centerWorld);
 let maxRad=0,minH=Infinity,maxH=-Infinity;for(const m of scene.children){const p=m.geometry.attributes.position;for(let i=0;i<p.count;i++){maxRad=Math.max(maxRad,Math.hypot(p.getX(i)-c.x,p.getZ(i)-c.z));minH=Math.min(minH,p.getY(i));maxH=Math.max(maxH,p.getY(i));}}
 assert(maxRad<3.01&&minH>28.69&&maxH<35.8);
 for(const h of a.arches){const mid=new T.Vector3(...h.center),n=new T.Vector3(...h.normal),r=new T.Raycaster();
  const ray=y=>{let origin=mid.clone().addScaledVector(n,2);origin.y=y;r.set(origin,n.clone().negate());return r.intersectObject(scene,true)};
  const centerHits=ray((h.lo+h.spring)*.5);assert(centerHits.length);const first=centerHits[0];assert(first.object.material.name.includes('glazing pane'),'first hit aperture '+first.object.material.name);
  const closed=ray(h.top+.34);assert(closed.length);assert(!closed[0].object.material.name.includes('pane'),'solid over arch');
 }
 A.setMode('day');assert(scene.children.find(x=>x.material.name.includes('interior pane')).material.emissiveIntensity===0);
 A.setMode('dusk');assert(scene.children.find(x=>x.material.name.includes('interior pane')).material.emissiveIntensity>0);
 A.setEnabled(false);assert(A.audit().baselineRestored);assert(original.every(([o,g,m])=>o.geometry===g&&o.material===m));
 console.log(JSON.stringify({candidateDraws:a.candidateDraws,candidateTriangles:a.candidateTriangles,suppressed:a.suppressedNativeTriangles,maxRad,minH,maxH,archRays:16,skirtRatio:a.skirtRatio,lanternRatio:a.lanternRatio}));
});
