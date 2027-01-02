/** PCW1: V79 engineering cream response, source-relative material chroma
 * and independently bounded day-only color compensation. No photo pixels,
 * geometry/map/UV change or extra draw. Extend exact V79 hook; not a new
 * renderer, texture generator, measured reflectance or global white balance. */
import * as T from 'three';
import pin from './reference/palace-survey-v76-cream-pins.json' with {type:'json'};
import evidence from './reference/palace-survey-cream-warm-v1.json' with {type:'json'};
import {createMetricUV3} from './palace-brick-v1.js';
import atlasPin from './reference/palace-brick-v1-pins.json' with {type:'json'};
const KEY=pin.target[0].key+':palace-brick-v1:survey-cream-v79';
const BAKE80=pin.target[0].key+':palace-v80-survey-baked-irradiance:palace-brick-v1:survey-cream-v79';
const LUMA=[.2126,.7152,.0722],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),clamp=(x,l,h)=>Math.max(l,Math.min(h,x)),MODES=new Set(['day','dusk','night']);
const bounds=(v,l,h)=>Number.isFinite(v)&&v>=l&&v<=h;
const relative=evidence.relativeChromaticityTransfer,global=evidence.graniteApparentWhiteBalanceTransfer;
export function surveyCreamTintPCW1(compensation=0){
 if(!bounds(compensation,0,.75))throw Error('PCW1 invalid daylight compensation');
 const q=relative.map((x,i)=>x*Math.pow(global[i],compensation)),Y=dot(q,LUMA);
 return q.map(v=>v/Y);
}
export function surveyCreamResponsePCW1(rgb,{daylightCompensation=.5,mode='day',strength=1,contrastPower=.56,v79Amount=.85}={}){
 if(!MODES.has(mode)||!bounds(daylightCompensation,0,.75)||!bounds(strength,0,1)||!bounds(contrastPower,.50,.70)||!bounds(v79Amount,0,1)||rgb?.length!==3||!rgb.every(x=>Number.isFinite(x)&&x>=0&&x<=1))throw Error('PCW1 invalid material sample');
 const Y=dot(rgb,LUMA);if(Y<1e-8||v79Amount===0)return rgb.slice();
 const tint=surveyCreamTintPCW1(mode==='day'?daylightCompensation:0),q=rgb.map((v,i)=>v*tint[i]),qy=dot(q,LUMA),tinted=rgb.map((v,i)=>v*(1-strength)+q[i]*Y/Math.max(1e-8,qy)*strength);
 // Luminance contrast only; independently preserve hue and original median.
 const e=.62+strength*(contrastPower-.62),target=.34338046*Math.pow(Math.max(.02,Y/.34338046),e),f=1+v79Amount*(clamp(target/Y,.68,1.85)-1);
 return tinted.map(v=>clamp(v*f,0,1));
}
const once=(s,k,v)=>{if(s.split(k).length!==2)throw Error('PCW1 source shader marker mismatch '+k);return s.replace(k,v);};
async function hash(a){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('');}
const OLD_CONTRAST='.34338046*pow(max(.02,y79/.34338046),.62)';
const OLD_NORMAL='mapN.xy*=mix(1.,.72,surveyCream79);';
const TINT=`#include <map_fragment>
 if(pcw1On>.5&&pcw1Strength>0.&&surveyCream79>0.&&palaceBrickOn>.5){
   float pcw1Y=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));
   vec3 pcw1Color=diffuseColor.rgb*pcw1Tint;float pcw1NewY=dot(pcw1Color,vec3(.2126,.7152,.0722));
   if(pcw1Y>1e-8&&pcw1NewY>1e-8)diffuseColor.rgb=mix(diffuseColor.rgb,pcw1Color*pcw1Y/pcw1NewY,pcw1Strength);
 }`;
/** Install after exact V79 metric CC0 brick and SurveyCream79 hook. Existing
 * bake optional V80 key is accepted only if its independently verified
 * upstream Brick/V79 hook chain has already been installed. */
