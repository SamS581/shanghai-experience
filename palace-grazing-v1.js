/** PGL1 optional source-conditioned physical incident-light redistribution
 * on exact Palace upper masonry, plus separately gated upper sky reflection.
 * No geometry/material maps, lightmap/UV or photo pixels replaced. */
import * as T from 'three';
import {hotelFacadePlan} from './nanjing-hotel-approach-v42.js';
import {toWorld} from './bund-frame.js';
import {invertSourceDisplayACES} from './west-dusk-palette-v66.js';
import source from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import evidence from './reference/palace-grazing-v1.json' with {type:'json'};
const L=evidence.currentFaceLengthM, BANDS=evidence.bandsM, roles=['cream','red','trim'];
const P=[{floor:.95,lift:1.5,ambient:.50,line:.78,point:1.05,rise:.17},{floor:.92,lift:4.2,ambient:.22,line:.65,point:3.8,rise:1.55},{floor:.72,lift:.60,ambient:.07,line:.38,point:.60,rise:.28}];
const MODES=new Set(['day','dusk','night']);
const LUMA=[.2126,.7152,.0722],dot=(a,b)=>a.reduce((s,v,i)=>s+v*b[i],0),clamp=(x,l,h)=>Math.min(h,Math.max(l,x)),smooth=(a,b,x)=>{const u=clamp((x-a)/(b-a),0,1);return u*u*(3-2*u);};
const norm=a=>Math.hypot(...a),W=(p,h=0)=>new T.Vector3(...toWorld(p[0],p[1],h));
const rawTint=[1,.70,.47],warm=rawTint.map(x=>x/dot(rawTint,LUMA));
const plan=hotelFacadePlan('palace',L),centers=plan.bays.map(b=>b.x);
const axes=[0,...centers.slice(1).map((x,i)=>(x+centers[i])*.5),L,...plan.bays.filter(b=>![6,7,10,11].includes(b.i)).flatMap(b=>[b.x-b.w*.5-.27,b.x+b.w*.5+.27])];
const axis=(x)=>axes.reduce((a,b)=>Math.abs(x-a)<=Math.abs(x-b)?a:b);
// Exact source-authored native upper aperture plan, including top pairs.
const open=[],rows=[[6.03,2.77],[10.61,2.82],[15.20,2.78],[20.01,2.68],[24.46,2.82]];
for(const [i,b] of plan.bays.entries())for(const [j,[lo,H]] of rows.entries()){
 if(j===4){const w=i===6||i===7?1.2:1.02;for(const k of [-1,1])open.push({x:b.x+k*w*.64,w,lo,hi:lo+H,shape:b.archPair?'arch':'rect'});}
 else open.push({x:b.x,w:b.w,lo,hi:lo+H,shape:'rect'});
}
export const PALACE_UPPER_OPENINGS=[];
for(const o of open){if(o.x-o.w/2<.10||o.x+o.w/2>L-.10||PALACE_UPPER_OPENINGS.some(v=>Math.abs(v.x-o.x)<(v.w+o.w)*.5+.04&&Math.max(v.lo,o.lo)<Math.min(v.hi,o.hi)))continue;PALACE_UPPER_OPENINGS.push(o);}
export function palaceApertureMargin(o,x,y){
 const r=o.w*.5;let m=Math.min(r-Math.abs(x-o.x),y-o.lo,o.hi-y);
 if(o.shape==='arch'&&y>o.hi-r)m=Math.min(m,r-Math.hypot(x-o.x,y-(o.hi-r)));
 return m;
}
function skyApertureGate(x,y,z,R,frame){
 const opening=PALACE_UPPER_OPENINGS.find(o=>palaceApertureMargin(o,x,y)>=-.00001);
 const den=R.dot(frame.n);if(!opening||den<=1e-5)return 0;
 // Conservative exit across the projected trim/reveal envelope, not just
 // the wall plane. Reject upward rays that meet the actual aperture edge.
 const t=(.40-z)/den;if(t<0)return 0;
 const m=palaceApertureMargin(opening,x+t*R.dot(frame.u),y+t*R.y);
 return smooth(.015,.10,m);
}

