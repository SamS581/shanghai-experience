/** Optional bounded depth-aware local reflection from exact native opposite
 * facade. No new scene geometry, no live extra renders, no photo billboard.
 * Only lower straight source storefront glass; existing HDR is fallback.
 */
import * as T from 'three';
import pins from './reference/local-reflection-v46-pins.json' with {type:'json'};
const vec=a=>new T.Vector3(...a),f=Object.fromEntries(pins.rows.map(x=>[x.kind,x]));
const clamp=(x,a,b)=>Math.max(a,Math.min(x,b));
function coordinates(p,g){const v=p.clone().sub(vec(g.origin));return {x:v.dot(vec(g.u)),y:p.y,z:v.dot(vec(g.n))}}
export function localReflectionHit(origin,direction,source,target,lookupDepth=null){const q=coordinates(origin,source);if(q.x<0||q.x>source.length||q.y<source.grade||q.y>source.grade+6.78||q.z< -1.6||q.z>.20)return null;const den=direction.dot(vec(target.n));if(den>=-.05)return null;let t=vec(target.origin).sub(origin).dot(vec(target.n))/den;if(t<.5||t>160)return null;let p=origin.clone().addScaledVector(direction,t),g=coordinates(p,target);const valid=g=>g.x>=0&&g.x<=target.length&&g.y>=target.yMin&&g.y<=target.yMax;if(!valid(g))return null;if(lookupDepth){const z=lookupDepth(g);if(!Number.isFinite(z))return null;t+=z/den;if(t<.5||t>160)return null;p=origin.clone().addScaledVector(direction,t);g=coordinates(p,target);if(!valid(g))return null;const z2=lookupDepth(g);if(!Number.isFinite(z2)||Math.abs(z2-z)>.35)return null;}return {t,point:p.toArray(),u:g.x/target.length,v:(g.y-target.yMin)/(target.yMax-target.yMin)};}
export async function loadLocalFacadeReflectionTextures(path='./local-reflection-v46-assets',loader=new T.TextureLoader()){
 const results={};
 try{for(const r of pins.rows){let t=null,url=null;
  try{const source=new URL(path+'/'+r.assetName,location.href);if(source.origin!==location.origin||!['http:','https:'].includes(source.protocol))throw Error('Local reflection atlas must be same-origin HTTP(S)');
   const response=await fetch(source,{cache:'default',redirect:'error'});if(!response.ok)throw Error('Local reflection atlas HTTP '+response.status);
   const bytes=await response.arrayBuffer();if(bytes.byteLength!==r.assetBytes)throw Error('Local reflection atlas byte size mismatch');
   const digest=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(digest!==r.assetSHA256)throw Error('Local reflection atlas SHA mismatch');
   url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));t=await loader.loadAsync(url);
  }finally{if(url)URL.revokeObjectURL(url);}
  results[r.kind]=t;if(t.image.width!==r.width||t.image.height!==r.atlasHeight)throw Error('Local reflection atlas shape mismatch');t.name='native '+r.kind+' low-frequency local reflection depth/radiance';t.colorSpace=T.NoColorSpace;t.flipY=false;t.premultiplyAlpha=false;t.generateMipmaps=false;t.minFilter=T.LinearFilter;t.magFilter=T.LinearFilter;t.needsUpdate=true;results[r.kind]=t;}return results;}catch(e){for(const t of Object.values(results))t.dispose();throw e;}}
