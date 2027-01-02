/** Optional bounded two-face Palace glass reflection diagnostic.
 * Captured native V46 dusk only; unsupported directions retain original
 * HDR. No cube or PMREM constructed; physical BRDF weights remain source.
 * This is a local low-roughness approximation, not a full GGX prefilter. */
import * as T from 'three';
import partialPins from './reference/native-storefront-partial-faces-v1-pins.json' with {type:'json'};
import planePins from './reference/local-reflection-v46-pins.json' with {type:'json'};
import {loadLocalFacadeReflectionTextures} from './heritage-local-reflection-v46.js';
const rows=Object.fromEntries(planePins.rows.map(x=>[x.kind,x]));
const vec=a=>new T.Vector3(...a);
const digest=async a=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',a)),x=>x.toString(16).padStart(2,'0')).join('');
async function pinnedBytes(base,p){
 const u=new URL(base+'/'+p.path,location.href);if(u.origin!==location.origin)throw Error('Partial reflection must be same-origin');
 const resp=await fetch(u,{redirect:'error'});if(!resp.ok)throw Error('Partial reflection asset HTTP '+resp.status);
 const a=await resp.arrayBuffer();if(a.byteLength!==p.bytes||await digest(a)!==p.sha256)throw Error('Partial reflection asset integrity');return new Uint8Array(a);
}
function texture(bytes){
 const t=new T.DataTexture(bytes,512,512,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=T.NoColorSpace;t.flipY=false;t.minFilter=t.magFilter=T.NearestFilter;t.generateMipmaps=false;t.needsUpdate=true;return t;
}
export async function loadPartialStorefrontReflection(base='./partial-storefront-v1-assets'){
 const maps={};let plane;
 try{
  for(const f of ['0','4'])for(const kind of ['color','depth'])maps[f+kind]=texture(await pinnedBytes(base,partialPins.faces[f][kind]));
  const atlases=await loadLocalFacadeReflectionTextures('./local-reflection-v46-assets');
  plane=atlases.peace;atlases.palace.dispose();
  if(!plane?.isTexture)throw Error('Opposite source depth missing');
  return {maps,plane,dispose(){for(const t of Object.values(maps))t.dispose();plane.dispose();}};
 }catch(e){for(const t of Object.values(maps))t.dispose();plane?.dispose();throw e;}
}
export const partialReflectionGLSL=`
uniform sampler2D nlpXColor,nlpXDepth,nlpZColor,nlpZDepth,nlpPlane;
uniform float nlpActive;
uniform vec3 nlpFrom,nlpFromU,nlpFromN,nlpTo,nlpToU,nlpToN,nlpAnchor;
uniform vec4 nlpSourceBounds,nlpTargetBounds;
vec2 nlpPlaneUV(vec3 H){return vec2(dot(H-nlpTo,nlpToU)/nlpTargetBounds.x,(H.y-nlpTargetBounds.y)/(nlpTargetBounds.z-nlpTargetBounds.y));}
bool nlpInside(vec2 uv){return all(greaterThanEqual(uv,vec2(0.)))&&all(lessThan(uv,vec2(1.)));}
float nlpPlaneDepth(vec2 uv){vec2 ij=clamp(floor(uv*vec2(512.,256.)),vec2(0.),vec2(511.,255.));float a=texture2D(nlpPlane,vec2((ij.x+.5)/512.,(ij.y+268.5)/792.)).a;return a<.5/255.?-100.:clamp((a*255.-1.)/254.,0.,1.)*4.6-1.6;}
float nlpFaceUV(vec3 d,out vec2 q){
 vec3 a=abs(d);if(d.x>0.&&a.x>a.y&&a.x>a.z){q=vec2(-d.z,-d.y)/d.x*.5+.5;return 0.;}
 if(d.z>0.&&a.z>a.x&&a.z>a.y){q=vec2(d.x,-d.y)/d.z*.5+.5;return 4.;}
 q=vec2(-1.);return -1.;
}
vec4 nlpDepthTexel(float f,vec2 ij){vec2 uv=(ij+.5)/512.;return floor((f<1.?texture2D(nlpXDepth,uv):texture2D(nlpZDepth,uv))*255.+.5);}
float nlpDepth(float f,vec2 ij){vec4 d=nlpDepthTexel(f,ij);return d.a>254.5?dot(d.rgb,vec3(65536.,256.,1.))*.001:0.;}
vec3 nlpColor(float f,vec2 ij){vec2 uv=(ij+.5)/512.;vec4 c=floor((f<1.?texture2D(nlpXColor,uv):texture2D(nlpZColor,uv))*255.+.5);return c.a<.5?vec3(0.):c.rgb*exp2(c.a-128.)/256.;}
vec3 nlpReflect(vec3 original,vec3 P,vec3 R){
 if(nlpActive<.5)return original;
 vec3 q=P-nlpFrom;float x=dot(q,nlpFromU),z=dot(q,nlpFromN);
 if(x<nlpSourceBounds.x||x>nlpSourceBounds.y||P.y<nlpSourceBounds.z||P.y>nlpSourceBounds.w||z< -1.6||z>.20)return original;
 float den=dot(R,nlpToN);if(den>=-.05)return original;
 float t=dot(nlpTo-P,nlpToN)/den;if(t<.5||t>160.)return original;
 vec2 uv=nlpPlaneUV(P+t*R);if(!nlpInside(uv))return original;
 float d1=nlpPlaneDepth(uv);if(d1< -2.)return original;
 t+=d1/den;if(t<.5||t>160.)return original;vec3 H=P+t*R;uv=nlpPlaneUV(H);if(!nlpInside(uv))return original;
 float d2=nlpPlaneDepth(uv);if(d2< -2.||abs(d2-d1)>.35)return original;
 vec3 D=H-nlpAnchor;float dist=length(D);if(dist<.5||dist>160.)return original;
 vec2 faceUV;float f=nlpFaceUV(D/dist,faceUV);if(f<0.||!nlpInside(faceUV))return original;
 vec2 ij=floor(faceUV*512.);if(any(lessThan(ij,vec2(3.)))||any(greaterThan(ij,vec2(508.))))return original;
 float center=nlpDepth(f,ij);if(center<=0.||abs(center-dist)>.35)return original;
 vec3 sum=nlpColor(f,ij)*4.;float weight=4.;
 // Restrict low-roughness footprint to only this captured face and
 // depth-consistent samples. Unknown neighbors never fill absent data.
 for(int i=0;i<4;i++){vec2 off=i==0?vec2(2.,0.):i==1?vec2(-2.,0.):i==2?vec2(0.,2.):vec2(0.,-2.);
  float witness=nlpDepth(f,ij+off);if(witness>0.&&abs(witness-center)<.18&&abs(witness-dist)<.35){sum+=nlpColor(f,ij+off);weight+=1.;}}
 float edge=min(min(x-nlpSourceBounds.x,nlpSourceBounds.y-x),min(min(uv.x,1.-uv.x)*nlpTargetBounds.x,min(uv.y,1.-uv.y)*(nlpTargetBounds.z-nlpTargetBounds.y)));
 float faceEdge=min(min(faceUV.x,1.-faceUV.x),min(faceUV.y,1.-faceUV.y));
 return mix(original,sum/weight,.78*smoothstep(0.,2.,edge)*smoothstep(.01,.05,faceEdge)*smoothstep(.05,.15,-den));
}
`;
export function installPartialStorefrontReflection(group,assets,{enabled=false}={}){
 const active={value:0};let userActive=!!enabled,mode='day';const eligible=new Set();
 group.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m?.userData?.palaceGlassV37)eligible.add(m);});
 if(eligible.size!==1)throw Error('Expected only exact source Palace glass material');
 const [m]=eligible,old=m.onBeforeCompile,key=m.customProgramCacheKey,from=rows.palace,to=rows.peace;
 const u={nlpActive:active,nlpXColor:{value:assets.maps['0color']},nlpXDepth:{value:assets.maps['0depth']},nlpZColor:{value:assets.maps['4color']},nlpZDepth:{value:assets.maps['4depth']},nlpPlane:{value:assets.plane},nlpFrom:{value:vec(from.origin)},nlpFromU:{value:vec(from.u)},nlpFromN:{value:vec(from.n)},nlpTo:{value:vec(to.origin)},nlpToU:{value:vec(to.u)},nlpToN:{value:vec(to.n)},nlpAnchor:{value:vec(partialPins.anchor)},nlpSourceBounds:{value:new T.Vector4(...partialPins.span,from.grade,from.grade+6.78)},nlpTargetBounds:{value:new T.Vector4(to.length,to.yMin,to.yMax,0)}};
 if(!Object.values(assets.maps).every(t=>t.isDataTexture)||!assets.plane?.isTexture||!Number.isFinite(to.yMin)||!Number.isFinite(to.yMax))throw Error('Partial probe maps/target bounds invalid');
 m.onBeforeCompile=function(sh,r){old.call(this,sh,r);if(sh.fragmentShader.split('float p37Alpha=').length!==2||sh.fragmentShader.split('#include <common>').length!==2)throw Error('Source Palace glass marker mismatch');Object.assign(sh.uniforms,u);sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\n'+partialReflectionGLSL).replace('float p37Alpha=',`if(nlpActive>.5){vec3 nlpP=cameraPosition+inverseTransformDirection(-vViewPosition,viewMatrix)*length(vViewPosition);vec3 nlpR=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(normal)),viewMatrix);p37Refl=nlpReflect(p37Refl,nlpP,nlpR);}float p37Alpha=`);};
 m.customProgramCacheKey=function(){return key.call(this)+';native-partial-storefront-v1';};m.needsUpdate=true;
 function refresh(){active.value=userActive&&mode==='dusk'?1:0;return !!active.value;}
 return {setEnabled(on){userActive=!!on;return refresh();},setMode(v){if(!['day','dusk','night'].includes(v))throw Error('Unknown mode');mode=v;return refresh();},audit(){return {active:!!active.value,userActive,mode,faces:['+X','+Z'],source:partialPins.scope,sourceSpan:partialPins.span,geometryUnchanged:true,textureBytesDecodedEstimate:4*512*512*4,fullCube:false,pmrem:false};}};
}
