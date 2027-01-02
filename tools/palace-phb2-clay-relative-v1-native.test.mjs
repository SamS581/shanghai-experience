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
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:new T.Texture({width:192,height:52}),clay:new T.Texture({width:192,height:52}),normal:new T.Texture({width:192,height:52}),roughness:new T.Texture({width:192,height:52})}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true});scene.updateMatrixWorld(true);

import test from 'node:test';import assert from 'node:assert/strict';
import pins from '../reference/palace-survey-light-v85-pins.json' with {type:'json'};
import atlas from '../reference/palace-brick-v1-pins.json' with {type:'json'};
import pcf from '../reference/palace-ceramic-fascia-v1-assets.json' with {type:'json'};
import proof from '../reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
import {bindPalaceSurveyLightV80} from '../palace-survey-light-v80.js';
import {bindPalaceBrick,createMetricUV3} from '../palace-brick-v1.js';
import {attachSurveyCreamV79} from '../palace-survey-cream-v79.js';
import {attachSurveyCreamWarmPCW1} from '../palace-survey-cream-warm-v1.js';
import {bindPalaceCeramicFasciaV1,classifyFasciaPCF1,fasciaMaskPCF1} from '../palace-ceramic-fascia-v1.js';
const hash=(a)=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const bytes=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),image=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.texture);assert.equal(hash(image),pins.sha256);
const tex=new T.Texture({width:pins.width,height:pins.height});tex.channel=2;tex.colorSpace=T.NoColorSpace;
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const [cream,red,trim]=targets;const baked=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:tex,enabled:true});
const mk=(cs)=>{const a=new T.Texture({width:1024,height:1024});a.colorSpace=cs;return a;};const oldMaps={color:mk(T.SRGBColorSpace),normal:mk(T.NoColorSpace),roughness:mk(T.NoColorSpace)};const brick=await bindPalaceBrick({group,pins:atlas,targetPin:pins.target[0],textures:oldMaps,enabled:true}),contrast=attachSurveyCreamV79(group,{enabled:true}),warm=await attachSurveyCreamWarmPCW1(group,{enabled:true,mode:'dusk'});
const srcState=targets.map(o=>({o,g:o.geometry,m:o.material,hook:o.material.onBeforeCompile,key:o.material.customProgramCacheKey,attrs:Object.entries(o.geometry.attributes).map(([k,v])=>[k,v,hash(v.array)]),maps:[o.material.map,o.material.normalMap,o.material.roughnessMap],roughness:o.material.roughness,normalScale:o.material.normalScale.clone()}));
const beforeOthers=group.children.filter(o=>o.isMesh&&!targets.includes(o)).map(o=>[o,o.material,o.geometry,o.material.onBeforeCompile]);
const targetMaps={color:mk(T.SRGBColorSpace),normal:mk(T.NoColorSpace),roughness:mk(T.NoColorSpace)};const assetRoot=process.env.PCF1_ASSETS??'/tmp/dvb2/assets';for(const [k,q] of Object.entries(pcf.files)){const a=fs.readFileSync(assetRoot+'/'+q.file);assert.equal(hash(a),q.sha256);assert.equal(a.length,q.bytes)}