const glsl=`
uniform sampler2D nlrMap;uniform float nlrMode;uniform vec3 nlrFrom,nlrFromU,nlrFromN,nlrTo,nlrToU,nlrToN;uniform vec4 nlrSourceBounds,nlrTargetBounds;
vec2 nlrUV(vec3 p){vec3 d=p-nlrTo;return vec2(dot(d,nlrToU)/nlrTargetBounds.x,(p.y-nlrTargetBounds.y)/(nlrTargetBounds.z-nlrTargetBounds.y));}
vec4 nlrTexel(vec2 ij){
 ij=clamp(ij,vec2(0.),vec2(511.,255.));return texture2D(nlrMap,vec2((ij.x+.5)/512.,(ij.y+4.5+nlrMode*264.)/792.));
}
vec4 nlrNearest(vec2 uv){return nlrTexel(floor(clamp(uv,vec2(0.),vec2(1.))*vec2(512.,256.)));}
float nlrValidDepth(vec4 q){return step(.5/255.,q.a);}
float nlrDepth(vec4 q){return clamp((q.a*255.-1.)/254.,0.,1.)*4.6-1.6;}
vec3 nlrSoftRadiance(vec2 uv,vec4 nearest){
 // Do not filter depth/coverage across a silhouette or a recess edge.
 // Bilinear radiance only on four valid, approximately coplanar samples.
 vec2 p=uv*vec2(512.,256.)-.5,ij=floor(p),f=fract(p);
 vec4 a=nlrTexel(ij),b=nlrTexel(ij+vec2(1.,0.)),c=nlrTexel(ij+vec2(0.,1.)),d=nlrTexel(ij+1.);
 float lo=min(min(a.a,b.a),min(c.a,d.a)),hi=max(max(a.a,b.a),max(c.a,d.a));
 if(lo<.5/255.||(hi-lo)*255.*4.6/254.>.18)return nearest.rgb;
 return mix(mix(a.rgb,b.rgb,f.x),mix(c.rgb,d.rgb,f.x),f.y);
}
float nlrIn(vec2 uv){return step(0.,uv.x)*step(uv.x,1.)*step(0.,uv.y)*step(uv.y,1.);}
vec3 nlrReflection(vec3 original,vec3 worldPoint,vec3 reflectedWorldRay){
 vec3 d=worldPoint-nlrFrom;float sx=dot(d,nlrFromU),sz=dot(d,nlrFromN);
 if(sx<0.||sx>nlrSourceBounds.x||worldPoint.y<nlrSourceBounds.y||worldPoint.y>nlrSourceBounds.z||sz< -1.6||sz>.20)return original;
 float den=dot(reflectedWorldRay,nlrToN);if(den>=-.05)return original;
 float t=dot(nlrTo-worldPoint,nlrToN)/den;if(t<.5||t>160.)return original;
 vec2 uv=nlrUV(worldPoint+t*reflectedWorldRay);if(nlrIn(uv)<.5)return original;
 vec4 q=nlrNearest(uv);if(nlrValidDepth(q)<.5)return original;
 // Correct with one exact quantized native surface offset; reject depth
 // discontinuities and invalid corrected distance rather than inventing depth.
 float dep=nlrDepth(q);
 t+=dep/den;if(t<.5||t>160.)return original;uv=nlrUV(worldPoint+t*reflectedWorldRay);if(nlrIn(uv)<.5)return original;
 q=nlrNearest(uv);if(nlrValidDepth(q)<.5||abs(nlrDepth(q)-dep)>.35)return original;
 float e=min(min(uv.x,1.-uv.x)*nlrTargetBounds.x,min(uv.y,1.-uv.y)*(nlrTargetBounds.z-nlrTargetBounds.y));
 // Keep existing directional HDR outside the observed mapped wall or along
 // narrow atlas edges. Proxy is low-frequency: never override all reflection.
 return mix(original,nlrSoftRadiance(uv,q),.78*smoothstep(0.,.9,e)*smoothstep(.05,.15,-den));
}`;
export function installLocalFacadeReflection(group,textures,{enabled=true}={}){
 const mode={value:1},active={value:enabled?1:0},records=[];const pairs=[['hr2Glass',f.peace,f.palace,'hr2Reflection','float hr2Alpha='],['palaceGlassV37',f.palace,f.peace,'p37Refl','float p37Alpha=']];
 const eligible=new Set();group.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material)){if(pairs.some(x=>m.userData[x[0]]))eligible.add(m);}});if(eligible.size!==2)throw Error('Expected exactly two separate pinned hotel glass materials; found '+eligible.size);
 group.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material)){const pair=pairs.find(x=>m.userData[x[0]]);if(!pair||records.some(r=>r.mat===m))continue;const [tag,from,to,variable,mark]=pair,t=textures[to.kind];if(!t?.isTexture)throw Error('Local reflection source texture missing');const old=m.onBeforeCompile,key=m.customProgramCacheKey,uniforms={nlrMap:{value:t},nlrMode:mode,nlrActive:active,nlrFrom:{value:vec(from.origin)},nlrFromU:{value:vec(from.u)},nlrFromN:{value:vec(from.n)},nlrTo:{value:vec(to.origin)},nlrToU:{value:vec(to.u)},nlrToN:{value:vec(to.n)},nlrSourceBounds:{value:new T.Vector4(from.length,from.grade,from.grade+6.78,0)},nlrTargetBounds:{value:new T.Vector4(to.length,to.yMin,to.yMax,0)}};
 m.onBeforeCompile=function(shader,renderer){old.call(this,shader,renderer);if(!shader.fragmentShader.includes(mark)||!shader.fragmentShader.includes('#include <common>'))throw Error('Pinned storefront glass shader changed: '+tag);Object.assign(shader.uniforms,uniforms);
 shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nuniform float nlrActive;\n'+glsl)
  .replace(mark,`if(nlrActive>.5){vec3 nlrWorldPoint=cameraPosition+inverseTransformDirection(-vViewPosition,viewMatrix)*length(vViewPosition);vec3 nlrWorldRay=inverseTransformDirection(reflect(-normalize(vViewPosition),normalize(normal)),viewMatrix);${variable}=nlrReflection(${variable},nlrWorldPoint,nlrWorldRay);}\n`+mark);
 };
 m.customProgramCacheKey=()=> (key?.call(m)||'')+';native-local-reflection-v46-depth';m.needsUpdate=true;records.push({mat:m,tag,old,key,from:from.kind,to:to.kind});}});
 if(records.length!==2)throw Error('Expected exactly two separate pinned hotel glass materials; found '+records.length);
 function setMode(name){const i=pins.modeOrder.indexOf(name);if(i<0)throw Error('Unknown local reflection mood');mode.value=i;}
 return {setMode,setEnabled:on=>active.value=on?1:0,audit:()=>({enabled:!!active.value,mode:pins.modeOrder[mode.value],materials:records.map(({tag,from,to})=>({tag,from,to})),textureBytesDecodedEstimate:pins.rows.reduce((n,r)=>n+r.width*r.atlasHeight*4,0),nativeGeometryUnchanged:true,limits:'Lower straight glass only, bounded geometry-aware reflection proxy. No copied source photos/dynamic pedestrian reflection; radiance authored low frequency. Real same-pose and translated visual selection pending.'}),dispose(){for(const r of records){r.mat.onBeforeCompile=r.old;r.mat.customProgramCacheKey=r.key;r.mat.needsUpdate=true;}for(const t of Object.values(textures))t.dispose();}};
}
