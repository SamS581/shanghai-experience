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
const out=process.argv[2];if(!out)throw Error('usage output folder');fs.mkdirSync(out,{recursive:true});
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);

import {toWorld} from '../bund-frame.js';
const cam=toWorld(-118.06163622111475,-128.04055570477962,1.538);
const A=src.peace.fromEN,B=src.peace.toEN;
const opts=[[.45,15],[.60,17],[.78,15],[.85,15],[.95,15]];
let ans=[];
for(let [f,h] of opts){const v=toWorld(A[0]+f*(B[0]-A[0]),A[1]+f*(B[1]-A[1]),h),dx=v[0]-cam[0],dy=v[1]-cam[1],dz=v[2]-cam[2],heading=Math.atan2(-dx,dz)*180/Math.PI,pitch=Math.atan2(dy,Math.hypot(dx,dz))*180/Math.PI;
const c=new T.PerspectiveCamera(51,640/410,.08,2600);c.position.set(...cam);c.lookAt(...v);c.updateMatrixWorld(true);const ray=new T.Raycaster();let hits=0,total=0;
for(let y of [-.8,-.4,0,.4,.8])for(let x of [-.9,-.6,-.3,0,.3,.6,.9]){ray.setFromCamera(new T.Vector2(x,y),c);const q=ray.intersectObject(group,true)[0];const k=q?.object?.material?.customProgramCacheKey?.()||'';if(['hn1-wash-peace-0.70','hn1-wash-peace-0.84','hn1-wash-peace-0.45','hn1-wash-peace-0.52'].includes(k))hits++;total++}
ans.push({f,h,heading,pitch,hits,total});
}
console.log(JSON.stringify({cam,ans},null,2));