import {preparePalaceHeroExtensionV2,PHB2_DESIGN} from '../palace-hero-extension-v2.js';
import ex from '../reference/palace-hero-extension-v2.json' with {type:'json'};
const orig=group.children.slice(), geometry=targets.map(o=>o.geometry), states=targets.map(o=>Object.entries(o.geometry.attributes).map(([k,a])=>[k,a,hash(a.array)]));
const bind=await bindPalaceCeramicFasciaV1(group,targetMaps,{enabled:true});let api;
test('exact regular source spans, untouched four special bay groups and source receiver identity; new physical meshes unbaked',async()=>{api=await preparePalaceHeroExtensionV2(group,{enabled:false});const a=api.audit();assert(!a.enabled);assert.equal(a.stats.apertures,30);assert.equal(a.stats.bandCount,6);assert.equal(a.stats.courses,360);assert.equal(a.stats.pediments,7);assert.equal(a.stats.resolvedReliefs,2);assert(a.newGeometryUnbaked);assert.equal(a.source.regularBays.length,10);assert.deepEqual(a.source.specialsPreserved,[6,7,10,11]);console.log(JSON.stringify(a));if(process.env.PHB2_EXPORT){const dir=process.env.PHB2_EXPORT;fs.mkdirSync(dir,{recursive:true});let q=[];for(const [role,o] of [...api.selected.map((q,i)=>[['red','trim'][i]+'-retained',q.replacement]),...api.hero.children.map(o=>[o.name.replace('PHB2 ','')+'-new',o])]){const data={role};for(const [k,a] of Object.entries(o.geometry.attributes)){const ar=(k==='position'||k==='normal'||!a.normalized)?new Float32Array(a.array):Float32Array.from(a.array,x=>x/65535);const file=role+'-'+k+'.f32';fs.writeFileSync(dir+'/'+file,Buffer.from(ar.buffer,ar.byteOffset,ar.byteLength));data[k]={file,sha256:hash(ar),bytes:ar.byteLength,itemSize:a.itemSize};}q.push(data);}fs.writeFileSync(dir+'/audit.json',JSON.stringify({audit:a,geometry:q},null,2));}for(let i=0;i<targets.length;i++){assert.equal(targets[i].geometry,geometry[i]);for(const [k,v,h] of states[i]){assert.equal(targets[i].geometry.attributes[k],v);assert.equal(hash(v.array),h)}}});
test('all finite physical relief under native maximum, UV3 metric preserved and no placement inside source special runs',()=>{let max=0,min=Infinity,lo=Infinity,hi=-Infinity;for(const [role,g] of Object.entries(api.build.geoms)){const p=g.attributes.position,n=g.attributes.normal;assert(p.count%3===0&&p.array.every(Number.isFinite)&&n.array.every(Number.isFinite));for(let i=0;i<p.count;i++){const v=api.build.frame.local(new T.Vector3().fromBufferAttribute(p,i));max=Math.max(max,v[2]);min=Math.min(min,v[2]);lo=Math.min(lo,v[1]);hi=Math.max(hi,v[1]);assert(PHB2_DESIGN.runs.some(([a,b])=>v[0]>=a-.0002&&v[0]<=b+.0002));}if(role==='ceramic')assert.equal(g.attributes.uv3.count,p.count)}assert(max<=.5951&&min>=-.391&&lo>6.4&&hi<18.85);console.log({max,min,lo,hi});});
test('actual native aperture rays clear across ten regular bays; special geometry and turret edge/source band exact outside runs',()=>{const f=api.build.frame,ray=new T.Raycaster(),source=api.selected.map(q=>q.original),newObj=api.hero.children,ret=api.selected.map(q=>q.replacement),all=[targets[0],...source],allNew=[targets[0],...ret,...newObj];group.updateMatrixWorld(true);
 function hit(list,x,y){ray.set(f.toWorld(x,y,4),f.N.clone().negate());const q=ray.intersectObjects(list,false)[0];return q?{depth:4-q.distance,name:q.object.name}:null;}
 let apertureCount=0;for(const family of ex.families)for(const [lo,hi] of PHB2_DESIGN.rows){const center=hit(allNew,family.center,(lo+hi)/2);assert(!center||center.depth<-.4);apertureCount++;}
 const special=[35.07247494,38.08374804,53.14011355,57.39132263];let preserved=0,maxDelta=0;for(const x of special.flatMap(x=>[x-.6,x,x+.6]))for(const y of [8,10.35,12.5,14.6,17]){const u=hit(all,x,y),v=hit(allNew,x,y);assert.equal(!!u,!!v);if(u&&v){const d=Math.abs(u.depth-v.depth);maxDelta=Math.max(maxDelta,d);assert(d<.00015);}preserved++;}
 for(const x of ex.internalRegularPierAxes){const u=hit(all,x+.08,8),v=hit(allNew,x+.08,8);assert(u&&v&&u.depth-v.depth>.15);}
 for(const [a,b] of PHB2_DESIGN.runs){const x=(a+b)/2;const old=hit(all,x,10.8),nu=hit(allNew,x,10.8);assert(nu&&nu.depth>.25);}
 let endpointMax=0,endpoints=0,joinMax=0;
 for(const [a,b] of PHB2_DESIGN.runs)for(const edge of [a,b])for(const q of ex.clipOldBands){const y=(q.exactBounds[0][1]+q.exactBounds[1][1])/2,x=edge+(edge===a?.0005:-.0005),u=hit(all,x,y),v=hit(allNew,x,y);if(u&&v){endpointMax=Math.max(endpointMax,Math.abs(u.depth-v.depth));endpoints++;}}
 assert(endpoints>=30&&endpointMax<.002);
 for(const x of ex.internalRegularPierAxes)for(const y of [10.65,14.9]){const u=hit(allNew,x-.004,y),v=hit(allNew,x+.004,y);assert(u&&v);joinMax=Math.max(joinMax,Math.abs(u.depth-v.depth));}
 assert(joinMax<.002);console.log({apertureCount,preserved,maxDelta,endpoints,endpointMax,joinMax});});
