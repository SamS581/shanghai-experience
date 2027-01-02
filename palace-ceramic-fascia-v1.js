/** PCF1 native physical material correction, exact V89 V76 geometry and V85 bake.
 * Ceramic wall facing and source-observed pale frieze inset on front middle
 * bands, source-relative terracotta albedo. No added lights, geometry,
 * photographic pixels, photo projection, global lighting or route edit. */
import * as T from 'three';
import p85 from './reference/palace-survey-light-v85-pins.json' with {type:'json'};
import pcf from './reference/palace-ceramic-fascia-v1-assets.json' with {type:'json'};
import evidence from './reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
import source from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import {palaceSurveyHeightV76,palaceSurveyPlanV76} from './palace-survey-v76.js';
import {createMetricUV3} from './palace-brick-v1.js';
import {toWorld} from './bund-frame.js';
const L=69.9678161728662,BANDS=[5.25,9.75,14.33,18.91,23.49,28.10],SELECTED=evidence.fascia.legacyMiddleBandsM;
const EXPECTED=[57264,57265,57480,57481,57696,57697,57912,57913,58128,58129,58344,58345],WARPED=BANDS.map(b=>[palaceSurveyHeightV76(b-.08).y,palaceSurveyHeightV76(b+.08).y]);
const plan=palaceSurveyPlanV76(L),axes=[0,...plan.bays.slice(1).map((b,i)=>(b.x+plan.bays[i].x)/2),L];
const exclude=[...plan.bays.map(b=>[b.x-b.w*.5-.28,b.x+b.w*.5+.28]),...axes.map(x=>[x-.275,x+.275])];
const FIXED_ORIGIN=new T.Vector3(98.48070808333019,0,-333.13434999993893),SM=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u)};
const CKEY=p85.target[0].key+':palace-v80-survey-baked-irradiance:palace-brick-v1:survey-cream-v79:palace-survey-cream-warm-pcw1',TKEY=p85.target[2].key+':palace-v80-survey-baked-irradiance';
const sha=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');const hash=a=>sha(a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength));
const once=(s,k,v)=>{if(s.split(k).length!==2)throw Error('PCF1 exact shader source marker '+k.slice(0,80));return s.replace(k,v)};
const fmt=v=>v.toFixed(7), close=(a,b,e=.0004)=>Math.abs(a-b)<e;
export function fasciaMaskPCF1(x){if(!Number.isFinite(x))throw Error('PCF1 nonfinite coordinate');let q=SM(.02,.08,x)*(1-SM(L-.08,L-.02,x));for(const [a,b] of exclude)q=Math.min(q,1-SM(a-.02,a+.02,x)*(1-SM(b-.02,b+.02,x)));return Math.max(0,Math.min(1,q));}
function frame(group){const f=group?.userData?.nanjingHotelAudit?.targetFaces?.find(t=>t.kind==='palace');if(!f?.engineeringSurveyV76||f.upperBays!==14||!close(f.length,L,1e-6)||!Number.isFinite(f.grade))throw Error('PCF1 exact V76 frame required');
 const A=new T.Vector3(...toWorld(...source.palace.fromEN,f.grade)),B=new T.Vector3(...toWorld(...source.palace.toEN,f.grade)),U=B.clone().sub(A).normalize(),N=U.clone().cross(new T.Vector3(0,1,0));
 // Same deterministic positive-horizontal plane basis as the source UV3.
 const tileU=new T.Vector3(N.z,0,-N.x).normalize();if(Math.abs(tileU.x)>=Math.abs(tileU.z)?tileU.x<0:tileU.z<0)tileU.negate();return {A,U,N,tileU};}
