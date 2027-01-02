/** Exact engineering-bound native CC0 cream texture contrast. Independent of old baked light. */
import * as T from 'three';
import pin from './reference/palace-survey-v76-cream-pins.json' with {type:'json'};
const keys=[pin.target[0].key+':palace-brick-v1',pin.target[0].key+':palace-v80-survey-baked-irradiance:palace-brick-v1'],once=(s,k,v)=>{if(s.split(k).length!==2)throw Error('Survey cream source shader marker changed '+k);return s.replace(k,v);};
export function surveyCreamContrastV79(rgb,amount=.85){
 if(!rgb.every(v=>Number.isFinite(v)&&v>=0)||amount<0||amount>1)throw Error('Invalid authored contrast');
 const y=rgb[0]*.2126+rgb[1]*.7152+rgb[2]*.0722;if(y<=1e-8||!amount)return rgb.slice();const mapped=.34338046*Math.pow(Math.max(.02,y/.34338046),.62),f=1+amount*(T.MathUtils.clamp(mapped/y,.68,1.85)-1);return rgb.map(v=>v*f);
}
export function attachSurveyCreamV79(group,{amount=.85,enabled=false}={}){
 if(!Number.isFinite(amount)||amount<0||amount>1)throw Error('Invalid survey cream amount');
 const face=group.userData?.nanjingHotelAudit?.targetFaces?.find(t=>t.kind==='palace');if(!face?.engineeringSurveyV76)throw Error('V79 requires engineering source geometry');
 const list=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material)&&keys.includes(o.material.customProgramCacheKey()));
 if(list.length!==1||list[0].geometry.attributes.position.count!==pin.target[0].vertices||!list[0].geometry.attributes.uv3)throw Error('V79 requires exact new mapped cream source pin');
 const o=list[0],g=o.geometry,m=o.material,old=m.onBeforeCompile,prior=m.customProgramCacheKey,u={value:enabled?amount:0};
 function patch(sh){sh.uniforms.surveyCream79=u;sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nuniform float surveyCream79;');
  sh.fragmentShader=once(sh.fragmentShader,'#include <map_fragment>',`#include <map_fragment>
  if(surveyCream79>0.&&palaceBrickOn>.5){float y79=dot(diffuseColor.rgb,vec3(.2126,.7152,.0722));if(y79>1e-8)diffuseColor.rgb*=mix(1.,clamp(.34338046*pow(max(.02,y79/.34338046),.62)/y79,.68,1.85),surveyCream79);}`);
  sh.fragmentShader=once(sh.fragmentShader,'#include <normal_fragment_maps>',once(T.ShaderChunk.normal_fragment_maps,'mapN.xy *= normalScale;','mapN.xy *= normalScale;\n if(surveyCream79>0.&&palaceBrickOn>.5)mapN.xy*=mix(1.,.72,surveyCream79);'));
 }
 const test={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};old.call(m,test,null);if(!test.uniforms.palaceBrickOn)throw Error('Survey cream exact source map hook missing');patch(test);
 m.onBeforeCompile=function(sh,r){old.call(this,sh,r);patch(sh);};m.customProgramCacheKey=()=>prior.call(m)+':survey-cream-v79';m.needsUpdate=true;
 return {setEnabled(on){u.value=on?amount:0;return this.audit();},audit(){return {enabled:u.value>0,amount:u.value,geometryUnchanged:o.geometry===g&&o.material===m,sourceTriangles:g.attributes.position.count/3,metricSource:true,limits:'N11 source reference relative matte masonry contrast and CC0 metric source map; authored tonal/normal adjustment, not calibrated reflectance.'};},dispose(){m.onBeforeCompile=old;m.customProgramCacheKey=prior;m.needsUpdate=true;u.value=0;}};
}
