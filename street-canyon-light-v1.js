/** UCF1 mapped street canyon indirect irradiance. Existing source renderer,
 * sky, skyline, local authored lightmap/fixtures and planar reflections
 * untouched. Replace part of legacy hemisphere diffuse on exact local
 * opaque source materials with low-frequency geometric view-factor field.
 * Source-photo color classes reference only; not calibrated HDR/photometry. */
import * as T from 'three';
import field from './reference/street-canyon-field-v1.json' with {type:'json'};
import observed from './reference/street-canyon-source-v1.json' with {type:'json'};
import {bundFrame} from './bund-frame.js';
import {invertSourceDisplayACES} from './west-dusk-palette-v66.js';
const modes=new Set(['day','dusk','night']),W=field.width,H=field.height,HS=field.heights,L=field.lateralCount;
const F=x=>Number(x).toFixed(8),clamp=(x,l,h)=>Math.max(l,Math.min(h,x));
const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const data=decode(field.viewFactorsBase64),meta=decode(field.pathMetadataBase64);
if(data.length!==W*H*4||meta.length!==W*4||H!==HS.length*L*6)throw Error('UCF1 source field dimensions');
function mix4(a,b,t){return a.map((v,i)=>v+(b[i]-v)*t);}
function getMeta(e){const u=clamp((e-field.eMin)/(field.eMax-field.eMin)*(W-1),0,W-1),i=Math.floor(u),j=Math.min(i+1,W-1),v=mix4([...meta.subarray(i*4,i*4+4)],[...meta.subarray(j*4,j*4+4)],u-i);
 return {u,centerS:(v[0]*256+v[1])/65535*200-160,limitN:v[2]/255*16,limitS:v[3]/255*16};}