export async function attachSurveyCreamWarmPCW1(group,{enabled=false,mode='day',strength=1,daylightCompensation=.50,contrastPower=.56,normalResponse=.62}={}){
 if(!MODES.has(mode)||!bounds(strength,0,1)||!bounds(daylightCompensation,0,.75)||!bounds(contrastPower,.50,.70)||!bounds(normalResponse,.54,.78))throw Error('PCW1 invalid appearance parameters');
 const face=group?.userData?.nanjingHotelAudit?.targetFaces?.find(t=>t.kind==='palace');if(!face?.engineeringSurveyV76)throw Error('PCW1 requires exact engineering source geometry');
 const list=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)),matches=list.filter(o=>[KEY,BAKE80].includes(o.material.customProgramCacheKey()));
 if(matches.length!==1)throw Error('PCW1 source metric V79 material target count');
 const o=matches[0],g=o.geometry,m=o.material,p=pin.target[0],attr=g.attributes;
 if(g.index||attr.position.count!==p.vertices||!attr.uv3||attr.uv3.count!==p.vertices||list.filter(x=>x.material===m).length!==1)throw Error('PCW1 native source ownership');
 for(const [k,h] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256]])if(await hash(attr[k].array)!==h)throw Error('PCW1 exact engineering native source '+k+' mismatch');
 const newUV=createMetricUV3(g,atlasPin.periodM);
 if(await hash(newUV.attribute.array)!==await hash(attr.uv3.array))throw Error('PCW1 exact metric UV3 mismatch');
 function verifyActiveMaps(){if(!m.map?.isTexture||m.map.channel!==3||m.map.colorSpace!==T.SRGBColorSpace||!m.normalMap?.isTexture||m.normalMap.channel!==3||m.normalMap.colorSpace!==T.NoColorSpace||!m.roughnessMap?.isTexture||m.roughnessMap.channel!==3||m.roughnessMap.colorSpace!==T.NoColorSpace)throw Error('PCW1 exact active metric PBR map contract');for(const t of [m.map,m.normalMap,m.roughnessMap])if(t.image?.width!==atlasPin.width||t.image?.height!==atlasPin.height)throw Error('PCW1 exact map dimensions');}
 const old=m.onBeforeCompile,key=m.customProgramCacheKey;
 const state={value:0},sU={value:strength},cU={value:contrastPower},nU={value:normalResponse},tU={value:new T.Vector3()};
 let live=!!enabled,which=mode,comp=daylightCompensation,disposed=false,sourceMapU=null,sourceContrastU=null;
 function sync(){if(disposed)throw Error('PCW1 disposed');state.value=live&&sU.value>0?1:0;tU.value.fromArray(surveyCreamTintPCW1(which==='day'?comp:0));}
 function patch(sh){
  if(!sh.uniforms.surveyCream79||!sh.uniforms.palaceBrickOn)throw Error('PCW1 exact native V79 map/contrast hook missing');sourceMapU=sh.uniforms.palaceBrickOn;sourceContrastU=sh.uniforms.surveyCream79;if(sourceMapU.value>.5)verifyActiveMaps();
  Object.assign(sh.uniforms,{pcw1On:state,pcw1Strength:sU,pcw1Tint:tU,pcw1ContrastPower:cU,pcw1NormalResponse:nU});
  sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nuniform float pcw1On,pcw1Strength,pcw1ContrastPower,pcw1NormalResponse;uniform vec3 pcw1Tint;');
  sh.fragmentShader=once(sh.fragmentShader,'#include <map_fragment>',TINT);
  // Source V79 code remains exactly selected at off/zero. Avoid duplicate
  // contrast operation and duplicate normal relief modulation.
  sh.fragmentShader=once(sh.fragmentShader,OLD_CONTRAST,'.34338046*pow(max(.02,y79/.34338046),mix(.62,pcw1ContrastPower,pcw1On*pcw1Strength))');
  sh.fragmentShader=once(sh.fragmentShader,OLD_NORMAL,'mapN.xy*=mix(1.,mix(.72,pcw1NormalResponse,pcw1On*pcw1Strength),surveyCream79);');
 }
 const test={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};old.call(m,test,null);patch(test);
 m.onBeforeCompile=function(sh,renderer){old.call(this,sh,renderer);patch(sh);};m.customProgramCacheKey=function(){return key.call(this)+':palace-survey-cream-warm-pcw1';};m.needsUpdate=true;
 function audit(){return {enabled:live,active:state.value===1&&sourceMapU?.value>.5&&sourceContrastU?.value>0,requestedActive:state.value===1,sourceMetricActive:sourceMapU?.value>.5,sourceContrastActive:sourceContrastU?.value>0,mode:which,strength:sU.value,daylightCompensation:comp,appliedCompensation:which==='day'?comp:0,tintLinear:tU.value.toArray(),contrastPower:cU.value,normalResponse:nU.value,sourceTriangles:g.attributes.position.count/3,metricUVUnchanged:true,geometryUnchanged:o.geometry===g&&o.material===m,source:'N11 local cream/granite chromatic contrast and V79 actual class readout; partial day-only authored illumination compensation, not calibrated reflectance'};}
 sync();
 return {audit,setEnabled(v){live=!!v;sync();return audit();},setMode(v){if(!MODES.has(v))throw Error('PCW1 mode');which=v;sync();return audit();},setStrength(v){if(!bounds(v,0,1))throw Error('PCW1 strength');sU.value=v;sync();return audit();},setDaylightCompensation(v){if(!bounds(v,0,.75))throw Error('PCW1 daylight compensation');comp=v;sync();return audit();},setContrastPower(v){if(!bounds(v,.50,.70))throw Error('PCW1 contrast power');cU.value=v;return audit();},setNormalResponse(v){if(!bounds(v,.54,.78))throw Error('PCW1 normal response');nU.value=v;return audit();},dispose(){if(disposed)return;state.value=0;m.onBeforeCompile=old;m.customProgramCacheKey=key;m.needsUpdate=true;disposed=true;}};
}
