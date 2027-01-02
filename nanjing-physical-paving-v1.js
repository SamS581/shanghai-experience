/** NPM1: native selected V56 physical stone satin/roughness and source-massing
 * daylight sun + cosine-sky visibility. Independent switches, original exact
 * geometry/material owner/UV/texture and mirror target untouched. */
import * as T from 'three';
import {checkNanjingStoneSource} from './nanjing-stone-finish-v1.js';
export const VISIBILITY_SHA='257669643f919f99195d2b07fe71f9f65733d42e9a5c8e679e3c84cd1b2ca98d';
export const FIELD=Object.freeze({width:96,height:448,xmin:-13,xmax:13,arcMin:0,arcMax:112,sourceArc:80,rayMax:240,sunAzimuth:260,sunElevation:16,skyAzimuths:48});
export const BASE_TINT=0xede9e0,STONE_TINT=0xd5c6b6;
export const WALL_BOUNCE=.28; // broad conservative uncalibrated diffuse wall-bounce bound
const a=260*Math.PI/180,e=16*Math.PI/180;
export const SUN_WORLD_DIRECTION=[-Math.sin(a)*Math.cos(e),Math.sin(e),Math.cos(a)*Math.cos(e)];
export const ALBEDO_RATIO=new T.Color(STONE_TINT).toArray().map((v,j)=>v/new T.Color(BASE_TINT).toArray()[j]);
const clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
function smooth(a,b,x){const t=clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
export function materialStoneRoughness(source,finish,wet,seam=0,groove=0){
  const rough=finish>=.5?clamp(.65+(source-.75)*.18,.60,.71):Math.max(.79,source);
  const target=finish>=.5?.38:.58,wetR=rough+(target-rough)*clamp(wet,0,1),mask=clamp(seam*.68+groove*.35,0,1);
  return wetR+(.91-wetR)*mask;
}
export function fieldWeight(l,arc){return (1-smooth(88,112,arc))*(1-smooth(11.5,13,Math.abs(l)))*smooth(-.2,0,arc);}
export function skyIrradianceScale(skyVisible){return WALL_BOUNCE+(1-WALL_BOUNCE)*clamp(skyVisible,0,1);}
export function visibilityScales({l,arc,sunVisible,skyVisible,day,actualSun=true}){let w=fieldWeight(l,arc)*(day?1:0);return {direct:1+w*((actualSun?clamp(sunVisible,0,1):1)-1),hemi:1+w*(skyIrradianceScale(skyVisible)-1)};}
export function createVisibilityTexture(bytes){
 if(!(bytes instanceof Uint8Array)||bytes.length!==FIELD.width*FIELD.height*4)throw Error('NPM1 invalid visibility dimensions');
 for(let i=0;i<bytes.length;i+=4)if(bytes[i+2]!==0||bytes[i+3]!==255)throw Error('NPM1 invalid fixed channel data');
 const t=new T.DataTexture(bytes,FIELD.width,FIELD.height,T.RGBAFormat,T.UnsignedByteType);t.colorSpace=T.NoColorSpace;t.minFilter=t.magFilter=T.LinearFilter;t.wrapS=t.wrapT=T.ClampToEdgeWrapping;t.generateMipmaps=false;t.flipY=false;t.needsUpdate=true;return t;
}
export async function loadNPM1Visibility(path='./nanjing-physical-paving-v1-assets/visibility.rgba8'){
 const res=await fetch(path,{credentials:'same-origin',redirect:'error'});if(!res.ok)throw Error('NPM1 missing visibility resource');const bytes=new Uint8Array(await res.arrayBuffer()),sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),b=>b.toString(16).padStart(2,'0')).join('');if(sha!==VISIBILITY_SHA)throw Error('NPM1 visibility SHA mismatch');return createVisibilityTexture(bytes);
}
function once(s,key,next){if(s.split(key).length!==2)throw Error('NPM1 exact selected V56 shader pin missing: '+key.slice(0,100));return s.replace(key,next);}
export function patchNPM1Fragment(sh){
 let fs=sh.fragmentShader;
 fs=once(fs,'varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;',`varying vec2 n33Meters;uniform float n33Wet;uniform sampler2D n33Tiles;\n uniform float npMaterial,npTransport,npDay;uniform sampler2D npVisibility;uniform vec3 npAlbedoRatio;`);
 fs=once(fs,'float tileTone56=.92+.16*tile56.seed;','float tileTone56=mix(.92+.16*tile56.seed,.965+.07*tile56.seed,npMaterial);');
 // Reduce high albedo tint to muted beige scan analog. Same native CC0 map;
 // measured source defines anti-slip satin, not a polished mirror crop.
 // N12 source photograph shows a slender lighter cool stone accent, not a dark blue stripe. Existing inferred offset/width unchanged.
 fs=once(fs,'diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(.82,.88,.92),band56*.65);','diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*mix(vec3(.82,.88,.92),vec3(1.13,1.19,1.23),npMaterial),band56*.65);');
 fs=once(fs,'diffuseColor.rgb*=1.-seam56*.27-groove56*.11;',`diffuseColor.rgb*=1.-seam56*mix(.27,.34,npMaterial)-groove56*.11;\n diffuseColor.rgb*=mix(vec3(1.),npAlbedoRatio,npMaterial);`);
 fs=once(fs,'float roughBase56=mix(max(.76,roughnessFactor),.51+(roughnessFactor-.75)*.32,tile56.finish);',`float npRoughBase=mix(max(.79,roughnessFactor),clamp(.65+(roughnessFactor-.75)*.18,.60,.71),tile56.finish);\n float roughBase56=mix(mix(max(.76,roughnessFactor),.51+(roughnessFactor-.75)*.32,tile56.finish),npRoughBase,npMaterial);`);
 fs=once(fs,'roughnessFactor=mix(roughBase56,mix(.55,.28,tile56.finish),wet56);','roughnessFactor=mix(roughBase56,mix(mix(.55,.28,tile56.finish),mix(.58,.38,tile56.finish),npMaterial),wet56);');
 fs=once(fs,'normal=normalize(mix(normal,nonPerturbedNormal,clamp(tile56.finish*.54+wet56*.34,0.,.84)));',`normal=normalize(mix(normal,nonPerturbedNormal,clamp(tile56.finish*mix(.54,.28,npMaterial)+wet56*.34,0.,.84)));`);
 // Nominal 5mm joint retained, sub-mm bevel shadow/normal only. Physically
 // inferred 1.5mm edge transition, area fade prevents distance dark grid.
 fs=once(fs,'normal=normalize(normal-tbn[1]*grooveSlope56);',`normal=normalize(normal-tbn[1]*grooveSlope56);\n    float npEdgeDistance=min(edge56.x,edge56.y);\n    float npEdgeSlope=npMaterial*.24*smoothstep(.0020,.0028,npEdgeDistance)*(1.-smoothstep(.0032,.0040,npEdgeDistance))*min(1.,.003/max(.003,aa56*2.));\n    vec3 npOutward=edge56.x<edge56.y?tbn[0]*(tile56.within.x<tile56.extent.x*.5?-1.:1.):tbn[1]*(tile56.within.y<tile56.extent.y*.5?-1.:1.);\n    normal=normalize(normal+npOutward*npEdgeSlope);`);
 // Exact r188/R188-derived code path. Apply visibility only to the actual
 // directional sun when its world direction matches the source az/el. No
 // point/spot/ambient/light-probe multiplier and no dusk/night attenuation.
 const direct='getDirectionalLightInfo( directionalLight, directLight );',hemi='irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );';
 let chunk=T.ShaderChunk.lights_fragment_begin;
 chunk=once(chunk,direct,`${direct}\n directLight.color*=mix(1.,npVis.r,npVisibilityWeight*step(.99998,dot(transformNormalByInverseViewMatrix(directLight.direction,viewMatrix),vec3(${SUN_WORLD_DIRECTION.map(x=>x.toFixed(8)).join(',')}))));`);
 chunk=once(chunk,hemi,'irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal )*mix(1.,'+WALL_BOUNCE.toFixed(2)+'+'+(1-WALL_BOUNCE).toFixed(2)+'*npVis.g,npVisibilityWeight);');
 fs=once(fs,'#include <lights_fragment_begin>',`vec2 npUV=vec2((n33Meters.x+13.)/26.,n33Meters.y/112.);\n vec2 npVis=texture2D(npVisibility,clamp(npUV,vec2(0.),vec2(1.))).rg;\n float npVisibilityWeight=npTransport*npDay*(1.-smoothstep(88.,112.,n33Meters.y))*(1.-smoothstep(11.5,13.,abs(n33Meters.x)))*smoothstep(-.2,0.,n33Meters.y);\n ${chunk}`);
 sh.fragmentShader=fs;
}
export function patchNPM1Reflector(s){
 s=once(s,'void main(){','uniform float npMaterial;\nvoid main(){');
 s=once(s,'float blur56=mix(3.2,1.15,tile56.finish)*(1.-.22*pore56);','float blur56=mix(mix(3.2,1.15,tile56.finish),mix(3.8,2.1,tile56.finish),npMaterial)*(1.-.22*pore56);');
 s=once(s,'float a56=clamp((coverage56+tile56.finish*.025*(1.-n35Wet))*finish56WaterFresnel(facing),0.,.62)*n35Fade*edge56;','float a56=clamp((coverage56+tile56.finish*.025*(1.-n35Wet)*(1.-npMaterial))*finish56WaterFresnel(facing),0.,.62)*n35Fade*edge56;');
 return s;
}
export function installNPM1(paver,reflector,texture){
 const {m,g,lut,finishUniform,probe,wantKey}=checkNanjingStoneSource(paver,{source:'v56'}),rm=reflector?.material,target=reflector?.getRenderTarget?.();
 if(!texture?.isDataTexture||texture.image.width!==FIELD.width||texture.image.height!==FIELD.height||texture.colorSpace!==T.NoColorSpace||texture.flipY||texture.generateMipmaps)throw Error('NPM1 exact linear input visibility field required');
 if(!reflector?.isReflector||!rm?.isShaderMaterial||target?.width!==512||target?.height!==384||rm.uniforms.tDiffuse?.value!==target.texture||!['n35On','n35Fade','n35Wet','tDiffuse'].every(k=>rm.uniforms[k])||rm.uniforms.finish56Tiles!==finishUniform||!rm.vertexShader.includes('n35Meters=uv*2.8;')||'npMaterial' in rm.uniforms)throw Error('NPM1 exact V70 shared V56 reflector required');
 const old=m.onBeforeCompile,key=m.customProgramCacheKey,fragment=rm.fragmentShader;
 // Preflight exact source GLSL before touching live state. NSF1 independent.
 probe.fragmentShader+='\n#include <lights_fragment_begin>';
 patchNPM1Fragment(probe);const replacement=patchNPM1Reflector(fragment);
 const u={npMaterial:{value:0},npTransport:{value:0},npDay:{value:0},npVisibility:{value:texture},npAlbedoRatio:{value:new T.Vector3(...ALBEDO_RATIO)}};
 const wrapped=function(sh,r){old.call(this,sh,r);if(sh.uniforms.n33Tiles?.value!==lut||sh.uniforms.finish56Tiles!==finishUniform)throw Error('NPM1 selected source LUT ownership changed');Object.assign(sh.uniforms,u);patchNPM1Fragment(sh);};
 const candidateKey=()=>wantKey+':nanjing-physical-paving-v1';let active=false,disposed=false,mode=null;
 function audit(){return {active,material:!!u.npMaterial.value,transport:!!u.npTransport.value,mode:mode,transportDay:!!u.npDay.value,geometryOriginal:paver.geometry===g,materialOriginal:paver.material===m,nativeTriangles:g.index.count/3,sameMirrorTarget:reflector.getRenderTarget()===target,sameV56LUT:rm.uniforms.finish56Tiles===finishUniform,newGeometryTriangles:0,newRenderPasses:0,visibilityBytes:texture.image.data.length,visibilitySha:VISIBILITY_SHA,originalTextureObjects:['map','normalMap','roughnessMap'].every(k=>m[k]?.isTexture),newAlbedoTint:STONE_TINT,skyDirections:FIELD.skyAzimuths,sourceSun:[FIELD.sunAzimuth,FIELD.sunElevation],limit:'Authored relative stone finish, preserved exact source format/stripe/grooves; mapped approximate extruded massing daylight direct/sky visibility and bounded diffuse wall bounce, not surveyed photometry. No new geometry, physical reflection target or dusk/night transport change.'};}
 function assertOwnership(){if(paver.geometry!==g||paver.material!==m||reflector.material!==rm||rm.uniforms.finish56Tiles!==finishUniform||reflector.getRenderTarget()!==target||m.onBeforeCompile!==(active?wrapped:old)||m.customProgramCacheKey!==(active?candidateKey:key)||rm.fragmentShader!==(active?replacement:fragment)||(active?rm.uniforms.npMaterial!==u.npMaterial:'npMaterial' in rm.uniforms))throw Error('NPM1 source geometry/shader ownership conflict');}
 function setOptions({material=false,transport=false}={}){if(disposed)throw Error('NPM1 disposed');assertOwnership();const on=!!material||!!transport;u.npMaterial.value=+!!material;u.npTransport.value=+!!transport;if(on!==active){m.onBeforeCompile=on?wrapped:old;m.customProgramCacheKey=on?candidateKey:key;rm.fragmentShader=on?replacement:fragment;if(on)rm.uniforms.npMaterial=u.npMaterial;else delete rm.uniforms.npMaterial;m.needsUpdate=rm.needsUpdate=true;active=on;}return audit();}
 return {setOptions,setMode(next){if(!['day','dusk','night'].includes(next))throw Error('NPM1 invalid source mode');mode=next;u.npDay.value=next==='day'?1:0;return audit();},audit,dispose(){if(!disposed){setOptions();texture.dispose();disposed=true;}}};
}
