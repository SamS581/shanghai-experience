// Early-blue-hour appearance study from numerical interior-region samples,
// not a projected image or a recovered radiometric light program. The dusk
// reference is elevated and of a different date/time; retain its provenance.
import * as T from 'three';
import measured from './reference/pudong-twilight-appearance.json';
const samples=measured.samples;
const tint=new T.Color();
export function setBlueHourSky(sky){
 const u=sky.material.uniforms;
 u.low.value.setRGB(...samples.lower_sky.linearApprox);
 u.mid.value.setRGB(...samples.mid_sky.linearApprox);
 u.zenith.value.setRGB(...samples.zenith.linearApprox);
 u.right.value.setRGB(...samples.far_sky.linearApprox);
}
// Stage-specific ranges preserve measured material/anatomical distinctions,
// while leaving night LED source charts and day materials unchanged.
export function attachBlueHourLights(m,sourceName,phase){
 const hook=m.onBeforeCompile,cache=m.customProgramCacheKey?.bind(m);
 const group=sourceName.startsWith('IFC photographic upper glass trial')?1:sourceName.startsWith('BOC')?2:0;
 m.onBeforeCompile=(sh,renderer)=>{
  hook.call(m,sh,renderer);sh.uniforms.blueHourPhase=phase;sh.uniforms.blueHourGroup={value:group};
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float blueHourPhase,blueHourGroup;');
  sh.fragmentShader=sh.fragmentShader.replace('totalEmissiveRadiance=emit*neonPhase;',`
  if(blueHourPhase>.5){
   vec3 signWarm=vec3(.39,.21,.08);
   vec3 baseDim=emit;
   if(s<.5){baseDim=vec3(0.);}
   else if(s<1.5){
      // Early evening Pearl: dark stone shaft and subdued burgundy spheres,
      // not the later night red light show. Small pale upper beacon.
      float ball=clamp(1.-smoothstep(19.,25.,abs(h-95.2))+1.-smoothstep(18.,23.,abs(h-273.)),0.,1.);
      float stripe=pow(max(0.,cos(h*.39)),16.);
      baseDim=vec3(.016,.006,.014)*ball+vec3(.085,.012,.030)*ball*stripe;
      baseDim+=vec3(.011,.013,.018)*(1.-ball);
      if(h>422.)baseDim+=vec3(.38,.31,.14)*smoothstep(425.,449.,h);
   }else if(s<2.5){baseDim=emit*.10+windowColor*win*step(.91,rr)*.24;}
   else if(s<3.5){
      // Blue glazed opposite faces retain muted warm evening sky reflection.
      vec3 n=normalize(vNeonNormal);
      float warm=pow(max(0.,dot(n,normalize(vec3(.86,.06,-.50)))),5.);
      baseDim=vec3(.009,.025,.040)*facade+vec3(.24,.18,.12)*warm*facade+emit*.055;
   }else if(s<4.5){
      float crown=smoothstep(360.,405.,h);
      baseDim=emit*.23+vec3(.25,.19,.12)*(.25+.75*crown)*facade;
   }else{
      // Most office and stone fronts remain subdued before the night program.
      baseDim=emit*.23+windowColor*win*step(.92,rr)*.17*facade;
      if(blueHourGroup==1.)baseDim=emit*.14+windowColor*win*step(.93,rr)*.24*facade;
      if(blueHourGroup==2.)baseDim+=signWarm*smoothstep(196.,222.,h)*facade*.47;
   }
   if(neonPanelCode==1.){
      // Source shows bright warm Aurora top band, dark gold lower body.
      float top=smoothstep(143.,170.,h);
      baseDim=emit*(.19+.57*top)+vec3(.26,.12,.026)*facade*(.14+.58*top);
   }else if(neonPanelCode==2.){
      baseDim=emit*.16+vec3(.025,.037,.033)*facade;
   }else if(neonPanelCode==3.){
      baseDim=emit*.23+signWarm*.10*facade;
   }else if(neonPanelCode==4.){
      vec2 en=vec2(12.550708-w.x,-452.59435-w.z);
      vec2 aa=vec2(967.3,341.8),bb=vec2(881.2,416.74),cc=vec2(925.3,465.38);
      float ta=clamp(dot(en-aa,bb-aa)/dot(bb-aa,bb-aa),0.,1.);
      float tb=clamp(dot(en-bb,cc-bb)/dot(cc-bb,cc-bb),0.,1.);
      float redFace=step(length(en-mix(bb,cc,tb)),length(en-mix(aa,bb,ta)));
      float within=1.-smoothstep(1.0,3.8,min(length(en-mix(aa,bb,ta)),length(en-mix(bb,cc,tb))));
      float roof=smoothstep(133.,150.,h);
      baseDim=mix(baseDim,emit*(mix(.38,.83,redFace)+.15*roof),within);
   }
   emit=baseDim;
  }
  totalEmissiveRadiance=emit*neonPhase;`);
 };
 m.customProgramCacheKey=()=> (cache?cache():'')+'-bluehour-v1-'+group;m.needsUpdate=true;return m;
}
export function attachBlueHourShanghaiTower(m,phase){
 const hook=m.onBeforeCompile,cache=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=(sh,renderer)=>{
  hook.call(m,sh,renderer);sh.uniforms.blueHourTower=phase;
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nuniform float blueHourTower;')
  .replace('float city=smoothstep(.06,.68,heroPhase);',`
    float city=smoothstep(.06,.68,heroPhase);
    if(blueHourTower>.5) {
     neon*=.055;
     sky=mix(vec3(.026,.046,.065),vec3(.076,.101,.127),horizon);
     interior*=.70;
    }`);
 };
 m.customProgramCacheKey=()=> (cache?cache():'')+'-bluehour-tower-v1';m.needsUpdate=true;return m;
}