function fieldAt(u,l,h,a){const i=Math.floor(u),j=Math.min(i+1,W-1),k=Math.floor(l),q=Math.min(k+1,L-1),row=(a*HS.length+h)*L,at=(x,y)=>[...data.subarray((y*W+x)*4,(y*W+x)*4+4)].map(v=>v/255),v=mix4(mix4(at(i,row+k),at(j,row+k),u-i),mix4(at(i,row+q),at(j,row+q),u-i),l-k);return v;}
export function canyonViewFactorsV1(e,s,y,normal){
 if(![e,s,y,...normal].every(Number.isFinite)||Math.hypot(...normal)<1e-8)throw Error('UCF1 invalid sample');
 const p=getMeta(e),lat=clamp(s-p.centerS<0?1+(s-p.centerS)/p.limitN:1+(s-p.centerS)/p.limitS,0,2);
 y=Math.max(HS[0],Math.min(y,HS.at(-1)));let h=0;while(h<HS.length-2&&y>HS[h+1])h++;const t=(y-HS[h])/(HS[h+1]-HS[h]),n=normal.map(v=>v/Math.hypot(...normal)),vec=[0,0,0,0];
 for(const [i,v]of n.entries()){const a=i===0?(v>=0?0:1):i===1?(v>=0?4:5):(v>=0?2:3),q=mix4(fieldAt(p.u,lat,h,a),fieldAt(p.u,lat,h+1,a),t);for(let c=0;c<4;c++)vec[c]+=q[c]*v*v;}
 const sum=vec.reduce((a,b)=>a+b,0);return {weights:vec.map(v=>v/sum),centerS:p.centerS,limitN:p.limitN,limitS:p.limitS,lateral:lat};
}
const source=(key)=>invertSourceDisplayACES(observed.sourceClassRGB[key],1.08);
const sky=source('sky'),warm=source('warm wall').lerp(source('neutral wall'),.43),neutral=source('neutral wall').lerp(sky,.22),ground=source('ground');
const classRadiance=[sky,warm,neutral,ground];
export function canyonIncidentV1(weights,gain=1.40){
 if(weights.length!==4||!weights.every(v=>Number.isFinite(v)&&v>=0)||!Number.isFinite(gain)||gain<0||gain>2.5)throw Error('UCF1 incident input');
 const E=new T.Vector3();for(let i=0;i<4;i++)E.addScaledVector(classRadiance[i],weights[i]*Math.PI*gain);return E;
}
function texture(bytes,w,h){const t=new T.DataTexture(bytes,w,h,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=T.NoColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.needsUpdate=true;return t;}
const GLSL=`
uniform sampler2D ucfField,ucfPath;
uniform float ucfOn,ucfGain,ucfReplace,ucfFloorAmount;
uniform vec3 ucfClassRadiance[4];
varying vec3 ucfWorld,ucfWorldNormal;
vec4 ucfPathAt(float u){return texture2D(ucfPath,vec2(u,.5));}
vec3 ucfENY(){return vec3(${F(bundFrame.frame.anchorEN[0])}-ucfWorld.x,ucfWorld.y,${F(bundFrame.frame.anchorEN[1]-320)}-ucfWorld.z);}
float ucfU(float e){return (clamp((e-(${F(field.eMin)}))/(${F(field.eMax-field.eMin)}),0.,1.)*${F(W-1)}+.5)/${F(W)};}
vec3 ucfPathDecode(float u){vec4 p=ucfPathAt(u)*255.;return vec3((p.x*256.+p.y)/65535.*200.-160.,p.z/255.*16.,p.w/255.*16.);}
float ucfMask(){
 vec3 p=ucfENY();float u=ucfU(p.x);vec3 c=ucfPathDecode(u);float lat=p.z-c.x,nLimit=lat<0.?c.y:c.z;
 float lateral=1.-smoothstep(nLimit+1.5,nLimit+5.0,abs(lat));
 float ends=smoothstep(${F(field.eMin)},${F(field.eMin+16)},p.x)*(1.-smoothstep(${F(field.eMax-10)},${F(field.eMax)},p.x));
 float height=1.-smoothstep(27.,42.,p.y);
 vec3 N=normalize(ucfWorldNormal);
 // Avoid illuminating façades facing away from the mapped street.
 float streetFacing=smoothstep(-.15,.45,N.z*sign(lat));
 float surface=max(smoothstep(.15,.80,N.y),streetFacing);
 // Source N13 paving is blue-gray; avoid imposing warm wall radiance on the proven planar paving.
 return lateral*ends*height*surface*mix(1.,ucfFloorAmount,smoothstep(.35,.85,N.y));
}
vec4 ucfAt(float u,float l,float h,float a){float row=(a*${F(HS.length)}+h)*3.+l;return texture2D(ucfField,vec2(u,(row+.5)/${F(H)}));}
vec4 ucfAxis(float u,float l,float y,float a){
 float h=0.,t=0.;
 ${HS.slice(0,-1).map((v,i)=>`if(y>=${F(v)}){h=${F(i)};t=clamp((y-(${F(v)}))/${F(HS[i+1]-v)},0.,1.);}`).join('\n')}
 return mix(ucfAt(u,l,h,a),ucfAt(u,l,h+1.,a),t);
}
vec3 ucfIncident(){
 vec3 p=ucfENY();float u=ucfU(p.x);vec3 c=ucfPathDecode(u);float lat=p.z-c.x,l=clamp(1.+lat/(lat<0.?c.y:c.z),0.,2.);
 // EN easting is opposite world X; EN southing opposite world Z.
 vec3 N=normalize(vec3(-ucfWorldNormal.x,ucfWorldNormal.y,-ucfWorldNormal.z));
 vec4 w=ucfAxis(u,l,p.y,N.x>=0.?0.:1.)*N.x*N.x+ucfAxis(u,l,p.y,N.z>=0.?2.:3.)*N.z*N.z+ucfAxis(u,l,p.y,N.y>=0.?4.:5.)*N.y*N.y;
 w/=max(.001,dot(w,vec4(1.)));
 return 3.14159265*ucfGain*(w.x*ucfClassRadiance[0]+w.y*ucfClassRadiance[1]+w.z*ucfClassRadiance[2]+w.w*ucfClassRadiance[3]);
}
`;
const oldBegin=T.ShaderChunk.lights_fragment_begin;
const line='irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );';
const after='vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );';
function once(s,k,v){if(s.split(k).length!==2)throw Error('UCF1 native shader marker changed '+k.slice(0,70));return s.replace(k,v);}
function patch(sh,uniforms){
 Object.assign(sh.uniforms,uniforms);
 sh.vertexShader=once(sh.vertexShader,'#include <common>','#include <common>\nvarying vec3 ucfWorld,ucfWorldNormal;');
 sh.vertexShader=once(sh.vertexShader,'#include <project_vertex>','#include <project_vertex>\nucfWorld=(modelMatrix*vec4(transformed,1.)).xyz;ucfWorldNormal=normalize(inverseTransformDirection(transformedNormal,viewMatrix));');
 sh.fragmentShader=once(sh.fragmentShader,'#include <common>','#include <common>\n'+GLSL);
 const chunk=once(once(oldBegin,after,after+'\nfloat weightUCF=ucfOn>.5?ucfMask()*ucfReplace:0.;\nif(weightUCF>0.)irradiance+=ucfIncident()*weightUCF;'),line,line.replace(';',' * (1.-weightUCF);'));
 sh.fragmentShader=once(sh.fragmentShader,'#include <lights_fragment_begin>',chunk);
}
export function attachStreetCanyonLightV1({scene,roots,enabled=false,mode='dusk',gain=1.40,replace=.65,floorAmount=1}={}){
 if(!scene?.isScene||!roots?.length||!modes.has(mode)||!Number.isFinite(gain)||gain<0||gain>2.5||!Number.isFinite(replace)||replace<0||replace>1||!Number.isFinite(floorAmount)||floorAmount<0||floorAmount>1)throw Error('UCF1 invalid source/runtime');
 const selected=new Set(),mats=new Set();
 for(const root of roots.filter(Boolean))root.traverse(o=>{if(o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.isBatchedMesh){selected.add(o);for(const m of [].concat(o.material??[]))if(m?.isMeshStandardMaterial&&!m.transparent&&m.opacity>=.99&&!m.alphaTest&&!m.transmission&&m.metalness<.40&&!m.lightMap&&!m.envMap&&!m.userData?.sourceBaked)mats.add(m);}});
 // Never alter a source material identity shared with an unrelated root.
 scene.traverse(o=>{if(o.isMesh&&!selected.has(o))for(const m of [].concat(o.material??[]))mats.delete(m);});
 const records=[],fieldTexture=texture(data,W,H),pathTexture=texture(meta,W,1),state={value:0},gainU={value:gain},replaceU={value:replace},floorU={value:floorAmount},uniforms={ucfField:{value:fieldTexture},ucfPath:{value:pathTexture},ucfOn:state,ucfGain:gainU,ucfReplace:replaceU,ucfFloorAmount:floorU,ucfClassRadiance:{value:classRadiance}};
 // Prior native lightmap, glass, reflection, V45 IBL, or custom shaders
 // replacing the native direct-light chunk are outside this review.
 for(const m of mats){const old=m.onBeforeCompile,key=m.customProgramCacheKey,sh={fragmentShader:T.ShaderLib.standard.fragmentShader,vertexShader:T.ShaderLib.standard.vertexShader,uniforms:{}};
  try{old.call(m,sh,null);if(sh.uniforms.v30HemiRetain||sh.uniforms.ucfOn||sh.uniforms.palaceBakeOn)continue;patch(sh,uniforms);}catch(e){continue;}
  records.push({m,old,key});
 }
 if(!records.length){fieldTexture.dispose();pathTexture.dispose();throw Error('UCF1 no compatible local opaque materials');}
 for(const t of records){t.m.onBeforeCompile=function(sh,r){t.old.call(this,sh,r);if(sh.uniforms.v30HemiRetain)throw Error('UCF1 V45 IBL mutually exclusive');patch(sh,uniforms);};t.m.customProgramCacheKey=function(){return t.key.call(this)+':street-canyon-light-v1';};t.m.needsUpdate=true;}
 let live=!!enabled,which=mode,disposed=false;function sync(){if(disposed)throw Error('UCF1 disposed');state.value=live&&which==='dusk'&&gainU.value>0&&replaceU.value>0?1:0;}
 function audit(){return {enabled:live,active:state.value===1,mode:which,gain:gainU.value,replacedLegacyHemiFraction:replaceU.value,floorAmount:floorU.value,sourceMaterials:records.length,selectedMeshes:selected.size,fieldProbes:field.probeCount,buildingEnvelopes:field.buildingEnvelopeCount,textureBytes:data.length+meta.length,globalEnvironmentPreserved:true,drawCallsAdded:0,source:'Mapped low-frequency geometric view factors and N13 encoded source color class normalization; authored gain, not calibrated HDR or exact radiosity'};}
 sync();
 return {audit,setEnabled(v){live=!!v;sync();return audit();},setMode(v){if(!modes.has(v))throw Error('UCF1 mode');which=v;sync();return audit();},setGain(v){if(!Number.isFinite(v)||v<0||v>2.5)throw Error('UCF1 gain');gainU.value=v;sync();return audit();},setFloorAmount(v){if(!Number.isFinite(v)||v<0||v>1)throw Error('UCF1 floor amount');floorU.value=v;return audit();},setReplace(v){if(!Number.isFinite(v)||v<0||v>1)throw Error('UCF1 replace');replaceU.value=v;sync();return audit();},dispose(){if(disposed)return;state.value=0;for(const t of records){t.m.onBeforeCompile=t.old;t.m.customProgramCacheKey=t.key;t.m.needsUpdate=true;}fieldTexture.dispose();pathTexture.dispose();disposed=true;}};
}