function one(d,aim,n){const r=Math.max(1e-5,norm(d)),u=d.map(v=>v/r);return {r,beam:smooth(.42,.93,dot(u,aim)),inc:Math.max(0,-dot(u,n))};}
export function palaceGrazingMask(x,y,z){return smooth(0,.12,x)*(1-smooth(L-.12,L,x))*smooth(5.25,5.50,y)*(1-smooth(28.55,28.80,y))*(1-smooth(.70,1.10,Math.abs(z)));}
export function palaceGrazingField(role,x,y,z,n){
 const k=typeof role==='number'?role:roles.indexOf(role);if(k<0||k>2)throw Error('PGL1 material role');
 if(![x,y,z,...n].every(Number.isFinite)||norm(n)<1e-6)throw Error('PGL1 invalid sample');
 n=n.map(v=>v/norm(n));const q=P[k],dx=x-axis(x),front=Math.max(0,n[2]),side=Math.abs(n[0]),bounce=Math.max(0,.84*front+.38*side);let line=0,point=0,rise=0,base=0;
 for(const h of BANDS){const dy=y-h,gate=smooth(-.14,.10,dy)*(1-smooth(4.05,4.55,dy));if(gate<=0)continue;
  const s=one([0,dy+.10,z-.68],[0,.82,-.572],n),t=one([dx,dy+.09,z-.70],[0,.964,-.266],n);
  line+=gate*Math.min(1.6,s.beam*s.inc/Math.sqrt(s.r*s.r+.16));
  point+=gate*Math.min(1.2,t.beam*t.inc/(t.r*t.r+.25));
  rise+=gate*Math.exp(-Math.max(0,dy)/3.2)*Math.exp(-((dx/.48)**2));
  base+=gate*Math.exp(-Math.max(0,dy)/2);
 }
 const incident=q.ambient*front*(.60+.40*Math.min(1,base))+q.line*line+q.point*point+q.rise*rise*bounce;
 return {mask:palaceGrazingMask(x,y,z),incident,base,line,point,rise,dx};
}
export function evaluatePalaceGrazingV1({role,x,y,z,normal,rawRGB,alpha=1,bakeGain=12,hnAmount=.74,enabled=true,gain=1}){
 if(!Number.isFinite(bakeGain)||bakeGain<0||!Number.isFinite(hnAmount)||hnAmount<0||!Number.isFinite(gain)||gain<0||gain>1.3||!rawRGB?.every(v=>Number.isFinite(v)&&v>=0))throw Error('PGL1 invalid irradiance sample');
 const q=P[typeof role==='number'?role:roles.indexOf(role)];if(!q)throw Error('PGL1 role invalid');
 const valid=smooth(.20,.80,alpha),bakeGate=valid*hnAmount*smooth(5.10,5.40,Math.max(0,y)),old=rawRGB.map(v=>v*bakeGain*.5*Math.PI*bakeGate);
 const Y=dot(old,LUMA),rawY=dot(rawRGB,LUMA),f=palaceGrazingField(role,x,y,z,normal),weight=enabled?f.mask*gain:0,scale=q.floor+q.lift/(1+Y/.50),vis=(.26+.74*smooth(0,.018,rawY))*valid;
 const candidate=old.map((v,i)=>v*(1+weight*(scale-1))+warm[i]*f.incident*hnAmount*vis*weight);
 return {...f,old,candidate,oldY:Y,candidateY:dot(candidate,LUMA),scale,vis,weight};
}
const once=(s,key,val)=>{if(s.split(key).length!==2)throw Error('PGL1 native shader marker mismatch '+key.slice(0,60));return s.replace(key,val);};
async function hash(a){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('');}
const BAKE_KEY=':palace-v1-baked-irradiance',BRICK_KEY=':palace-brick-v1';
const OLD_LIGHT='vec3 lightMapIrradiance = (lightMapTexel.rgb * lightMapTexel.rgb) * lightMapIntensity * palaceBakeOn * smoothstep(.20,.80,lightMapTexel.a) * hnAmount * smoothstep(5.10,5.40,max(0.,hnWorld.y-hnGrade));';
const F=x=>Number(x).toFixed(8);
const declaration=`
uniform float pgl1On,pgl1Gain,pgl1CreamGain;
const vec3 pgl1Luma=vec3(.2126,.7152,.0722);
const vec3 pgl1Warm=vec3(${warm.map(F).join(',')});
float pgl1Mask(vec3 p){
 return smoothstep(0.,.12,p.x)*(1.-smoothstep(${F(L-.12)},${F(L)},p.x))
 *smoothstep(5.25,5.50,p.y)*(1.-smoothstep(28.55,28.80,p.y))
 *(1.-smoothstep(.70,1.10,abs(p.z)));
}
vec3 pgl1Lamp(vec3 d,vec3 aim,vec3 n){
 float r=max(1e-5,length(d));vec3 u=d/r;return vec3(r,smoothstep(.42,.93,dot(u,aim)),max(0.,-dot(u,n)));
}
float pgl1Incident(vec3 p,vec3 n,vec4 q,float riseGain){
 float ax=0.,ad=abs(p.x);
 ${axes.slice(1).map(a=>`if(abs(p.x-${F(a)})<ad){ax=${F(a)};ad=abs(p.x-ax);}`).join('\n')}
 float dx=p.x-ax,front=max(0.,n.z),side=abs(n.x),bounce=max(0.,.84*front+.38*side);
 float line=0.,pt=0.,rise=0.,base=0.;
 ${BANDS.map(h=>`{
  float dy=p.y-${F(h)},gate=smoothstep(-.14,.10,dy)*(1.-smoothstep(4.05,4.55,dy));
  if(gate>0.){
   vec3 s=pgl1Lamp(vec3(0.,dy+.10,p.z-.68),vec3(0.,.82,-.572),n);
   vec3 t=pgl1Lamp(vec3(dx,dy+.09,p.z-.70),vec3(0.,.964,-.266),n);
   line+=gate*min(1.6,s.y*s.z/sqrt(s.x*s.x+.16));
   pt+=gate*min(1.2,t.y*t.z/(t.x*t.x+.25));
   rise+=gate*exp(-max(0.,dy)/3.2)*exp(-(dx/.48)*(dx/.48));
   base+=gate*exp(-max(0.,dy)/2.);
  }
 }`).join('\n')}
 return q.x*front*(.60+.40*min(1.,base))+q.y*line+q.z*pt+riseGain*rise*bounce;
}
`;
export function palaceCreamContrast(rgb,amount=1){
 if(!rgb?.every(x=>Number.isFinite(x)&&x>=0)||!Number.isFinite(amount)||amount<0||amount>1)throw Error('PGL1 cream contrast sample');
 const Y=dot(rgb,LUMA);if(Y<1e-8||amount===0)return rgb.slice();const mapped=.34338046*Math.pow(Math.max(.02,Y/.34338046),.62),f=1+amount*(clamp(mapped/Y,.68,1.85)-1);return rgb.map(x=>x*f);
}
const CREAM_CONTRAST=`if(pgl1On>.5&&pgl1CreamGain>0.&&palaceBrickOn>.5){
 vec3 pgl1CreamPos=vec3(dot(hnWorld-hnOrigin,hnAxis),hnWorld.y-hnGrade,dot(hnWorld-hnOrigin,hnNormal));
 float pgl1CreamWeight=pgl1Mask(pgl1CreamPos)*pgl1CreamGain*min(1.,pgl1Gain);
 float pgl1CreamY=dot(diffuseColor.rgb,pgl1Luma);
 if(pgl1CreamWeight>0.&&pgl1CreamY>1e-8){
   float pgl1CreamTone=.34338046*pow(max(.02,pgl1CreamY/.34338046),.62);
   diffuseColor.rgb*=mix(1.,clamp(pgl1CreamTone/pgl1CreamY,.68,1.85),pgl1CreamWeight);
 }
}`;
const CREAM_NORMAL=`mapN.xy *= normalScale;
 if(pgl1On>.5&&pgl1CreamGain>0.&&palaceBrickOn>.5){
  vec3 pgl1NormalPos=vec3(dot(hnWorld-hnOrigin,hnAxis),hnWorld.y-hnGrade,dot(hnWorld-hnOrigin,hnNormal));
  mapN.xy*=mix(1.,.72,pgl1Mask(pgl1NormalPos)*pgl1CreamGain*min(1.,pgl1Gain));
 }`;
