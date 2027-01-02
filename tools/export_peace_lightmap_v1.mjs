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
const out=process.argv[2];if(!out)throw Error('usage output folder [--upper-only]');const upperOnly=process.argv.includes('--upper-only');fs.mkdirSync(out,{recursive:true});
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);

const e=src.peace,A=worldEN(...e.fromEN),B=worldEN(...e.toEN),up=new T.Vector3(0,1,0),U=B.clone().sub(A).normalize(),N=U.clone().cross(up),L=A.distanceTo(B),grade=group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='peace').grade;
const target=[],occluders=[],hash=a=>crypto.createHash('sha256').update(Buffer.from(a.buffer,a.byteOffset,a.byteLength)).digest('hex');
let start=0,occTris=0,targetTris=0;
function local(x,y,z){return [(x-A.x)*U.x+(z-A.z)*U.z,-((x-A.x)*N.x+(z-A.z)*N.z),y-grade];}
function normal(x,y,z){return [x*U.x+z*U.z,-(x*N.x+z*N.z),y];}
for(const [i,o] of group.children.entries()){
 if(!o.isMesh||Array.isArray(o.material)||o.geometry.index)continue;
 const m=o.material,k=m.customProgramCacheKey(),p=o.geometry.attributes.position.array,n=o.geometry.attributes.normal.array,isTarget=k.includes('hn1-wash-peace')&&(!upperOnly||['hn1-wash-peace-0.70','hn1-wash-peace-0.84','hn1-wash-peace-0.45','hn1-wash-peace-0.52'].includes(k));
 if(isTarget){
  if(m.lightMap||m.aoMap)throw Error('Existing lightmap/AO material binding, cannot override');const p2=new Float32Array(p.length),n2=new Float32Array(n.length);
  for(let j=0;j<p.length;j+=3){p2.set(local(p[j],p[j+1],p[j+2]),j);n2.set(normal(n[j],n[j+1],n[j+2]),j);}
  const pos='target-'+i+'.pos',nor='target-'+i+'.nor';fs.writeFileSync(path.join(out,pos),Buffer.from(p2.buffer));fs.writeFileSync(path.join(out,nor),Buffer.from(n2.buffer));
  target.push({i,key:k,vertices:p.length/3,triangles:p.length/9,start,sourcePositionSHA256:hash(p),sourceNormalSHA256:hash(n),sourceUVSHA256:hash(o.geometry.attributes.uv.array),sourceUV1SHA256:hash(o.geometry.attributes.uv1.array),localPositionFile:pos,localNormalFile:nor,localPositionSHA256:hash(p2),localNormalSHA256:hash(n2)});
  start+=p.length/3;targetTris+=p.length/9;
 } else {
  if(m.transparent||m.opacity<.95||m.userData.heritageMaterial==='shadow')continue;
  for(let j=0;j<p.length;j+=9){const tri=[];for(let v=0;v<3;v++)tri.push(local(p[j+v*3],p[j+v*3+1],p[j+v*3+2]));
   const xs=tri.map(t=>t[0]),ys=tri.map(t=>t[1]),zs=tri.map(t=>t[2]);
   if(Math.max(...xs)<-.5||Math.min(...xs)>L+.5||Math.max(...ys)<-3.1||Math.min(...ys)>3.1||Math.max(...zs)<-.3||Math.min(...zs)>42)continue;occluders.push(...tri.flat());occTris++;
  }
 }
}
const occ=new Float32Array(occluders);fs.writeFileSync(path.join(out,'occluders.pos'),Buffer.from(occ.buffer));
const report={schema:1,source:'V46 independently reconstructed native exact heritage group, same source V42 and V47',sourceGeometry:'unchanged; no source photos used as material',scope:upperOnly?'four exact upper HR3 stone/trim/spandrel/recess materials':'all eight exact Peace stone materials',frame:{A:A.toArray(),U:U.toArray(),N:N.toArray(),L,grade,local:'x along facade, -y outward, z up'},target,counts:{targetMeshes:target.length,targetTris,targetVertices:start,occluderTris:occTris},occluders:{file:'occluders.pos',sha256:hash(occ)},limits:'Lighting rig not surveyed, source photograph observed actual localized wash; native occluders include exact opaque near-facade geometry only.'};
fs.writeFileSync(path.join(out,'native-source.json'),JSON.stringify(report,null,2));console.log(JSON.stringify(report.counts));
