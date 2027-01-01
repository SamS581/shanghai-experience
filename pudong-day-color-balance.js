// Source-grounded daytime appearance balance on actual native material groups.
// Only per-channel local gains, not source photo pixels or measured albedo.
// The geotagged reference fits this candidate, so test new views independently.
import * as T from 'three';
import measured from './reference/pudong-day-appearance.json';
const groups=[
 ['Limestone','IFC photographic upper glass trial.002','Blue metal','Dome ribs'],
 ['BOC upper glazing','BOC steel','BOC silver'],
 ['BOCOM steel glass','BOCOM silver ribs'],[],
 ['IFC photographic upper glass trial'],
 ['Shanghai Tower parametric curtain wall','Shanghai Tower 144-panel architectural glazing'],
 ['SWFC blue silver glass','SWFC recessed mullions'],
 ['Jin Mao stainless steel','Crown silver'],
 ['Aurora curved gold glass','Aurora shadow return'],
 ['East corner silver glazing'],
 ['Mirae curved glass upper trial'],['River hotel bays']
];
export function applyDayColorBalance(m,name,phase){
 const i=groups.findIndex(row=>row.includes(name))+1,fit=measured.groups[i];if(!fit)return m;
 const hook=m.onBeforeCompile,cache=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=(sh,renderer)=>{
  hook.call(m,sh,renderer);
  sh.uniforms.dayBalancePhase=phase;sh.uniforms.dayBalanceGain={value:new T.Vector3(...fit.gain)};sh.uniforms.dayBalanceGroup={value:i};
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vDayBalanceW;').replace('#include <project_vertex>','#include <project_vertex>\nvDayBalanceW=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vDayBalanceW;uniform vec3 dayBalanceGain;uniform float dayBalancePhase,dayBalanceGroup;').replace('#include <opaque_fragment>',`
  vec2 enDay=vec2(12.550708-vDayBalanceW.x,-452.59435-vDayBalanceW.z);
  float balanceGate=1.;
  // The old batch contains a wide return material. Don't recolor unrelated
  // hinterland towers that happen to share it.
  if(dayBalanceGroup==9.)balanceGate=step(815.,enDay.x)*(1.-smoothstep(873.,885.,enDay.x))*step(302.,enDay.y)*(1.-step(400.,enDay.y));
  if(dayBalanceGroup==10.)balanceGate=step(868.,enDay.x)*(1.-step(980.,enDay.x))*step(320.,enDay.y)*(1.-step(485.,enDay.y));
  float dayMix=(1.-smoothstep(.38,.82,dayBalancePhase))*balanceGate;
  outgoingLight*=mix(vec3(1.),dayBalanceGain,dayMix);
  #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=> (cache?cache():'')+'-day-balance-v1-'+i;m.needsUpdate=true;return m;
}
