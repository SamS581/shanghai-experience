/** DVB1 source-relative dusk red shaft incident-light review on exact V85 V76.
 * Preserves all geometry, albedo/maps, trim and cream, all other modes.
 * No captured photo pixels or new scene lights. */
import * as T from 'three';
import pins from './reference/palace-survey-light-v85-pins.json' with {type:'json'};
import observed from './reference/palace-dusk-shaft-v1.json' with {type:'json'};
import {palaceSurveyPlanV76} from './palace-survey-v76.js';
const PLAN=palaceSurveyPlanV76(69.9678161728662),BANDS=PLAN.lightBands;
const axes=[0,...PLAN.bays.slice(1).map((b,i)=>(b.x+PLAN.bays[i].x)/2),69.9678161728662,...PLAN.bays.filter(b=>![6,7,10,11].includes(b.i)).flatMap(b=>[b.x-b.w*.5-.27,b.x+b.w*.5+.27])];
const MAX=observed.maxGain,L=PLAN.bays.length,DECAY=observed.candidateShaftDecayM,SM=(a,b,x)=>{const u=Math.max(0,Math.min(1,(x-a)/(b-a)));return u*u*(3-2*u);};
const fmt=v=>v.toFixed(7),modes=new Set(['day','dusk','night']);
const once=(s,k,v)=>{if(s.split(k).length!==2)throw Error('DVB1 exact shader source marker '+k.slice(0,55));return s.replace(k,v)};
async function hash(a){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a.buffer.slice(a.byteOffset,a.byteOffset+a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('')}
const oldBake='vec3 lightMapIrradiance = (lightMapTexel.rgb * lightMapTexel.rgb) * lightMapIntensity * palaceBakeOn * smoothstep(.20,.80,lightMapTexel.a) * hnAmount * smoothstep(5.95,6.25,max(0.,hnWorld.y-hnGrade));';
const oldLegacy=`reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.64,.255)*(hnAmount*flux37*RECIPROCAL_PI)*mix(1.,${pins.legacyMix.toFixed(5)},palaceBakeOn*smoothstep(.20,.80,lightMapTexel.a)*smoothstep(5.95,6.25,max(0.,hnWorld.y-hnGrade)));`;
// The field only uses current authored axis/band geometry. Max over strips
// maintains original upward-only structure; smooth 12 cm onset and final
// 22 cm taper avoid a new band edge on the bounded broadening component.
export function shaftField({x,y,z,normal,alpha=1,amount=1,mode='dusk',enabled=true,bake=1,control=1}){
 if(![x,y,z,alpha,amount,bake,control,...normal].every(Number.isFinite)||normal.length!==3||amount<0||amount>1||!modes.has(mode)||Math.hypot(...normal)<1e-8)throw Error('DVB1 invalid field sample');
 const norm=Math.hypot(...normal),n=normal.map(v=>v/norm),d=Math.min(...axes.map(v=>Math.abs(x-v))),axis=Math.exp(-((d/.48)**2));let broad=0,old=0;
 for(const [i,h] of BANDS.entries()){const dy=y-h;if(dy>=-.12)old=Math.max(old,Math.exp(-Math.max(0,dy)/.98));const extent=i+1<BANDS.length?BANDS[i+1]-h:28.7-h;const q=SM(-.12,.10,dy)*(1-SM(Math.max(.12,extent-.22),extent,dy))*Math.exp(-Math.max(0,dy)/DECAY);broad=Math.max(broad,q);}
 const front=SM(.42,.82,n[2])*(1-SM(.15,.55,Math.abs(n[1])));const region=SM(.12,.32,x)*(1-SM(69.65,69.85,x))*SM(6.10,6.38,y)*(1-SM(28.10,28.55,y))*(1-SM(.70,1.10,Math.abs(z)));
 const valid=SM(.20,.80,alpha),gate=enabled&&mode==='dusk'&&bake>.5&&control>.5?amount*region*front*valid:0;
 return {gate,axis,broad,old,scale:1+gate*axis*broad*(MAX-1),delta:gate*axis*Math.max(0,broad-old)*3.0*(.53*Math.max(0,n[2])+.65*Math.abs(n[0]))*.95};
}
const declarations=`
uniform float dvb1On,dvb1Amount;
vec3 dvb1Field(){
 vec3 p=vec3(dot(hnWorld-hnOrigin,hnAxis),hnWorld.y-hnGrade,dot(hnWorld-hnOrigin,hnNormal));
 vec3 nn=normalize(hnNorm),n=vec3(dot(nn,hnAxis),nn.y,dot(nn,hnNormal));
 float d=1000.;${axes.map(x=>`d=min(d,abs(p.x-${fmt(x)}));`).join('')}
 float axis=exp(-pow(d/.48,2.)),broad=0.,old=0.;
 ${BANDS.map((h,i)=>{const extent=i+1<BANDS.length?BANDS[i+1]-h:28.7-h;return `{float dy=p.y-${fmt(h)};old=max(old,step(-.12,dy)*exp(-max(0.,dy)/.98));broad=max(broad,smoothstep(-.12,.10,dy)*(1.-smoothstep(${fmt(Math.max(.12,extent-.22))},${fmt(extent)},dy))*exp(-max(0.,dy)/${fmt(DECAY)}));}`}).join('')}
 float front=smoothstep(.42,.82,n.z)*(1.-smoothstep(.15,.55,abs(n.y)));
 float region=smoothstep(.12,.32,p.x)*(1.-smoothstep(69.65,69.85,p.x))*smoothstep(6.10,6.38,p.y)*(1.-smoothstep(28.10,28.55,p.y))*(1.-smoothstep(.70,1.10,abs(p.z)));
 float gate=dvb1On*dvb1Amount*region*front;
 return vec3(1.+gate*axis*broad*${fmt(MAX-1)},gate*axis*max(0.,broad-old)*3.*(.53*max(0.,n.z)+.65*abs(n.x))*.95,gate);
}`;
function patch(sh){
 // Declarations must follow original shared varying/uniform declarations;
 // never precede identifiers p37/hn. Place immediately before main.
 sh.fragmentShader=once(sh.fragmentShader,'void main() {',declarations+'\nvoid main() {');
 sh.fragmentShader=once(sh.fragmentShader,oldBake,`${oldBake}\n if(dvb1On>.5&&palaceBakeOn>.5&&p37On>.5){vec3 dvb1F=dvb1Field();lightMapIrradiance*=mix(1.,dvb1F.x,smoothstep(.20,.80,lightMapTexel.a));}`);
 sh.fragmentShader=once(sh.fragmentShader,oldLegacy,`${oldLegacy}\n if(dvb1On>.5&&palaceBakeOn>.5&&p37On>.5){vec3 dvb1F=dvb1Field();float dvb1Validity=smoothstep(.20,.80,lightMapTexel.a);reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.64,.255)*(hnAmount*dvb1F.y*RECIPROCAL_PI*${pins.legacyMix.toFixed(5)}*dvb1Validity);}`);
}
export async function attachPalaceDuskShaftV1(group,{enabled=false,mode='dusk',amount=1}={}){
 if(!modes.has(mode)||!Number.isFinite(amount)||amount<0||amount>1)throw Error('DVB1 illegal state');
 if(!group?.userData?.nanjingHotelAudit?.targetFaces?.some(f=>f.kind==='palace'&&f.engineeringSurveyV76))throw Error('DVB1 exact V76 Palace required');
 const p=pins.target[1],key=p.key+':palace-v80-survey-baked-irradiance',matches=group.children.filter(o=>o.isMesh&&o.material.customProgramCacheKey()===key);
 if(matches.length!==1)throw Error('DVB1 red source material ownership');const o=matches[0],g=o.geometry,m=o.material;
 if(g.index||g.attributes.position.count!==p.vertices||group.children.filter(v=>v.isMesh&&v.material===m).length!==1||!g.attributes.uv2?.normalized||m.lightMap?.channel!==2||m.lightMap.colorSpace!==T.NoColorSpace||m.lightMap.image?.width!==pins.width||m.lightMap.image.height!==pins.height||Math.abs(m.lightMapIntensity-Math.PI*pins.gain*pins.decodeScale)>1e-8)throw Error('DVB1 requires exact V85 prepared baked field, gain18');
 for(const [k,h] of [['position',p.sourcePositionSHA256],['normal',p.sourceNormalSHA256],['uv',p.sourceUVSHA256],['uv1',p.sourceUV1SHA256],['uv2',observed.nativeUV2SHA[1]]])if(await hash(g.attributes[k].array)!==h)throw Error('DVB1 exact source '+k+' mismatch');
 const old=m.onBeforeCompile,oldKey=m.customProgramCacheKey,shader={vertexShader:T.ShaderLib.standard.vertexShader,fragmentShader:T.ShaderLib.standard.fragmentShader,uniforms:{}};old.call(m,shader,null);
 if(!shader.uniforms.palaceBakeOn||!shader.uniforms.p37On||!shader.uniforms.hnAmount)throw Error('DVB1 missing native physical source hooks');patch(shader);
 const on={value:0},gain={value:amount};let live=!!enabled,which=mode,disposed=false;
 m.onBeforeCompile=function(sh,r){old.call(this,sh,r);Object.assign(sh.uniforms,{dvb1On:on,dvb1Amount:gain});patch(sh);};m.customProgramCacheKey=function(){return oldKey.call(this)+':palace-dusk-shaft-v1';};m.needsUpdate=true;
 const sync=()=>{if(disposed)throw Error('DVB1 disposed');on.value=live&&which==='dusk'&&gain.value>0?1:0;};const audit=()=>({enabled:live,active:on.value===1,mode:which,amount:gain.value,sourceTriangles:p.vertices/3,sourceField:'V85 exact red front shaft only, valid baked texels',sourceNormalizedRatioTrial:MAX,decayM:DECAY,legacyMix:pins.legacyMix,unchangedGeometry:o.geometry===g&&o.material===m,source:'N14 relative display-referred contrasts; authored half-log correction, not surveyed photometry'});sync();
 return {audit,setEnabled(v){live=!!v;sync();return audit();},setMode(v){if(!modes.has(v))throw Error('DVB1 invalid mode');which=v;sync();return audit();},setAmount(v){if(!Number.isFinite(v)||v<0||v>1)throw Error('DVB1 invalid amount');gain.value=v;sync();return audit();},dispose(){if(disposed)return;on.value=0;m.onBeforeCompile=old;m.customProgramCacheKey=oldKey;m.needsUpdate=true;disposed=true;}};
}