import {preparePHB2ClayRelativeV1} from '../palace-phb2-clay-relative-v1.js';
test('PCR1 clay native source owner, exact map/geometry preservation, bounded color only, exact restore',async()=>{
 const clay=api.hero.children.find(o=>o.name==='PHB2 clay'),source=api.selected[1].original.material;
 const material=clay.material,geom=clay.geometry,alpha=material.color.clone(),sourceColor=source.color.clone(),maps=[material.map,material.normalMap,material.roughnessMap],other=api.hero.children.filter(o=>o!==clay).map(o=>[o,o.material.color.clone()]);
 const attr=Object.entries(geom.attributes).map(([k,v])=>[k,v,hash(v.array)]);
 const review=await preparePHB2ClayRelativeV1(api);assert.throws(()=>review.setEnabled(true),/PHB2 enabled/);
 api.setEnabled(true);const on=review.setEnabled(true);assert.deepEqual(on.multiplier,[.75,.90,1.00]);assert.deepEqual(material.color.toArray(),alpha.clone().multiply(new T.Color(.75,.90,1.)).toArray());assert.equal(on.triangles,63860);assert(on.oldMapIdentity&&on.sourceUnbaked);
 assert.equal(clay.geometry,geom);assert.equal(clay.material,material);for(const [k,v,h] of attr){assert.equal(geom.attributes[k],v);assert.equal(hash(v.array),h)}assert.deepEqual([material.map,material.normalMap,material.roughnessMap],maps);assert(source.color.equals(sourceColor));for(const [o,c] of other)assert(o.material.color.equals(c));
 review.setEnabled(false);assert(material.color.equals(alpha));review.setEnabled(true);assert(material.color.equals(alpha.clone().multiply(new T.Color(.75,.90,1.))));review.dispose();assert(material.color.equals(alpha));api.setEnabled(false);
 material.color.r+=.01;await assert.rejects(preparePHB2ClayRelativeV1(api),/tint mismatch/);material.color.copy(alpha);
 console.log(JSON.stringify({PCR1:on,geometryUnchanged:true,sourceOwnerUnchanged:true,exactReversible:true,sourceTintTamperRejected:true}));
});
test('exact off and dispose restores original source geometry and UVs',()=>{api.setEnabled(true);assert(api.hero.visible&&api.selected.every(q=>q.replacement.visible&&!q.original.visible));api.setEnabled(false);assert(!api.hero.visible&&api.selected.every(q=>!q.replacement.visible&&q.original.visible===q.originalVisible));api.dispose();assert.equal(group.children.length,orig.length);for(let i=0;i<targets.length;i++){assert.equal(targets[i].geometry,geometry[i]);for(const [k,v,h] of states[i]){assert.equal(targets[i].geometry.attributes[k],v);assert.equal(hash(v.array),h)}}bind.dispose();});

