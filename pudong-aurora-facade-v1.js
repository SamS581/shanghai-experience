// Optional Aurora physical gold/blue unitized facade on exact existing native
// positions, index and mapped silhouette. No photograph sampling.
import * as T from 'three';
import {fromWorld} from './bund-frame.js';
import native from './reference/native-aurora-v1.json' with {type:'json'};
import profile from './reference/aurora-facade-profile-v1.json' with {type:'json'};
const A=profile.authoredInferred,L=native.arcLengthM;
export const AURORA_SOURCE_MATERIAL='Aurora curved gold glass';
const sn=native.segments.map(q=>new T.Vector3(q.a[1]-q.b[1],0,q.b[0]-q.a[0]).normalize());
if(sn.some(n=>n.x<=0))throw Error('Aurora outward orientation invalid');
// Source is double-sided inward-wound; keep original winding and inward normals
// so built-in back-face correction yields exterior view normals.
const normals=native.ring.map((_,i)=>i===0?sn[0].clone():i===sn.length?sn.at(-1).clone():sn[i-1].clone().add(sn[i]).normalize());
export function auroraGeometry(mesh){
 const source=mesh.geometry,position=source.attributes.position;
 if(position.count!==28||source.index.count!==42)throw Error('Unexpected exact Aurora mesh topology');
 const g=source.clone(),arc=new Float32Array(position.count*2),smoothed=new Float32Array(position.count*3),normalMatrix=new T.Matrix3().getNormalMatrix(mesh.matrixWorld).invert(),v=new T.Vector3(),h0=native.exactNativeHeight[0],h1=native.exactNativeHeight[1];let worst=0;
 for(let i=0;i<position.count;i++){v.fromBufferAttribute(position,i).applyMatrix4(mesh.matrixWorld);const [e,s,y]=fromWorld(...v.toArray());const near=native.ring.map((q,j)=>[Math.hypot(e-q.native[0],s-q.native[1]),j]).sort((a,b)=>a[0]-b[0])[0];
  worst=Math.max(worst,near[0]);if(near[0]>2e-4||Math.min(Math.abs(y-h0),Math.abs(y-h1))>2e-4)throw Error('Aurora native corner mismatch');
  const j=near[1];arc[2*i]=j===native.segments.length?L:native.segments[j].arcFrom;arc[2*i+1]=y-h0;normals[j].clone().negate().applyMatrix3(normalMatrix).normalize().toArray(smoothed,3*i);
 }
 g.setAttribute('aAuroraMetric',new T.BufferAttribute(arc,2));g.setAttribute('normal',new T.BufferAttribute(smoothed,3));return {geometry:g,worstCornerErrorM:worst,arcLengthM:L,sourceTriangles:42/3};
}
export function auroraMaterial({phase,signMap=null,environmentMap=null,media=0,clock={value:0}}={}){
 if(!phase||!Number.isFinite(phase.value)||!Number.isFinite(clock.value))throw Error('Aurora needs weather phase and clock uniforms');
 if(signMap){signMap.colorSpace=T.NoColorSpace;signMap.wrapS=signMap.wrapT=T.ClampToEdgeWrapping;signMap.needsUpdate=true;}
 const m=new T.MeshPhysicalMaterial({color:0xffffff,roughness:.20,metalness:.22,clearcoat:.32,clearcoatRoughness:.17,ior:1.5,envMap:environmentMap,envMapIntensity:.7,emissive:0x000000,side:T.DoubleSide});
 m.name='Aurora physical coated glass V1';m.userData.auroraPhase=phase;m.userData.auroraClock=clock;m.userData.auroraMedia={value:T.MathUtils.clamp(media,0,1)};
 m.onBeforeCompile=(sh)=>{
  Object.assign(sh.uniforms,{auraPhase:phase,auraClock:clock,auraMedia:m.userData.auroraMedia,auraSign:{value:signMap},auraUseSign:{value:signMap?1:0},auraHasIbl:{value:environmentMap?1:0},auraArc:{value:L},auraFloor:{value:A.floorPitchM},auraBand:{value:A.blueBandDuty},auraPane:{value:A.paneWidthM},auraMediaLo:{value:A.mediaRangeM[0]},auraMediaHi:{value:A.mediaRangeM[1]},auraLedPitch:{value:A.mediaLinePitchM},auraLedDuty:{value:A.mediaDuty},auraMediaMargin:{value:A.mediaArcMarginEachFraction}});
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nattribute vec2 aAuroraMetric;varying vec2 vAuraMetric;varying vec3 vAuraWorld,vAuraNormal;')
  .replace('#include <project_vertex>','#include <project_vertex>\nvAuraMetric=aAuroraMetric;vAuraWorld=(modelMatrix*vec4(transformed,1.)).xyz;vAuraNormal=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>',`#include <common>
  varying vec2 vAuraMetric;varying vec3 vAuraWorld,vAuraNormal;
  uniform float auraPhase,auraClock,auraUseSign,auraMedia,auraHasIbl,auraArc,auraFloor,auraBand,auraPane,auraMediaLo,auraMediaHi,auraLedPitch,auraLedDuty,auraMediaMargin;
  uniform sampler2D auraSign;
  float av1Int(float x,float duty){return floor(x)*duty+clamp(fract(x)-.5+.5*duty,0.,duty);}
  float av1Period(float x,float duty){float aa=max(.0005,fwidth(x));return clamp((av1Int(x+aa*.5,duty)-av1Int(x-aa*.5,duty))/aa,0.,1.);}
  float av1Mask(float x,float lo,float hi,float a){return smoothstep(lo-a,lo+a,x)*(1.-smoothstep(hi-a,hi+a,x));}
  float av1Hash(vec2 q){return fract(sin(dot(q,vec2(12.9898,78.233)))*43758.5453);}
  `).replace('#include <color_fragment>',`#include <color_fragment>
  float av1U=vAuraMetric.x/auraArc,av1H=vAuraMetric.y;
  float av1Floor=(av1H-14.5)/auraFloor;
  float av1Blue=av1Period(av1Floor+.5,auraBand)*av1Mask(av1H,12.5,145.9,.26);
  // Two independently observed broad mechanical bands beneath the gold crown.
  // Material profile only: no surveyed depth or invented hollow interior.
  float av1Mech=max(av1Mask(av1H,145.5,149.5,.20),av1Mask(av1H,152.6,157.9,.24));
  float av1Opening=av1Mask(av1U,.29,.71,.009)*av1Mask(av1H,151.7,160.0,.22);
  float av1Pane=vAuraMetric.x/auraPane,av1Sub=av1H/(auraFloor/3.);
  float av1Seam=max(av1Period(av1Pane+.5,.017),av1Period(av1Sub+.5,.018));
  float av1Group=av1Hash(vec2(floor(av1Pane),floor(av1Sub)));
  vec3 av1Gold=mix(vec3(.145,.105,.035),vec3(.205,.174,.075),av1Group*.48+.26);
  vec3 av1Mat=mix(av1Gold,vec3(.070,.115,.155),av1Blue);
  av1Mat=mix(av1Mat,vec3(.027,.043,.053),max(av1Mech,av1Opening*.75));
  av1Mat=mix(av1Mat,vec3(.039,.032,.022),av1Seam*.73);
  // Source stone podium at bottom; no claimed exact architectural entries.
  float av1Pod=1.-smoothstep(11.9,13.2,av1H),av1PodBay=av1Period(vAuraMetric.x/5.6+.5,.09);
  av1Mat=mix(av1Mat,mix(vec3(.24,.182,.115),vec3(.105,.078,.052),av1PodBay*.56),av1Pod);
  vec2 av1SignUv=vec2((1.-av1U-.085)/.83,(av1H-160.8)/21.);
  float av1SignGate=av1Mask(av1SignUv.x,0.,1.,.003)*av1Mask(av1SignUv.y,0.,1.,.003)*auraUseSign;
  vec2 av1Stamp=texture2D(auraSign,clamp(av1SignUv,0.,1.)).rg*av1SignGate;
  float av1Sign=clamp(av1Stamp.x+av1Stamp.y*smoothstep(.35,.76,auraPhase),0.,1.);
  diffuseColor.rgb=mix(av1Mat,vec3(.23,.012,.014),av1Sign);
  `).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=mix(.17,.28,max(av1Blue,av1Mech));roughnessFactor=mix(roughnessFactor,.80,av1Pod);roughnessFactor=mix(roughnessFactor,.45,av1Sign);
  `).replace('#include <metalnessmap_fragment>',`#include <metalnessmap_fragment>
  metalnessFactor=mix(.39,.10,av1Blue);metalnessFactor=mix(metalnessFactor,.04,max(av1Mech,av1Pod));metalnessFactor=mix(metalnessFactor,.10,av1Sign);
  `).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  float av1Night=smoothstep(.24,.94,auraPhase);
  float av1MediaEnvelope=av1Mask(av1U,auraMediaMargin,1.-auraMediaMargin,.007)*av1Mask(av1H,auraMediaLo,auraMediaHi,.18);
  float av1Lines=av1Period((av1H-auraMediaLo)/auraLedPitch+.5,auraLedDuty);
  // Authored illustrative program over real physical horizontal emitter rails.
  // No copied LED video, arbitrary media outside contractor floor region.
  float av1Wave=.5+.5*sin(av1U*8.2+(av1H-80.)*.065-auraClock*.06);
  float av1Slow=.5+.5*sin(av1U*3.1-(av1H-80.)*.036+auraClock*.045);
  vec3 av1LineColor=mix(vec3(.12,.10,.95),vec3(.044,.54,.79),av1Wave*.7+av1Slow*.15);
  float av1WindowLight=step(.89,av1Hash(vec2(floor(av1Pane),floor(av1Floor))))*av1Blue*(1.-av1Seam);
  vec3 av1Windows=vec3(.21,.13,.055)*av1WindowLight*(1.-av1MediaEnvelope*auraMedia);
  totalEmissiveRadiance=av1Night*(av1Windows+vec3(1.38,.025,.014)*av1Sign+auraMedia*av1MediaEnvelope*(av1LineColor*av1Lines*.96+vec3(.008,.010,.034)));
  `).replace('#include <opaque_fragment>',`
  // Bounded view-dependent sky-only specular proxy if no explicit PMREM.
  // No fictitious reflected city photo; actual spatial IBL is preferred.
  vec3 av1N=normalize(vAuraNormal)*(gl_FrontFacing?1.:-1.),av1V=normalize(cameraPosition-vAuraWorld),av1R=reflect(-av1V,av1N);
  float av1Fres=.12+.88*pow(1.-clamp(abs(dot(av1N,av1V)),0.,1.),5.);
  float av1SkyWeight=smoothstep(-.40,.75,av1R.y);
  vec3 av1Sky=mix(vec3(.27,.29,.32),vec3(.13,.25,.43),av1SkyWeight);
  av1Sky=mix(av1Sky,vec3(.025,.037,.060),smoothstep(.10,.94,auraPhase));
  vec3 av1ReflectTint=mix(vec3(.51,.43,.15),vec3(.25,.39,.56),max(av1Blue,av1Mech));
  outgoingLight+=av1Sky*av1ReflectTint*(.58+av1Fres*.70)*(1.-av1Pod)*(1.-av1Sign)*(1.-auraHasIbl);
  #include <opaque_fragment>`);
 };
 m.customProgramCacheKey=()=> 'aurora-facade-v1-'+(signMap?1:0)+'-'+(environmentMap?1:0);return m;
}
export async function loadAuroraSignV1(url='./private-assets/aurora-authored-sign-v1.png'){const s=await new T.TextureLoader().loadAsync(url);if(s.image.width!==512||s.image.height!==256)throw Error('Aurora sign mask dimensions differ');return s;}
export function installAuroraFacadeV1(group,options){
 group.updateMatrixWorld(true);const target=[];group.traverse(o=>{if(o.isMesh&&o.material?.name===AURORA_SOURCE_MATERIAL)target.push(o);});if(target.length!==1)throw Error('Unexpected Aurora material scope '+target.length);
 const mesh=target[0],originalGeometry=mesh.geometry,originalMaterial=mesh.material,prep=auroraGeometry(mesh),material=auroraMaterial(options);
 const install=()=>{mesh.geometry=prep.geometry;mesh.material=material;};install();
 return {mesh,material,metrics:{sourceTriangles:prep.sourceTriangles,arcLengthM:prep.arcLengthM,worstCornerErrorM:prep.worstCornerErrorM,untargetedTriangles:native.untargetedTriangles,physicalSourceImageSamples:0,nominalFloorPitchM:A.floorPitchM,mediaAreaM2:L*(1-2*A.mediaArcMarginEachFraction)*(A.mediaRangeM[1]-A.mediaRangeM[0])},setEnabled(on){if(on)install();else{mesh.geometry=originalGeometry;mesh.material=originalMaterial;}},dispose(){mesh.geometry=originalGeometry;mesh.material=originalMaterial;prep.geometry.dispose();material.dispose();}};
}