function lightCode(role){
 const q=P[role];return `${OLD_LIGHT}
 if(pgl1On>.5&&pgl1Gain>0.&&palaceBakeOn>.5&&p37On>.5&&hnAmount>0.){
  vec3 pgl1Pos=vec3(dot(hnWorld-hnOrigin,hnAxis),hnWorld.y-hnGrade,dot(hnWorld-hnOrigin,hnNormal));
  float pgl1Weight=pgl1Mask(pgl1Pos)*pgl1Gain;
  if(pgl1Weight>0.){
   vec3 pgl1N=normalize(vec3(dot(hnNorm,hnAxis),hnNorm.y,dot(hnNorm,hnNormal)));
   float pgl1Y=dot(lightMapIrradiance,pgl1Luma),pgl1RawY=dot(lightMapTexel.rgb*lightMapTexel.rgb,pgl1Luma);
   float pgl1Scale=${F(q.floor)}+${F(q.lift)}/(1.+pgl1Y/.50);
   float pgl1Vis=(.26+.74*smoothstep(0.,.018,pgl1RawY))*smoothstep(.20,.80,lightMapTexel.a);
   float pgl1Direct=pgl1Incident(pgl1Pos,pgl1N,vec4(${F(q.ambient)},${F(q.line)},${F(q.point)},0.),${F(q.rise)});
   lightMapIrradiance=lightMapIrradiance*(1.+pgl1Weight*(pgl1Scale-1.))+pgl1Warm*pgl1Direct*hnAmount*pgl1Vis*pgl1Weight;
  }
 }`;
}
export function palaceSkyVisibility({position,normal,camera,frame,opposite}){
 const w=position.clone(),N=normal.clone().normalize(),V=camera.clone().sub(w).normalize(),p=w.clone().sub(frame.A),x=p.dot(frame.u),y=p.y,z=p.dot(frame.n);
 if(x<0||x>L||y<5.55||y>28.8||Math.abs(z)>.75||N.dot(frame.n)<.8||V.dot(N)<=0)return {weight:0,reason:'outside exact upper front'};
 const R=V.clone().negate().reflect(N),aperture=skyApertureGate(x,y,z,R,frame);if(aperture<=0)return {weight:0,reason:'native aperture reveal occluded'};const den=R.dot(opposite.n);
 if(R.y<=0||Math.abs(den)<1e-5)return {weight:0,reason:'not upward/on opposite plane'};
 const t=opposite.A.clone().sub(w).dot(opposite.n)/den;if(t<=0)return {weight:0,reason:'opposite plane behind'};
 const H=w.clone().addScaledVector(R,t),s=H.clone().sub(opposite.A).dot(opposite.u),h=H.y-opposite.A.y;
 if(s<0||s>opposite.L)return {weight:0,reason:'outside known opposite roof'};
 const weight=aperture*smooth(5.55,6.0,y)*(1-smooth(28.55,28.8,y))*smooth(1,4,s)*(1-smooth(opposite.L-4,opposite.L-1,s))*smooth(opposite.roof+.6,opposite.roof+3.2,h)*smooth(.08,.22,R.y);
 return {weight,ray:R,hit:H,oppositeAxis:s,oppositeHeight:h,reason:weight>0?'above modeled opposite roof':'roof occluded'};
}
function frames(group){
 const au=group?.userData?.nanjingHotelAudit,face=au?.targetFaces?.find(t=>t.kind==='palace'),peace=au?.targetFaces?.find(t=>t.kind==='peace');
 if(!face||!peace||face.upperOpenings!==PALACE_UPPER_OPENINGS.length||Math.abs(face.length-L)>2e-6||!Number.isFinite(face.grade)||!Number.isFinite(peace.grade))throw Error('PGL1 exact mapped face audit unavailable');
 const f=(s,t)=>{const A=W(s.fromEN,t.grade),B=W(s.toEN,t.grade),u=B.clone().sub(A).normalize(),n=u.clone().cross(new T.Vector3(0,1,0));return {A,B,u,n,L:A.distanceTo(B),roof:s.heightM};};
 return {frame:f(source.palace,face),opposite:f(source.peace,peace)};
}
// Separate optional glass only. The known opposite street roof is a
// conservative visibility gate, not a reconstruction of every obstruction.
function installSkyGlass(m,frame,opposite,state,amount){
 const old=m.onBeforeCompile,key=m.customProgramCacheKey;
 const sky=invertSourceDisplayACES(evidence.skyEncodedRGB,evidence.skyExposureReference);
 m.onBeforeCompile=function(sh,renderer){
  old.call(this,sh,renderer);
  Object.assign(sh.uniforms,{pgl1GlassOn:state,pgl1GlassGain:amount,pgl1SkyRGB:{value:sky},pgl1GlassOrigin:{value:frame.A},pgl1GlassAxis:{value:frame.u},pgl1GlassNormal:{value:frame.n},pgl1OppOrigin:{value:opposite.A},pgl1OppAxis:{value:opposite.u},pgl1OppNormal:{value:opposite.n}});
  sh.vertexShader=once(sh.vertexShader,'#include <common>','#include <common>\nvarying vec3 pgl1GlassW,pgl1GlassN;');
  sh.vertexShader=once(sh.vertexShader,'#include <project_vertex>','#include <project_vertex>\npgl1GlassW=(modelMatrix*vec4(transformed,1.)).xyz;pgl1GlassN=normalize(mat3(modelMatrix)*normal);');
  sh.fragmentShader=once(sh.fragmentShader,'#include <common>',`#include <common>
  varying vec3 pgl1GlassW,pgl1GlassN;
  uniform float pgl1GlassOn,pgl1GlassGain;
  uniform vec3 pgl1SkyRGB,pgl1GlassOrigin,pgl1GlassAxis,pgl1GlassNormal,pgl1OppOrigin,pgl1OppAxis,pgl1OppNormal;
  float pgl1OpeningMargin(vec2 p,vec4 o,float arch){
   float r=o.y*.5,m=min(r-abs(p.x-o.x),min(p.y-o.z,o.w-p.y));
   if(arch>.5&&p.y>o.w-r)m=min(m,r-length(vec2(p.x-o.x,p.y-(o.w-r))));
   return m;
  }
  float pgl1ApertureGate(vec2 p,vec2 exitP){
   float outGate=0.;
   ${PALACE_UPPER_OPENINGS.map(o=>`{vec4 o=vec4(${F(o.x)},${F(o.w)},${F(o.lo)},${F(o.hi)});if(pgl1OpeningMargin(p,o,${o.shape==='arch'?'1.':'0.'})>=-.00001)outGate=max(outGate,smoothstep(.015,.10,pgl1OpeningMargin(exitP,o,${o.shape==='arch'?'1.':'0.'})));}`).join('\n')}
   return outGate;
  }
  float pgl1SkyGate(){
   vec3 p=pgl1GlassW-pgl1GlassOrigin,N=normalize(pgl1GlassN),V=normalize(cameraPosition-pgl1GlassW);
   float x=dot(p,pgl1GlassAxis),y=p.y,z=dot(p,pgl1GlassNormal);
   if(x<0.||x>${F(L)}||y<5.55||y>28.8||abs(z)>.75||dot(N,pgl1GlassNormal)<.8||dot(V,N)<=0.)return 0.;
   vec3 R=reflect(-V,N);float dn=dot(R,pgl1OppNormal),self=dot(R,pgl1GlassNormal);if(self<=1e-5)return 0.;float exitT=(.40-z)/self;if(exitT<0.)return 0.;float aperture=pgl1ApertureGate(vec2(x,y),vec2(x+exitT*dot(R,pgl1GlassAxis),y+exitT*R.y));if(aperture<=0.)return 0.;
   if(R.y<=0.||abs(dn)<1e-5)return 0.;
   float t=dot(pgl1OppOrigin-pgl1GlassW,pgl1OppNormal)/dn;if(t<=0.)return 0.;
   vec3 h=pgl1GlassW+R*t-pgl1OppOrigin;float s=dot(h,pgl1OppAxis);
   if(s<0.||s>${F(opposite.L)})return 0.;
   return aperture*smoothstep(5.55,6.,y)*(1.-smoothstep(28.55,28.8,y))*smoothstep(1.,4.,s)
    *(1.-smoothstep(${F(opposite.L-4)},${F(opposite.L-1)},s))*smoothstep(${F(opposite.roof+.6)},${F(opposite.roof+3.2)},h.y)*smoothstep(.08,.22,R.y);
  }`);
  sh.fragmentShader=once(sh.fragmentShader,'float p37Alpha=clamp(p37F+p37Abs,.06,.98);',`
   if(pgl1GlassOn>.5&&pgl1GlassGain>0.)p37Refl=mix(p37Refl,pgl1SkyRGB,pgl1SkyGate()*pgl1GlassGain);
   float p37Alpha=clamp(p37F+p37Abs,.06,.98);`);
 };
 m.customProgramCacheKey=function(){return key.call(this)+':palace-grazing-v1-sky';};m.needsUpdate=true;
 return ()=>{m.onBeforeCompile=old;m.customProgramCacheKey=key;m.needsUpdate=true;};
}
export async function preparePalaceGrazingV1({heritageGroup,enabled=false,mode='dusk',gain=1,creamGain=.85,glassEnabled=false,includeGlass=glassEnabled,glassGain=.82}={}){
 if(!MODES.has(mode)||!Number.isFinite(gain)||gain<0||gain>1.3||!Number.isFinite(creamGain)||creamGain<0||creamGain>1||!Number.isFinite(glassGain)||glassGain<0||glassGain>1)throw Error('PGL1 invalid appearance parameters');
 const names=roles,group=heritageGroup,pin=evidence,fr=frames(group),targets=[];
 const all=group.children.filter(o=>o.isMesh&&!Array.isArray(o.material));
 // Verify the exact original native source geometry and source program,
 // whether baked cream additionally uses independent metric PBR maps.
 for(let i=0;i<3;i++){const p=pin.sourceTargets[i],key=p.key+BAKE_KEY,ms=all.filter(o=>[key,...(i===0?[key+BRICK_KEY]:[])].includes(o.material.customProgramCacheKey()));
  if(ms.length!==1)throw Error('PGL1 source material target '+names[i]);
  const o=ms[0],g=o.geometry,m=o.material;if(g.index||g.attributes.position.count!==p.vertices||!g.attributes.uv2||!m.lightMap||m.lightMap.channel!==2||m.lightMap.colorSpace!==T.NoColorSpace)throw Error('PGL1 source baked geometry contract');
  for(const [k,h] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256]])if(await hash(g.attributes[k].array)!==h)throw Error('PGL1 exact source geometry mismatch '+names[i]+' '+k);
  // A single shared native material per unique source batch, no changes
  // to geometry, lightmap UV or uniform material parameter values.
  if(all.filter(v=>v.material===m).length!==1)throw Error('PGL1 material ownership');
  targets.push({o,g,m,old:m.onBeforeCompile,key:m.customProgramCacheKey,role:i,cream:i===0&&m.customProgramCacheKey().endsWith(BRICK_KEY)});
 }
 const gm=all.filter(o=>o.material?.userData?.palaceGlassV37===true&&o.material.customProgramCacheKey()===pin.glass.key);
 if(gm.length!==1)throw Error('PGL1 native Palace glass target unavailable');const glass=gm[0],gg=glass.geometry,mat=glass.material;
 if(gg.index||gg.attributes.position.count!==pin.glass.vertices||!mat.transparent||mat.depthWrite||all.filter(o=>o.material===mat).length!==1)throw Error('PGL1 glass ownership');
 for(const [k,h] of Object.entries(pin.glass.attributes))if(await hash(gg.attributes[k].array)!==h)throw Error('PGL1 exact glass source mismatch '+k);
 const state={value:0},gainU={value:gain},creamU={value:creamGain},glassState={value:0},glassAmount={value:glassGain};let live=!!enabled,which=mode,glassLive=!!glassEnabled,disposed=false;
 // Verify native shader strings before mutating any source material.
 for(const {m,old,role,cream} of targets){const sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};old.call(m,sh,null);once(sh.fragmentShader,OLD_LIGHT,lightCode(role));if(cream){once(sh.fragmentShader,'#include <map_fragment>','#include <map_fragment>');once(sh.fragmentShader,'#include <normal_fragment_maps>','#include <normal_fragment_maps>');if(!sh.uniforms.palaceBrickOn)throw Error('PGL1 exact cream PBR hook');}if(!sh.uniforms.palaceBakeOn||!sh.uniforms.hnAmount||!sh.uniforms.p37On)throw Error('PGL1 exact native shader uniforms');}
 {const sh={fragmentShader:T.ShaderLib.physical.fragmentShader,vertexShader:T.ShaderLib.physical.vertexShader,uniforms:{}};mat.onBeforeCompile(sh,null);once(sh.fragmentShader,'float p37Alpha=clamp(p37F+p37Abs,.06,.98);','');}
 for(const t of targets){const {m,old,key,role,cream}=t;m.onBeforeCompile=function(sh,renderer){old.call(this,sh,renderer);sh.uniforms.pgl1On=state;sh.uniforms.pgl1Gain=gainU;sh.uniforms.pgl1CreamGain=creamU;sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\n'+declaration);sh.fragmentShader=once(sh.fragmentShader,OLD_LIGHT,lightCode(role));if(cream){sh.fragmentShader=once(sh.fragmentShader,'#include <map_fragment>','#include <map_fragment>\n'+CREAM_CONTRAST);sh.fragmentShader=once(sh.fragmentShader,'#include <normal_fragment_maps>',once(T.ShaderChunk.normal_fragment_maps,'mapN.xy *= normalScale;',CREAM_NORMAL));}};m.customProgramCacheKey=function(){return key.call(this)+':palace-grazing-v1-'+roles[role];};m.needsUpdate=true;}
 const restoreGlass=includeGlass?installSkyGlass(mat,fr.frame,fr.opposite,glassState,glassAmount):()=>{};
 function sync(){if(disposed)throw Error('PGL1 disposed');state.value=live&&which!=='day'&&gainU.value>0?1:0;glassState.value=includeGlass&&glassLive&&which==='dusk'&&glassAmount.value>0?1:0;}
 function audit(){return {enabled:live,active:state.value===1,mode:which,gain:gainU.value,creamPBRPrepared:targets[0].cream,creamGain:creamU.value,sourceMeshes:targets.length,sourceTriangles:targets.reduce((s,t)=>s+t.g.attributes.position.count/3,0),glassPrepared:!!includeGlass,glassEnabled:glassLive,glassActive:glassState.value===1,glassGain:glassAmount.value,glassTriangles:gg.attributes.position.count/3,bands:BANDS.slice(),shaftAxes:axes.length,upperOpenings:PALACE_UPPER_OPENINGS.length,geometryUnchanged:targets.every(t=>t.o.geometry===t.g&&t.o.material===t.m)&&glass.geometry===gg&&glass.material===mat,source:'N14 encoded appearance and exact native authored V2 bake; not calibrated photometry or measured fixture positions'};}
 sync();
 return {frames:fr,audit,setEnabled(v){live=!!v;sync();return audit();},setMode(v){if(!MODES.has(v))throw Error('PGL1 mode');which=v;sync();return audit();},setGain(v){if(!Number.isFinite(v)||v<0||v>1.3)throw Error('PGL1 gain');gainU.value=v;sync();return audit();},setCreamGain(v){if(!Number.isFinite(v)||v<0||v>1)throw Error('PGL1 cream gain');creamU.value=v;return audit();},setGlassEnabled(v){if(v&&!includeGlass)throw Error('PGL1 glass was not prepared');glassLive=!!v;sync();return audit();},setGlassGain(v){if(!Number.isFinite(v)||v<0||v>1)throw Error('PGL1 glass gain');glassAmount.value=v;sync();return audit();},dispose(){if(disposed)return;state.value=glassState.value=0;for(const t of targets){t.m.onBeforeCompile=t.old;t.m.customProgramCacheKey=t.key;t.m.needsUpdate=true;}restoreGlass();disposed=true;}};
}
