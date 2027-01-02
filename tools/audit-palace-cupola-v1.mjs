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

import {applyPalaceCornerPC1Core} from '../palace-corner-pc1.js';
applyPalaceCornerPC1Core(group,{worldEN,grade:group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade});
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
const center=worldEN(-82.6,-118.5),grade=group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade;
const sourceExpected={shadow:28,bankStone:768,interior:96,curtain:96,glassDark:96,darkMetal:576,copper:64,terracotta:28};
const rows=[];let total=0;for(let i=0;i<group.children.length;i++){
 const o=group.children[i];if(!o.isMesh||o.geometry.index)continue;
 const g=o.geometry,p=g.attributes.position.array,idx=[];let adjacent=0,cross=0,minH=Infinity,maxH=-Infinity,maxRad=0;
 for(let j=0;j<p.length;j+=9){const h=[],r=[];for(let k=0;k<3;k++){h.push(p[j+k*3+1]-grade);r.push(Math.hypot(p[j+k*3]-center.x,p[j+k*3+2]-center.z));}
  if(Math.max(...h)<28.7-5e-5||Math.min(...r)>4.25)continue;
  const inside=h.every(x=>x>=28.7-5e-5)&&r.every(x=>x<=4.25);
  if(!inside){cross++;continue;}idx.push(j/9);minH=Math.min(minH,...h);maxH=Math.max(maxH,...h);maxRad=Math.max(maxRad,...r);
 }
 if(idx.length||cross){const material=o.material.userData.heritageMaterial??null,selection=Object.hasOwn(sourceExpected,material);
 if(selection&&(idx.length!==sourceExpected[material]||cross))throw Error('Native cupola exact material count changed '+material+': '+idx.length+' cross '+cross);
 if(selection)total+=idx.length;rows.push({i,material,selectForReplacement:selection,triangles:p.length/9,inside:idx.length,cross,minHeightM:isFinite(minH)?minH:null,maxHeightM:isFinite(maxH)?maxH:null,maxRadM:maxRad,positionSHA256:hash(p),normalSHA256:hash(g.attributes.normal.array),uvSHA256:g.attributes.uv?hash(g.attributes.uv.array):null,selectedTriIndicesSHA256:hash(new Uint32Array(idx))});}
}
if(total!==1752||rows.filter(r=>r.selectForReplacement).length!==8)throw Error('Unexpected exact fallback cupola count '+total);
const result={source:'Exact V57 native root Palace source including HN1 and PC1 exact core correction (before unrelated source light map binding), candidate classification only; no geometry changed.',centerEN:[-82.6,-118.5],centerWorld:center.toArray(),grade,radiusM:4.25,lowerHeightM:28.7,total,rows,limits:'The approved subset is eight exact fallback source material batches, with zero crossing triangles and count/hash pins. Roof and HN1 cream/creamBrick explicitly excluded; the broad cylinder alone is not safe. This report does not modify native geometry. Not a surveyed turret dimension.'};
console.log(JSON.stringify(result,null,2))
