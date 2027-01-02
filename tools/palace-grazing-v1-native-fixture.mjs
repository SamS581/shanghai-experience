import fs from 'node:fs';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {boundedProfile} from '../joined-terrain.js';
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
import {bindPalaceUpperLight} from '../palace-upper-light-v2.js';
export async function makeFixture(bake=true){
 const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
 const scene=new T.Scene(),sample=()=>new T.DataTexture(new Uint8Array([128,128,128,255]),1,1),ctrl=preparePalaceV37({textures:{cream:sample(),clay:sample(),normal:sample(),roughness:sample()}}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,cleanTextures:{color:sample(),normal:sample(),roughness:sample()}}),group=createHeritage(scene,{bankRelief:true,customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory});scene.updateMatrixWorld(true);
 const pins=JSON.parse(fs.readFileSync('palace-light-v2-assets/palace-upper-light-pins.json')),targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const bytes=fs.readFileSync('palace-light-v2-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),tex=new T.Texture();tex.channel=2;tex.colorSpace=T.NoColorSpace;
 const bakeController=bake?await bindPalaceUpperLight({group,pins,uvBytes:ab,texture:tex}):null;
 const grade=group.userData.nanjingHotelAudit.targetFaces.find(r=>r.kind==='palace').grade,A=worldEN(...src.palace.fromEN,grade),B=worldEN(...src.palace.toEN,grade),u=B.clone().sub(A).normalize(),n=u.clone().cross(new T.Vector3(0,1,0)),basis=new T.Matrix4().makeBasis(u,new T.Vector3(0,1,0),n).setPosition(A),inv=basis.clone().invert();
 return {scene,controller,ctrl,group,targets,pins,bakeController,grade,A,u,n,basis,inv,tex};
}
if(process.argv[1]?.endsWith('palace-grazing-v1-native-fixture.mjs')){
 const f=await makeFixture(),list=[];let pp=[],nn=[],uv=[];const a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3(),norm=new T.Vector3(),cent=new T.Vector3();
 for(let role=0;role<3;role++){
  const m=f.targets[role],g=m.geometry,p=g.attributes.position,q=g.attributes.normal,t=g.attributes.uv2;let lo=0;for(let i=0;i<p.count;i+=3){a.fromBufferAttribute(p,i).applyMatrix4(f.inv);b.fromBufferAttribute(p,i+1).applyMatrix4(f.inv);c.fromBufferAttribute(p,i+2).applyMatrix4(f.inv);cent.copy(a).add(b).add(c).divideScalar(3);if(cent.x<0||cent.x>69.9678||cent.y<5.15||cent.y>28.7||Math.abs(cent.z)>1.0)continue;norm.fromBufferAttribute(q,i).transformDirection(f.inv);let area=b.clone().sub(a).cross(c.clone().sub(a)).length()*.5;if(area<1e-8)continue;const uv=[(t.getX(i)+t.getX(i+1)+t.getX(i+2))/3,(t.getY(i)+t.getY(i+1)+t.getY(i+2))/3];list.push([role,...cent.toArray(),...norm.toArray(),...uv,area]);}
 }
 fs.writeFileSync('native-material-centroids.json',JSON.stringify(list));console.log('native sample',f.grade,list.length);
 f.controller.dispose();
}
