/** Exact native metric-source scene for independent Cycles look-development.
 * No browser, site-photo materials or generated hero geometry. Source textures
 * are referenced by SHA in owner-private export, not embedded in repository.
 */
import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import * as T from 'three';
import {createHeritage,worldEN} from '../.slice-hn1/heritage-geometry-hn1.js';
import {createPeaceHotelV42} from '../peace-hotel-reflection-v42.js';
import {preparePalaceV37} from '../palace-surface-v39.js';
import {customs13} from '../.slice-c13/customs13.js';
import {createStreetProfile} from '../.slice-components-v6/heritage-street.js';
import {createHeritageGround} from '../.slice-components-v6/heritage-ground.js';
import {boundedProfile} from '../joined-terrain.js';
import {addNanjingApproachV40} from '../nanjing-approach-v40.js';
import {bindPalaceSurveyLightV80} from '../palace-survey-light-v80.js';
import {bindPalaceBrick,createMetricUV3} from '../palace-brick-v1.js';
import {attachSurveyCreamV79} from '../palace-survey-cream-v79.js';
import {attachSurveyCreamWarmPCW1} from '../palace-survey-cream-warm-v1.js';
import {bindPalaceCeramicFasciaV1,classifyFasciaPCF1,fasciaMaskPCF1} from '../palace-ceramic-fascia-v1.js';
import pins from '../reference/palace-survey-light-v85-pins.json' with {type:'json'};
import brickPins from '../reference/palace-brick-v1-pins.json' with {type:'json'};
import pcfPins from '../reference/palace-ceramic-fascia-v1-assets.json' with {type:'json'};
import evidence from '../reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
import src from '../reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import roadV6 from '../.slice-components-v6/reference/bund-heritage-road-v3.json' with {type:'json'};
const [out,reportPath,pcfPath]=process.argv.slice(2);if(!out||!reportPath||!pcfPath)throw Error('usage output report.json PCF1 texture folder');fs.mkdirSync(out,{recursive:true});fs.mkdirSync(path.join(out,'assets'),{recursive:true});fs.mkdirSync(path.join(out,'geometry'),{recursive:true});
const sha=b=>crypto.createHash('sha256').update(b).digest('hex'),hash=a=>sha(Buffer.from(a.buffer,a.byteOffset,a.byteLength));
const imported=new Map(),missing=new Set();function tex(file,w=1,h=1){if(!fs.existsSync(file)){missing.add(file);return new T.Texture({width:w,height:h,sourcePath:null,missing:file});}const t=new T.Texture({width:w,height:h,sourcePath:file});return t;}
T.TextureLoader.prototype.load=function(file){return tex(file)};
const clean=Object.fromEntries(['color','normal','roughness'].map(k=>{const t=tex('hr2-materials/hr2-granite-'+k+'.png');t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return [k,t]}));
const pm=Object.fromEntries(['cream','clay','normal','roughness'].map(k=>{const t=tex('palace-v37-assets/'+k+'.webp',192,52);t.colorSpace=['cream','clay'].includes(k)?T.SRGBColorSpace:T.NoColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return [k,t]}));
const controls=JSON.parse(fs.readFileSync('private-assets/heritage-v6/v4-sources/street-controls.json','utf8')),v6Rows=roadV6.rows.filter(r=>r.slice(1).every(Number.isFinite)),profile=boundedProfile(createStreetProfile(controls,true,true),v6Rows);
const scene=new T.Scene(),ctrl=preparePalaceV37({textures:pm,cleanMineral:clean}),controller=createPeaceHotelV42({scene,useLocalProbe:false,palaceControl:ctrl,upperHR3:true,palaceRetailV41:true,cornerPC1:true,palaceSurveyV76:true,cleanTextures:clean}),group=createHeritage(scene,{texturePath:'./private-assets/heritage-v7/texture',bankRelief:true,bankStonePath:'./bank12-stone',customsStudy:customs13,detail:true,block3:true,frontage10:true,groundElevation:s=>profile.grade(s),nanjingHotelStudy:controller.factory,palaceSurveyV76:true});
const bytes=fs.readFileSync('palace-survey-light-v83-denoised-assets/'+pins.uv),ab=bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength),image='palace-survey-light-v83-denoised-assets/'+pins.texture;if(sha(fs.readFileSync(image))!==pins.sha256)throw Error('V85 image pin');const lt=tex(image,pins.width,pins.height);lt.channel=2;lt.colorSpace=T.NoColorSpace;
const targets=pins.target.map(p=>group.children.find(o=>o.isMesh&&o.material.customProgramCacheKey()===p.key));const [cream,red,trim]=targets;let baked=await bindPalaceSurveyLightV80({group,pins,uvBytes:ab,texture:lt,enabled:true});
const makeMaps=(path0,pin)=>Object.fromEntries(Object.entries(pin.files).map(([k,v])=>{const f=path.join(path0,v.file);if(sha(fs.readFileSync(f))!==v.sha256)throw Error('texture pin '+k);const t=tex(f,pin.width,pin.height);t.colorSpace=k==='color'?T.SRGBColorSpace:T.NoColorSpace;return [k,t]}));
await bindPalaceBrick({group,pins:brickPins,targetPin:pins.target[0],textures:makeMaps('palace-brick-v1-assets',brickPins),enabled:true});attachSurveyCreamV79(group,{enabled:true});await attachSurveyCreamWarmPCW1(group,{enabled:true,mode:'dusk'});
const pcfMaps=makeMaps(pcfPath,pcfPins),pcf=await bindPalaceCeramicFasciaV1(group,pcfMaps,{enabled:true});group.userData.setNanjingHotelMode('dusk');
const ground=createHeritageGround(scene,'./private-assets/heritage-v7/texture',{wet:false,block3:true,street:profile});scene.updateMatrixWorld(true);
const ray=new T.Raycaster(),down=new T.Vector3(0,-1,0);function floorAt(e,s){ray.set(worldEN(e,s,8),down);return ray.intersectObject(ground,true)[0]?.point.y;}const nanjing=addNanjingApproachV40(scene,ground,floorAt);nanjing.setMode('dusk');scene.updateMatrixWorld(true);
const report=JSON.parse(fs.readFileSync(reportPath));const view=report.frames.find(x=>x.name==='mid');if(!view||view.view.eyeHeight!==1.65||report.size.join(',')!=='640,410')throw Error('Mid195 source frame contract');const cam=new T.Vector3(...view.view.camera);
const A=worldEN(...src.palace.fromEN),B=worldEN(...src.palace.toEN),U=B.clone().sub(A).normalize(),N=U.clone().cross(new T.Vector3(0,1,0)),grade=group.userData.nanjingHotelAudit.targetFaces.find(t=>t.kind==='palace').grade;
const classif=classifyFasciaPCF1(group,trim.geometry);
const sourceNames=new Map(),materials=[],meshes=[],lights=[],origin=cam.clone().setY(0),MAX=120;
function packFile(f){if(!f||!fs.existsSync(f))return null;if(imported.has(f))return imported.get(f);const b=fs.readFileSync(f),h=sha(b),fn='assets/'+h+path.extname(f);fs.writeFileSync(path.join(out,fn),b);const o={file:fn,sha256:h,bytes:b.length,sourceBasename:path.basename(f)};imported.set(f,o);return o;}
function map(t){if(!t)return null; t.updateMatrix();return {...(packFile(t.image?.sourcePath)??{missing:t.image?.missing??'unavailable generated image'}),channel:t.channel??0,colorSpace:t.colorSpace,repeat:t.repeat.toArray(),offset:t.offset.toArray(),rotation:t.rotation,center:t.center.toArray(),wrap:[t.wrapS,t.wrapT],matrix:t.matrix.toArray()};}
function material(m){if(sourceNames.has(m.uuid))return sourceNames.get(m.uuid);const id=materials.length;sourceNames.set(m.uuid,id);const mats={id,label:m.name??'',key:m.customProgramCacheKey(),type:m.type,color:m.color?.toArray()??[1,1,1],roughness:m.roughness??1,metalness:m.metalness??0,opacity:m.opacity,transparent:m.transparent,alphaTest:m.alphaTest,depthWrite:m.depthWrite,side:m.side,emissive:m.emissive?.toArray()??[0,0,0],emissiveIntensity:m.emissiveIntensity??0,clearcoat:m.clearcoat??0,clearcoatRoughness:m.clearcoatRoughness??0,transmission:m.transmission??0,ior:m.ior??1.5,normalScale:m.normalScale?.toArray()??[1,1],maps:{}};for(const k of ['map','normalMap','roughnessMap','metalnessMap','emissiveMap','alphaMap','lightMap','aoMap'])mats.maps[k]=map(m[k]);materials.push(mats);return id;}
const P=new T.Vector3(),Q=new T.Vector3(),NM=new T.Matrix3();function world(p,ob){return p.applyMatrix4(ob.matrixWorld)}
// Include exact complete three Palace targets; near-context on actual source triangles
// within a generous camera-centred square for lighting/reflection. No resampling.
function addMesh(ob,tag){if(!ob.isMesh||!ob.visible||Array.isArray(ob.material)||!ob.geometry.attributes.position||!ob.material.visible||ob.material.isShaderMaterial)return;const g=ob.geometry,role=targets.includes(ob)?['cream','red','trim'][targets.indexOf(ob)]:null,attrs=g.attributes,idx=g.index?.array,vertices=idx?.length??attrs.position.count,selected=[];for(let i=0;i<vertices;i+=3){let loX=Infinity,hiX=-Infinity,loZ=Infinity,hiZ=-Infinity;for(let j=0;j<3;j++){P.fromBufferAttribute(attrs.position,idx?idx[i+j]:i+j).applyMatrix4(ob.matrixWorld);loX=Math.min(loX,P.x);hiX=Math.max(hiX,P.x);loZ=Math.min(loZ,P.z);hiZ=Math.max(hiZ,P.z);}if(role||(!(hiX<cam.x-MAX||loX>cam.x+MAX||hiZ<cam.z-MAX||loZ>cam.z+MAX)))selected.push(i)}
 if(!selected.length)return;NM.getNormalMatrix(ob.matrixWorld);
 const id=meshes.length,name='g'+id,verts=selected.length*3,positions=new Float32Array(verts*3),norms=new Float32Array(verts*3),uvs={};for(const k of ['uv','uv1','uv2','uv3'])if(attrs[k])uvs[k]=new Float32Array(verts*2);if(role==='trim'){uvs.fasciaMetric=new Float32Array(verts*2);uvs.fasciaMask=new Float32Array(verts*2);}
 for(let j=0;j<selected.length;j++)for(let v=0;v<3;v++){const q=j*3+v,i=idx?idx[selected[j]+v]:selected[j]+v;P.fromBufferAttribute(attrs.position,i).applyMatrix4(ob.matrixWorld);positions.set([P.x-origin.x,-(P.z-origin.z),P.y],q*3);if(attrs.normal){Q.fromBufferAttribute(attrs.normal,i).applyMatrix3(NM).normalize();norms.set([Q.x,-Q.z,Q.y],q*3);}
 for(const k of ['uv','uv1','uv2','uv3'])if(uvs[k])uvs[k].set([attrs[k].getX(i),attrs[k].getY(i)],q*2);
 if(role==='trim'){const local=P.clone().sub(new T.Vector3(98.48070808333019,0,-333.13434999993893));uvs.fasciaMetric.set([local.dot(classif.tileU)/pcfPins.periodM[0],local.y/pcfPins.periodM[1]],q*2);uvs.fasciaMask.set([P.clone().sub(A).dot(U)/classif.maskLength,classif.attribute.getX(i)],q*2);}}
 function write(k,a){const file='geometry/'+name+'-'+k+'.bin',buf=Buffer.from(a.buffer);fs.writeFileSync(path.join(out,file),buf);return {file,sha256:sha(buf),bytes:buf.length};}
 const data={id,name:ob.name||tag,tag,role,material:material(ob.material),triangles:selected.length,sourceTriangles:vertices/3,positions:write('position',positions),normals:write('normal',norms),uvs:{}};
 for(const [k,a] of Object.entries(uvs))data.uvs[k]=write(k,a);if(role)data.nativeSourcePin=pins.target[targets.indexOf(ob)];meshes.push(data);
}
group.traverse(o=>addMesh(o,'heritage'));ground.traverse(o=>addMesh(o,o===nanjing.floor?'nanjingFloor':'street'));nanjing.group.traverse(o=>{addMesh(o,'lightrow');if(o.isLight){const p=o.getWorldPosition(new T.Vector3());if(Math.hypot(p.x-cam.x,p.z-cam.z)<MAX)lights.push({name:o.name,type:o.type,pos:[p.x-origin.x,-(p.z-origin.z),p.y],color:o.color.toArray(),intensity:o.intensity,distance:o.distance,decay:o.decay,angle:o.angle,penumbra:o.penumbra,aim:o.target?(()=>{const q=o.target.getWorldPosition(new T.Vector3());return [q.x-origin.x,-(q.z-origin.z),q.y]})():null});}});
const hdr=packFile('private-assets/lighting-v30/derived/dusk-relative.hdr'),face=classif.attribute.array;
const mask=new Float32Array(4096);for(let i=0;i<mask.length;i++)mask[i]=fasciaMaskPCF1((i+.5)*A.distanceTo(B)/mask.length);const maskFile='geometry/fascia-weight.f32',maskBuf=Buffer.from(mask.buffer);fs.writeFileSync(path.join(out,maskFile),maskBuf);
const json={schema:1,sourceRoot:'a2e835baffa5b17f4d5d20556eae417d431e5f0c',PCF1:'acfddb6c4b8536bd61b49801c8906a11c6a153e7',camera:{sourceCamera:cam.toArray(),position:[0,0,cam.y],bearing:195,elevation:4,verticalFOV:51,size:report.size,eyeHeight:1.65,sourceFrameSHA:view.sha256},frame:{origin:origin.toArray(),A:A.toArray(),U:U.toArray(),N:N.toArray(),grade,L:A.distanceTo(B),conversion:'Three x,y,z -> Blender x,-z,y; subtract local horizontal camera origin'},scope:'Exact Palace targets and source heritage + native road + Nanjing floor/lamp triangles within source horizontal 120m camera square; no actors, no outer backdrop or shader replicas. Exact native camera.' ,sourceAudit:{pcf:pcf.audit(),bake:baked.audit(),missingTexturePaths:[...missing]},materials,meshes,lights,hdr,pcf1:{tint:evidence.candidateTrimLinearMultiplier,ceramic:Object.fromEntries(Object.entries(pcfMaps).map(([k,t])=>[k,map(t)])),mask:{file:maskFile,sha256:sha(maskBuf),bytes:maskBuf.length,scale:A.distanceTo(B)/classif.maskLength},selectedTriangles:classif.triangles.map(t=>t.i)}};
fs.writeFileSync(path.join(out,'scene.json'),JSON.stringify(json,null,2));console.log(JSON.stringify({meshes:meshes.length,triangles:meshes.reduce((a,b)=>a+b.triangles,0),palace:meshes.filter(m=>m.role).map(m=>[m.role,m.triangles]),materials:materials.length,assets:imported.size,lights:lights.length,missing:[...missing],assetBytes:[...imported.values()].reduce((a,b)=>a+b.bytes,0)}));
