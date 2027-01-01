// Atmosphere-aware source anchors on exact V9.2 physical geometry.
// Source-disjoint raw day numeric calibration. No source image texture.
// Designed for a linear intermediate composer; not direct display rendering.
import * as T from 'three';
import {bundFrame,toWorld} from './bund-frame.js';
import ring from './reference/pudong-mirae-native-ring-v9.json' with {type:'json'};
import {createMiraeHybridAppearance,validateMiraeHybridData,sourceRGBToRadiance} from './pudong-mirae-hybrid-v92.js';
const vector=p=>new T.Vector3(...p),center=ring.ring.reduce((v,p)=>v.add(vector(toWorld(...p.native,90))),new T.Vector3()).divideScalar(ring.ring.length);
const dayPos=vector(toWorld(...bundFrame.stations.reveal,1.65)),nightPos=vector(toWorld(...bundFrame.stations.ferry_midpoint,3.8));
const direction=p=>center.clone().sub(p).normalize();
export const miraeReferencePaths={day:{position:dayPos.toArray(),direction:direction(dayPos).toArray(),density:.00024,fogLinear:new T.Color(0x9eb7c9).toArray(),label:'mapped Bund reveal station; not source camera'},night:{position:nightPos.toArray(),direction:direction(nightPos).toArray(),density:.00020,fogLinear:new T.Color(0x493f3b).toArray(),label:'mapped ferry midpoint; unregistered night source geography proxy'}};
export function validateMiraeV93Data(data){
 const s=data?.summary;if(s?.schema!=='mirae-hybrid-v93-source-disjoint'||s.rawDayCalibrationOnly!==true||s.globalDayGain?.join(',')!=='1,1,1'||s.sourceDayTargetMedianRGB?.join(',')!=='80,94,101'||s.validationDaySourceExcludedSHA256!=='e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb'||s.priorPrivateSHA256!=='1c80cb298ecb91db59bf7e5103fc7566d37010842bcbba4c1743f1a8fa42ece0'||s.privateMeasurementRecordSHA256!=='5fdfa3bb345693ce3a8d3a07f1230a75aea78a14dd14841e82082a2b4bd8dd98')throw Error('Mirae V9.3 source-disjoint calibration provenance mismatch');
 validateMiraeHybridData({...data,summary:{...s,schema:'mirae-hybrid-v92-sampled-appearance'}});return data;
}
export async function loadMiraeV93Data(url='./private-assets/pudong-mirae-hybrid-v93.json'){const res=await fetch(url);if(!res.ok)throw Error('Missing private Mirae V9.3 source anchor sample asset');return validateMiraeV93Data(await res.json());}
export function createMiraeV93Appearance(data){validateMiraeV93Data(data);return createMiraeHybridAppearance({...data,summary:{...data.summary,schema:'mirae-hybrid-v92-sampled-appearance'}});}
export function referenceFogFraction(world,mode){const r=miraeReferencePaths[mode],d=Math.max(0,world.reduce((s,v,i)=>s+(v-r.position[i])*r.direction[i],0));return 1-Math.exp(-((r.density*d)**2));}
export function clearReferenceAnchor(rgb,world,mode,exposure=1.1){const r=miraeReferencePaths[mode],f=referenceFogFraction(world,mode),source=sourceRGBToRadiance(rgb,exposure);return source.map((q,i)=>Math.max(0,(q-r.fogLinear[i]*f)/Math.max(.15,1-f)));}
export function attachMiraeV93Appearance(material,phase,role,appearance){
 const hook=material.onBeforeCompile,prior=material.customProgramCacheKey?.bind(material),v3=q=>new T.Vector3(...q);
 material.onBeforeCompile=(sh,renderer)=>{hook.call(material,sh,renderer);Object.assign(sh.uniforms,{v93Phase:phase,v93Bright:{value:appearance.bright},v93Dark:{value:appearance.dark},v93Duty:{value:appearance.duty},v93DayRef:{value:dayPos},v93NightRef:{value:nightPos},v93DayDir:{value:direction(dayPos)},v93NightDir:{value:direction(nightPos)},v93DayFog:{value:v3(miraeReferencePaths.day.fogLinear)},v93NightFog:{value:v3(miraeReferencePaths.night.fogLinear)}});
 sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 aMiraeDay,aMiraeNight;attribute vec2 aMiraeWeight;varying vec3 vMiraeDay,vMiraeNight;varying vec2 vMiraeWeight;').replace('#include <project_vertex>','#include <project_vertex>\nvMiraeDay=aMiraeDay;vMiraeNight=aMiraeNight;vMiraeWeight=aMiraeWeight;');
 sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
 varying vec3 vMiraeDay,vMiraeNight;varying vec2 vMiraeWeight;
 uniform float v93Phase,v93Duty;uniform vec3 v93Bright,v93Dark,v93DayRef,v93NightRef,v93DayDir,v93NightDir,v93DayFog,v93NightFog;
 float v93Fog(float depth,float density){float d=max(0.,depth)*density;return 1.-exp(-d*d);}
 vec3 v93Unfog(vec3 anchor,vec3 fog,float f){return max(vec3(0.),(anchor-f*fog)/max(.15,1.-f));}
 float v93Led(float x,float duty){return floor(x)*duty+clamp(fract(x)-(.5-duty*.5),0.,duty);}
 // Physically directional, bounded relative reflection, normalized to the
 // same mapped reference direction. No uncalibrated absolute-light blend.
 float v93Reflection(vec3 n,vec3 v){float cosN=clamp(abs(dot(n,v)),0.,1.);float fres=.18+.82*pow(1.-cosN,5.);vec3 ray=reflect(-v,n);float sky=clamp(.65+.7*ray.y,0.,1.);return(.42+.58*sky)*(.60+.40*fres);}
 `);
 sh.fragmentShader=sh.fragmentShader.replace('#include <opaque_fragment>',`
 float dayPath=v93Fog(dot(mw-v93DayRef,v93DayDir),.00024),nightPath=v93Fog(dot(mw-v93NightRef,v93NightDir),.00020);
 vec3 dAnchor=v93Unfog(vMiraeDay,v93DayFog,dayPath),nAnchor=v93Unfog(vMiraeNight,v93NightFog,nightPath);
 vec3 n93=normalize(mn),view93=normalize(cameraPosition-mw),dayV=normalize(v93DayRef-mw),nightV=normalize(v93NightRef-mw);
 float dRelative=clamp(v93Reflection(n93,view93)/max(.05,v93Reflection(n93,dayV)),.80,1.20),nRelative=clamp(v93Reflection(n93,view93)/max(.05,v93Reflection(n93,nightV)),.86,1.14);
 // Confidence controls physical response, not re-introduction of the old
 // overbright absolute material. Unsupported observations are still priors.
 float weightDay=clamp(vMiraeWeight.x,.40,.88),weightNight=clamp(vMiraeWeight.y,.40,.88);
 dAnchor*=mix(1.,dRelative,${role==='glass'?'mix(.90,.55,weightDay)':'mix(.26,.12,weightDay)'});
 nAnchor*=mix(1.,nRelative,${role==='glass'?'mix(.65,.35,weightNight)':'mix(.20,.10,weightNight)'});
 ${role==='glass'?`// Real source gives occupancy and regional room color. Fine blind/ceiling
 // relief remains local and energy-neutral; do not generate new lit rooms.
 float v93x=fract(muv.x/2.1),v93y=fract((muv.y-32.5)/4.05);float v93Detail=(.91+.18*cos(v93x*17.4)*cos(v93x*17.4))*(.96+.08*smoothstep(.35,.8,v93y));nAnchor*=v93Detail;`:''}
 ${role==='media'?`float hx=muv.x/.83;float fw=max(.006,fwidth(hx));float duty=v93Duty;
 float cov=clamp((v93Led(hx+fw*.5,duty)-v93Led(hx-fw*.5,duty))/fw,0.,1.);
 nAnchor=mix(v93Unfog(v93Dark,v93NightFog,nightPath),v93Unfog(v93Bright,v93NightFog,nightPath),cov);`:''}
 float a=smoothstep(.24,.79,v93Phase);
 vec3 target=mix(dAnchor*mix(1.,.34,smoothstep(.0,.54,v93Phase)),nAnchor*mix(.24,1.,smoothstep(.20,.98,v93Phase)),a);
 // The source is not calibrated BRDF; show its fixed per-surface anchor
 // with only physically bounded directional/local relative radiance above.
 // Scene fog then applies once at the actual current viewer distance.
 outgoingLight=(vMiraeWeight.x+vMiraeWeight.y)>0.?target:outgoingLight;
 #include <opaque_fragment>`);
 };material.customProgramCacheKey=()=> (prior?prior():'mirae')+'-hybrid-appearance-v93-'+role;material.needsUpdate=true;return material;
}
