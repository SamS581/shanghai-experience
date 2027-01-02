/** Exact component provenance from native V76 builder's existing append hook. */
import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import pins from '../reference/palace-survey-light-v85-pins.json' with {type:'json'};
const out=process.argv[2];if(!out)throw Error('output JSON required');
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const A=worldEN(...src.palace.fromEN),B=worldEN(...src.palace.toEN),U=B.clone().sub(A).normalize(),N=U.clone().cross(new T.Vector3(0,1,0)),grade=profile.grade((src.palace.fromEN[1]+src.palace.toEN[1])/2);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}});
const hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex'),counts=new Map(),components=[];let globalIndex=0;
function hook(id,m,g){const start=counts.get(m)||0,p=g.attributes.position,n=g.attributes.normal;counts.set(m,start+p.count);if(id!==src.palace.id)return;const lo=[Infinity,Infinity,Infinity],hi=[-Infinity,-Infinity,-Infinity],q=new T.Vector3();for(let j=0;j<p.count;j++){q.fromBufferAttribute(p,j).sub(A);const v=[q.dot(U),q.y-grade,q.dot(N)];for(let i=0;i<3;i++){lo[i]=Math.min(lo[i],v[i]);hi[i]=Math.max(hi[i],v[i]);}}components.push({globalIndex:globalIndex++,m,id,start,count:p.count,lo,hi,positionSHA256:hash(p.array),normalSHA256:hash(n.array)});}
const group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true,buildingProofHook:hook});
const materials=[];for(const [i,o] of group.children.entries()){if(!o.isMesh)continue;const p=o.geometry.attributes.position.array,n=o.geometry.attributes.normal.array;let owned=components.filter(q=>q.m===o.material);if(!owned.length)continue;for(let q of owned){if(hash(p.subarray(q.start*3,(q.start+q.count)*3))!==q.positionSHA256||hash(n.subarray(q.start*3,(q.start+q.count)*3))!==q.normalSHA256)throw Error('Native component source span changed');q.meshIndex=i;q.key=o.material.customProgramCacheKey();delete q.m;}materials.push({i,key:o.material.customProgramCacheKey(),positionSHA256:hash(p),normalSHA256:hash(n),vertices:p.length/3,meshName:o.name,materialName:o.material.name});}
for(const p of pins.target){const c=materials.find(x=>x.key===p.key);if(!c||c.positionSHA256!==p.sourcePositionSHA256||c.normalSHA256!==p.sourceNormalSHA256)throw Error('V85 native source changed')}
const audit={frame:{A:A.toArray(),U:U.toArray(),N:N.toArray(),grade},count:components.length,materials,components};fs.writeFileSync(out,JSON.stringify(audit,null,2));console.log(JSON.stringify({components:components.length,materials:materials.length,grade,sourcePinCount:3}));
