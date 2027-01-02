// Source-supported C1 glazing/stone look development; no new photo pixels,
// no framebuffer pass, source globe silhouette and exact native chart basis.
import * as T from 'three';
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('C1 shader source token mismatch '+a.slice(0,50));return s.replace(a,b)};
export const C1_COMMON=`
varying vec3 c1WP;
uniform vec3 c1Centre;
uniform float c1Radius;
float c1Integral(float x,float w){float f=floor(x+w*.5);return f*w+min(w,x+w*.5-f);}
float c1Periodic(float x,float w,float fp){fp=max(.0001,fp);return clamp((c1Integral(x+fp*.5,w)-c1Integral(x-fp*.5,w))/fp,0.,1.);}
float c1Band(float h,float at,float halfW,float fp){fp=max(.0001,fp);return clamp((min(h+fp*.5,at+halfW)-max(h-fp*.5,at-halfW))/fp,0.,1.);}
`;
export const C1_OUT=`
 // Existing dc uses exact source-visible world-oriented chart. Use only
 // chromatic ratios, never the source baked luminous light/foreground.
 vec3 cN=normalize(gn), cV=normalize(cameraPosition-c1WP), cD=-cV;
 float cA=clamp(dot(cN,cV),0.,1.), cF=.04+.75*pow(1.-cA,5.);
 vec3 cR=reflect(cD,cN);
 float cSky=smoothstep(-.18,.40,cR.y);
 vec3 cDay=mix(vec3(.025,.037,.050),vec3(.24,.28,.32),cSky);
 vec3 cDusk=mix(vec3(.014,.022,.030),vec3(.095,.135,.178),cSky);
 vec3 cNight=mix(vec3(.004,.006,.010),vec3(.028,.033,.043),cSky);
 vec3 cEnv=mix(mix(cDay,cDusk,smoothstep(0.,.48,wfPhase)),cNight,smoothstep(.48,1.,wfPhase));
 float cValid=dc.a*smoothstep(.012,.036,dot(dc.rgb,vec3(.2126,.7152,.0722)));
 float cWarm=smoothstep(.82,1.55,dc.r/max(.008,dc.b));
 float cGreen=smoothstep(.93,1.38,dc.g/max(.008,dc.b))*(1.-cWarm);
 vec3 cTint=mix(vec3(.80,.91,.98),mix(mix(vec3(.80,.91,.98),vec3(.47,.86,.75),cGreen),vec3(1.,.72,.47),cWarm),cValid);
 vec3 cRef=cEnv*(cF+.12)*(vec3(.84,.9,.98)+.16*cTint);
 // View ray reaches a separate inferred inner curtain/stair/deck envelope.
 // Exact interior footprint unavailable: use bounded radius 72% of source
 // shell, no intersection above/below visible occupied volume. Not a survey.
 vec3 cq=c1WP-c1Centre;
 float ca=dot(cD.xz,cD.xz), cb=dot(cq.xz,cD.xz), cr=c1Radius*.72;
 float cc=dot(cq.xz,cq.xz)-cr*cr, cd=cb*cb-ca*cc;
 float ct=(-cb-sqrt(max(0.,cd)))/max(.000001,ca);
 vec3 ci=cq+cD*max(0.,ct);
 // Above final roof deck has no asserted inner stack. Restrict instead
 // to occupied lower/central volume; top remains dark/transmitted atrium.
 float cHit=step(.0001,ca)*step(0.,cd)*step(.03,ct)*step(ct,2.*c1Radius)*step(0.,cc)*step(cb,0.)*step(length(ci),c1Radius-.65)*step(10.9-c1Centre.y,ci.y)*step(ci.y,c1Radius*.50);
 float cH=ci.y, cFP=max(.05,fwidth(cH));
 float cRing=clamp(c1Band(cH,2.,.32,cFP)+c1Band(cH,-6.,.32,cFP),0.,1.);
 float cFloor=c1Periodic((cH+1.4)/4.2,.09,fwidth(cH/4.2));
 float cOcc=1.-cFloor*.7;
 vec3 cInside=mix(vec3(.042,.060,.076),vec3(.020,.030,.037),smoothstep(0.,.48,wfPhase));
 cInside=mix(cInside,vec3(.011,.015,.020),smoothstep(.48,1.,wfPhase));
 // Reference nighttime photo shows narrow white interior strips and
 // warm occupied bays; dusk only partial gradual lighting.
 float cLit=smoothstep(.26,1.,wfPhase);
 vec3 cRoom=cInside*cOcc+vec3(.075,.052,.025)*cLit*cOcc;
 cRoom+=vec3(.42,.46,.39)*cRing*cLit;
 vec3 cTr=mix(vec3(.018,.027,.035)*(1.-wfPhase*.7),cRoom,cHit)*cTint*(1.-cF)*(.52+.35*cA);
 // Preserve source sphere lat/lon panel rhythm, use footprint integration
 // to stop repeated subpixel grid sparkle. Silver steel, not black lines.
 float cMer=c1Periodic(lon*10.1859,.045,fwidth(lon*10.1859));
 float cLat=c1Periodic((lat+1.57)*12.1,.048,fwidth((lat+1.57)*12.1));
 float cRib=1.-(1.-cMer)*(1.-cLat);
 vec3 cMetal=cEnv*(.43+.4*cF)+vec3(.011,.013,.015);
 outgoingLight=mix(cRef+cTr,cMetal,cRib*.88);
`;
export function wrapGlobeC1(material,center,radius){
 const old=material.onBeforeCompile,key=material.customProgramCacheKey;
 let on=false,compiled=false;
 const wrapper=function(sh,r){old.call(this,sh,r);if(!sh.fragmentShader.includes('vec4 dc=wfChart')||!sh.fragmentShader.includes('vec3 photocol=mix(dayCol,nightCol,twilight)'))throw Error('C1 exact source globe shader changed');
  sh.uniforms.c1Centre={value:center};sh.uniforms.c1Radius={value:radius};
  sh.vertexShader=once(sh.vertexShader,'varying vec3 gn;','varying vec3 gn;\nvarying vec3 c1WP;');
  sh.vertexShader=once(sh.vertexShader,'gn=normalize(position);','gn=normalize(position);c1WP=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=once(sh.fragmentShader,'varying vec3 gn;','varying vec3 gn;'+C1_COMMON);
  sh.fragmentShader=once(sh.fragmentShader,'#include <opaque_fragment>',C1_OUT+'\n#include <opaque_fragment>');compiled=true;
 };
 const cache=function(){return key.call(material)+':physical-globe-C1';};
 return {setEnabled(v){v=!!v;if(v===on)return;if(v&&(material.onBeforeCompile!==old||material.customProgramCacheKey!==key))throw Error('C1 globe ownership changed');if(!v&&(material.onBeforeCompile!==wrapper||material.customProgramCacheKey!==cache))throw Error('C1 globe hook ownership changed');material.onBeforeCompile=v?wrapper:old;material.customProgramCacheKey=v?cache:key;on=v;material.needsUpdate=true;},audit(){return {on,compiled,restored:!on&&material.onBeforeCompile===old&&material.customProgramCacheKey===key}}};
}
export function wrapStoneC1(material,role,mood){
 const old=material.onBeforeCompile,key=material.customProgramCacheKey;let on=false,compiled=false;
 const wrapper=function(sh,r){old.call(this,sh,r);
 sh.uniforms.c1StoneMood=mood;sh.vertexShader=once(sh.vertexShader,'#include <common>','#include <common>\nvarying float c1StoneY;');
 sh.vertexShader=once(sh.vertexShader,'#include <project_vertex>','#include <project_vertex>\nc1StoneY=(modelMatrix*vec4(transformed,1.)).y;');
 sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\nvarying float c1StoneY;uniform float c1StoneMood;');
 // Relative source-inspired dark cream stone with lower white uplight and
 // restrained capital accent; no flat rose emissive blanket. Uncalibrated.
 const roleFactor=role==='pilaster'?1.0:role==='plinth'?.50:.22;
 sh.fragmentShader=once(sh.fragmentShader,'#include <emissivemap_fragment>',`#include <emissivemap_fragment>
 float c1U=.012+${roleFactor.toFixed(2)}*(.18*exp(-max(0.,c1StoneY-3.5)/6.7)+.042*exp(-abs(c1StoneY-28.)/1.8));
 totalEmissiveRadiance=vec3(.96,.95,.90)*c1U*smoothstep(.10,.95,c1StoneMood);`);compiled=true;
 };
 const cache=function(){return key.call(material)+':physical-white-stone-C1-'+role;};
 return {setEnabled(v){v=!!v;if(v===on)return;material.onBeforeCompile=v?wrapper:old;material.customProgramCacheKey=v?cache:key;on=v;material.needsUpdate=true;},audit(){return {on,compiled,restored:!on&&material.onBeforeCompile===old&&material.customProgramCacheKey===key}}};
}
export function innerGlobeHit(p,d,r,cy){const a=d.x*d.x+d.z*d.z,b=p.x*d.x+p.z*d.z,c=p.x*p.x+p.z*p.z-(r*.72)**2,disc=b*b-a*c;if(a<1e-4||disc<0||b>0||c<0)return null;const t=(-b-Math.sqrt(disc))/a,q=p.clone().addScaledVector(d,t);return t>=.03&&t<=2*r&&q.length()<=r-.65&&q.y>=10.9-cy&&q.y<=r*.50?{t,p:q}:null;}