export function classifyFasciaPCF1(group,g){
 const {A,U,N,tileU}=frame(group),p=g.attributes.position,n=g.attributes.normal;if(g.index||p.count!==p85.target[2].vertices||n.count!==p.count)throw Error('PCF1 exact source trim geometry required');const marker=new Uint8Array(p.count),hits=[],triangles=[];
 const xyz=new T.Vector3(),nn=new T.Vector3();
 for(let t=0;t<p.count/3;t++){
  const xs=[],ys=[],zs=[],ns=[];
  for(let k=0;k<3;k++){xyz.fromBufferAttribute(p,t*3+k).sub(A);xs.push(xyz.dot(U));ys.push(xyz.y);zs.push(xyz.dot(N));nn.fromBufferAttribute(n,t*3+k);ns.push(nn.dot(N));}
  if(Math.max(...xs)-Math.min(...xs)<69||!zs.every(z=>close(z,.49))||!ns.every(x=>x>.999))continue;
  const lo=Math.min(...ys),hi=Math.max(...ys),band=WARPED.findIndex(h=>close(lo,h[0])&&close(hi,h[1]));if(band<0)throw Error('PCF1 native full width fascia has unknown elevation');
  hits.push(t);if(SELECTED.includes(BANDS[band])){triangles.push({i:t,band:BANDS[band],lo,hi});marker.fill(1,t*3,t*3+3);}
 }
 if(JSON.stringify(hits)!==JSON.stringify(EXPECTED)||triangles.length!==8)throw Error('PCF1 exact native 12 fascia triangles changed');
 let maskLength=0;for(let i=0;i<Math.ceil(L/.002);i++)maskLength+=fasciaMaskPCF1((i+.5)*.002)*.002;
 const area=triangles.reduce((s,t)=>s+(t.hi-t.lo)*maskLength/2,0),maxArea=triangles.reduce((s,t)=>s+(t.hi-t.lo)*L/2,0);
 return {attribute:new T.Uint8BufferAttribute(marker,1,false),triangles,allBandFaces:hits,tileU,A,U,N,maskLength,area,maxArea};
}
const DECL=`\nuniform float pcf1TrimOn,pcf1FasciaOn;uniform vec3 pcf1TrimTint,pcf1TileU;uniform sampler2D pcf1Color,pcf1Normal,pcf1Rough;varying float vPcf1Band;varying vec2 vPcf1TileUV;
float pcf1FasciaMask(){if(pcf1FasciaOn<.5||vPcf1Band<.5)return 0.;float x=dot(hnWorld-hnOrigin,hnAxis);float q=smoothstep(.02,.08,x)*(1.-smoothstep(${fmt(L-.08)},${fmt(L-.02)},x));
 ${exclude.map(([a,b])=>`q=min(q,1.-smoothstep(${fmt(a-.02)},${fmt(a+.02)},x)*(1.-smoothstep(${fmt(b-.02)},${fmt(b+.02)},x)));`).join('\n')}
 return clamp(q,0.,1.);
}`;
function trimPatch(sh,uniforms){Object.assign(sh.uniforms,uniforms);
 sh.vertexShader=once(sh.vertexShader,'#include <common>','#include <common>\nattribute float pcf1Band;varying float vPcf1Band;varying vec2 vPcf1TileUV;uniform vec3 pcf1TileU;');
 sh.vertexShader=once(sh.vertexShader,'#include <project_vertex>',`#include <project_vertex>\nvec3 pcf1W=(modelMatrix*vec4(transformed,1.)).xyz-vec3(${FIXED_ORIGIN.toArray().map(fmt).join(',')});vPcf1Band=pcf1Band;vPcf1TileUV=vec2(dot(pcf1W,pcf1TileU)/.87,pcf1W.y/1.44);`);
 sh.fragmentShader=once(sh.fragmentShader,'void main() {',DECL+'\nvoid main() {');
 sh.fragmentShader=once(sh.fragmentShader,'#include <map_fragment>',`#include <map_fragment>\nif(pcf1TrimOn>.5||pcf1FasciaOn>.5){float pcf1m=pcf1FasciaMask();if(pcf1TrimOn>.5)diffuseColor.rgb*=pcf1TrimTint;if(pcf1m>0.)diffuseColor.rgb=mix(diffuseColor.rgb,texture2D(pcf1Color,vPcf1TileUV).rgb,pcf1m);}`);
 sh.fragmentShader=once(sh.fragmentShader,'#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>\nif(pcf1FasciaOn>.5&&vPcf1Band>.5){float pcf1r=pcf1FasciaMask();if(pcf1r>0.)roughnessFactor=mix(roughnessFactor,texture2D(pcf1Rough,vPcf1TileUV).g,pcf1r);}`);
 sh.fragmentShader=once(sh.fragmentShader,'#include <normal_fragment_maps>',`#include <normal_fragment_maps>\nif(pcf1FasciaOn>.5&&vPcf1Band>.5){float pcf1n=pcf1FasciaMask();if(pcf1n>0.){vec3 tileN=texture2D(pcf1Normal,vPcf1TileUV).xyz*2.-1.;vec3 u=normalize(mat3(viewMatrix)*pcf1TileU),v=normalize(mat3(viewMatrix)*vec3(0.,1.,0.));normal=normalize(mix(normal,normalize(mat3(u,v,nonPerturbedNormal)*tileN),pcf1n));}}`);
}
function creamPatch(sh,state){if(!sh.uniforms.palaceBrickOn||!sh.uniforms.surveyCream79||!sh.uniforms.pcw1On)throw Error('PCF1 requires source cream Brick/V79/PCW hooks');sh.uniforms.pcf1CreamOn=state;
 sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nuniform float pcf1CreamOn;');
 const v79='if(surveyCream79>0.&&palaceBrickOn>.5)';if(sh.fragmentShader.split(v79).length!==3)throw Error('PCF1 exact V79 duplicate hook mismatch');sh.fragmentShader=sh.fragmentShader.split(v79).join('if(surveyCream79>0.&&palaceBrickOn>.5&&pcf1CreamOn<.5)');
 const pcw='if(pcw1On>.5&&pcw1Strength>0.&&surveyCream79>0.&&palaceBrickOn>.5)';sh.fragmentShader=once(sh.fragmentShader,pcw,'if(pcw1On>.5&&pcw1Strength>0.&&surveyCream79>0.&&palaceBrickOn>.5&&pcf1CreamOn<.5)');
}
const makeShader=()=>({vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}});
const textureOK=(t,slot)=>t?.isTexture&&t.image?.width===pcf.width&&t.image?.height===pcf.height&&t.colorSpace===(slot==='color'?T.SRGBColorSpace:T.NoColorSpace);
export async function bindPalaceCeramicFasciaV1(group,textures,{enabled=false}={}){
 frame(group);const selected=[];
 for(const [role,key,i] of [['cream',CKEY,0],['trim',TKEY,2]]){
  const list=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&o.material.customProgramCacheKey()===key);if(list.length!==1)throw Error('PCF1 exact native '+role+' material owner');
  const o=list[0],g=o.geometry,m=o.material,p=p85.target[i];if(g.index||g.attributes.position.count!==p.vertices||group.children.filter(v=>v.isMesh&&v.material===m).length!==1||!g.attributes.uv2?.normalized||m.lightMap?.channel!==2||m.lightMap.image?.width!==p85.width||m.lightMap.image.height!==p85.height||m.lightMap.colorSpace!==T.NoColorSpace||Math.abs(m.lightMapIntensity-Math.PI*p85.gain*p85.decodeScale)>1e-8)throw Error('PCF1 exact V85 baked source required');
  for(const [a,h] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256],['uv2',evidence.nativeUV2SliceSHA[i]]])if(await hash(g.attributes[a].array)!==h)throw Error('PCF1 exact '+role+' source '+a+' changed');
  selected.push({role,o,g,m,old:m.onBeforeCompile,key:m.customProgramCacheKey});
 }
 const [cream,trim]=selected;if(!cream.g.attributes.uv3||trim.g.attributes.pcf1Band)throw Error('PCF1 exact metric UV3 and clean trim attribute required');const checkUV=createMetricUV3(cream.g,pcf.periodM);if(await hash(checkUV.attribute.array)!==await hash(cream.g.attributes.uv3.array))throw Error('PCF1 exact existing cream UV3 mismatch');
 const c=classifyFasciaPCF1(group,trim.g);for(const slot of ['color','normal','roughness'])if(!textureOK(textures[slot],slot))throw Error('PCF1 invalid exact texture '+slot);
 const maps=Object.fromEntries(Object.entries(textures).map(([k,t])=>{const x=t.clone();x.channel=3;x.wrapS=x.wrapT=T.RepeatWrapping;x.repeat.set(1,1);x.offset.set(0,0);x.rotation=0;x.anisotropy=8;x.needsUpdate=true;return [k,x]}));
 const creamOn={value:0},trimOn={value:0},fasciaOn={value:0},uniforms={pcf1TrimOn:trimOn,pcf1FasciaOn:fasciaOn,pcf1TrimTint:{value:new T.Vector3(...evidence.candidateTrimLinearMultiplier)},pcf1TileU:{value:c.tileU},pcf1Color:{value:maps.color},pcf1Normal:{value:maps.normal},pcf1Rough:{value:maps.roughness}};
 const sc=makeShader(),st=makeShader();cream.old.call(cream.m,sc,null);trim.old.call(trim.m,st,null);creamPatch(sc,creamOn);trimPatch(st,uniforms);const sourceBrick=sc.uniforms.palaceBrickOn;
 if(!trim.m.map?.isTexture||!trim.m.normalMap?.isTexture||!trim.m.roughnessMap?.isTexture||trim.m.map.image?.width!==192||trim.m.map.image.height!==52||!trim.m.color.equals(new T.Color(0xffeee2)))throw Error('PCF1 original physical clay material signature');
 trim.g.setAttribute('pcf1Band',c.attribute);
 cream.m.onBeforeCompile=function(sh,r){cream.old.call(this,sh,r);creamPatch(sh,creamOn)};cream.m.customProgramCacheKey=function(){return cream.key.call(this)+':pcf1-ceramic'};cream.m.needsUpdate=true;
 trim.m.onBeforeCompile=function(sh,r){trim.old.call(this,sh,r);trimPatch(sh,uniforms)};trim.m.customProgramCacheKey=function(){return trim.key.call(this)+':pcf1-fascia'};trim.m.needsUpdate=true;
 let live=false,disposed=false,saved=null,options={cream:true,trim:true,fascia:true};
 function enable(on){if(disposed)throw Error('PCF1 disposed');on=!!on;if(on===live)return audit();
  if(on){if(sourceBrick.value<.5)throw Error('PCF1 activate native metric brick first');
   if(options.cream){const m=cream.m;if(!textureOK(m.map,'color')||!textureOK(m.normalMap,'normal')||!textureOK(m.roughnessMap,'roughness')||[m.map,m.normalMap,m.roughnessMap].some(t=>t.channel!==3)||!m.color.equals(new T.Color(0xffffff))||Math.abs(m.normalScale.x-.53)>1e-7||Math.abs(m.normalScale.y-.53)>1e-7||Math.abs(m.roughness-.92)>1e-7)throw Error('PCF1 source metric material state changed');
    saved={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,normalScale:m.normalScale.clone(),roughness:m.roughness};m.map=maps.color;m.normalMap=maps.normal;m.roughnessMap=maps.roughness;m.normalScale.set(1,1);m.roughness=1;m.needsUpdate=true;}
   live=true;creamOn.value=options.cream?1:0;trimOn.value=options.trim?1:0;fasciaOn.value=options.fascia?1:0;
  }else{if(saved){const m=cream.m;if(m.map!==maps.color||m.normalMap!==maps.normal||m.roughnessMap!==maps.roughness)throw Error('PCF1 source material was externally changed while enabled');m.map=saved.map;m.normalMap=saved.normalMap;m.roughnessMap=saved.roughnessMap;m.normalScale.copy(saved.normalScale);m.roughness=saved.roughness;m.needsUpdate=true;saved=null;}live=false;creamOn.value=trimOn.value=fasciaOn.value=0;}
  return audit();}
 function audit(){return {enabled:live,options:{...options},sourceCreamTriangles:p85.target[0].vertices/3,sourceTrimTriangles:p85.target[2].vertices/3,selectedFasciaTriangles:c.triangles.map(q=>q.i),selectedFasciaAreaM2:c.area,maxFasciaBandAreaM2:c.maxArea,ceramicMaskLengthM:c.maskLength,sourceTextureShared:true,creamActive:creamOn.value===1,trimActive:trimOn.value===1,fasciaActive:fasciaOn.value===1,geometryOriginal:cream.o.geometry===cream.g&&trim.o.geometry===trim.g,source:'N11 source relative terracotta/cream pigments and pale tile frieze, existing exact V85 illumination, no added lights/geometry or measured BRDF'};}
 if(enabled)enable(true);return {audit,setEnabled:enable,setOptions(v){if(live)throw Error('Disable PCF1 before changing components');if(!v||['cream','trim','fascia'].some(k=>typeof v[k]!=='boolean'))throw Error('PCF1 invalid components');options={cream:v.cream,trim:v.trim,fascia:v.fascia};return audit()},dispose(){if(disposed)return;enable(false);for(const x of selected){x.m.onBeforeCompile=x.old;x.m.customProgramCacheKey=x.key;x.m.needsUpdate=true;}trim.g.deleteAttribute('pcf1Band');for(const t of Object.values(maps))t.dispose();disposed=true;}};
}
export async function preparePalaceCeramicFasciaV1(group,{path='./palace-ceramic-fascia-v1-assets',enabled=false}={}){
 const textures={};try{await Promise.all(Object.entries(pcf.files).map(async ([slot,v])=>{const url=new URL(path+'/'+v.file,location.href);if(url.origin!==location.origin)throw Error('PCF1 same-origin only');const res=await fetch(url,{redirect:'error'});if(!res.ok)throw Error('PCF1 source HTTP '+res.status);const bytes=await res.arrayBuffer();if(bytes.byteLength!==v.bytes||await sha(bytes)!==v.sha256)throw Error('PCF1 source texture hash '+slot);const local=URL.createObjectURL(new Blob([bytes],{type:'image/webp'}));try{const t=await new T.TextureLoader().loadAsync(local);t.colorSpace=slot==='color'?T.SRGBColorSpace:T.NoColorSpace;textures[slot]=t;}finally{URL.revokeObjectURL(local);}}));return await bindPalaceCeramicFasciaV1(group,textures,{enabled});}finally{for(const t of Object.values(textures))t.dispose();}}
