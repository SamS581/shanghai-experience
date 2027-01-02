import * as T from 'three';
// These exact fractions are the already-normalized V30 shared private HDR
// manifest values. The shared source is relative radiance, not absolute lux.
export const SOURCE_CROWD_LIGHTING_V21=Object.freeze({
 day:Object.freeze({hemiRetain:.55,environmentIntensity:1,sourceSHA256:'3a55c5e28b2f9f2964769285d3e3ceede03dd5a7c29df97da8bc4f2503f8c707'}),
 dusk:Object.freeze({hemiRetain:.55,environmentIntensity:1,sourceSHA256:'fa77b65318f6a6ddbe542f03ebceb523be0e78ccf1a30ca971e50eabef0b119a'}),
 night:Object.freeze({hemiRetain:.70,environmentIntensity:1,sourceSHA256:'ef9da45984d422613e0f532ee1c3b46552279386816295d5a2aa66b2c0664075'})
});
const native=T.ShaderChunk.lights_pars_begin,first='return irradiance;',second='return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;';
const start=native.indexOf('vec3 getHemisphereLightIrradiance(');
if(start<0||!native.slice(start).includes(first)||!native.includes(second))throw Error('V21 expected pinned native hemisphere formula');
const patched=native.slice(0,start)+native.slice(start).replace(first,'return irradiance * v21HemiRetain;').replace(second,second.replace(';',' * v21HemiRetain;'));
const mapSlots=['map','normalMap','roughnessMap','metalnessMap','aoMap','lightMap','emissiveMap','alphaMap'];
function validate(m){if(!m.isMeshStandardMaterial||m.transparent||m.envMap||m.lightMap||m.metalness!==0||m.emissiveIntensity>0&&m.emissive&&Math.max(m.emissive.r,m.emissive.g,m.emissive.b)>0)throw Error('V21 expects source-only nonmetal opaque/cutout PBR material');
 if(m.map?.colorSpace!==T.SRGBColorSpace)throw Error('V21 source albedo role is not sRGB');
 for(const k of ['normalMap','roughnessMap','metalnessMap'])if(m[k]&&m[k].colorSpace!==T.NoColorSpace)throw Error('V21 source data-map role is not linear: '+k);
 if(!m.roughnessMap&&m.alphaTest<=0)throw Error('V21 missing expected source roughness map');}
function snapshot(m){return {map:m.envMap,intensity:m.envMapIntensity,compile:m.onBeforeCompile,key:m.customProgramCacheKey,retain:{value:1},color:m.color.toArray(),roughness:m.roughness,metalness:m.metalness,alphaTest:m.alphaTest,opacity:m.opacity,transparent:m.transparent,side:m.side,normalScale:m.normalScale.toArray(),materialMaps:Object.fromEntries(mapSlots.map(k=>[k,m[k]]))};}
function equalSource(m,s){return m.color.toArray().every((v,i)=>v===s.color[i])&&m.normalScale.toArray().every((v,i)=>v===s.normalScale[i])&&['roughness','metalness','alphaTest','opacity','transparent','side'].every(k=>m[k]===s[k])&&mapSlots.every(k=>m[k]===s.materialMaps[k]);}
/**
 * Review-only wrapper scoped to one V19 source cohort group. The shared
 * PMREM must come from the already verified owner V30-mode HDR, matching the
 * source SHA carried by the owner after decode. No new texture fetch or
 * disposal; caller must restore this wrapper before owner disposes crowd.
 * Do not enable V19's earlier separate crowdibl=shared at the same time.
 */
export function createSourceCrowdLightingV21(crowdGroup){
 if(!crowdGroup?.isGroup)throw Error('V21 source crowd group required');
 const records=new Map();
 crowdGroup.traverse(o=>{if(!o.isSkinnedMesh)return;for(const m of [].concat(o.material??[])){if(records.has(m))continue;validate(m);records.set(m,snapshot(m));}});
 if(records.size!==39)throw Error('V21 requires all 39 pinned source material primitives');
 let enabled=false,mode=null,borrowed=null,closed=false;
 function restoreRecord(m,s){m.envMap=s.map;m.envMapIntensity=s.intensity;m.onBeforeCompile=s.compile;m.customProgramCacheKey=s.key;s.retain.value=1;m.needsUpdate=true;}
 function setEnabled(on,{mood=mode,texture=borrowed,sourceSHA256=null}={}){
  if(closed)throw Error('V21 retired');
  if(!on){if(enabled)for(const [m,s] of records)restoreRecord(m,s);enabled=false;borrowed=null;mode=null;return audit();}
  const spec=SOURCE_CROWD_LIGHTING_V21[mood];
  if(!spec||sourceSHA256!==spec.sourceSHA256||!texture?.isTexture||texture.isPMREMTexture!==true||texture.isCubeTexture!==true)throw Error('V21 requires owner-pinned source-normalized PMREM texture for selected mood');
  // Validate source invariants and all prerequisites before any mutation.
  for(const [m,s] of records){if(!equalSource(m,s)||(!enabled&&m.envMap!==s.map))throw Error('V21 source material changed outside wrapper');}
  const wasEnabled=enabled,wasTexture=borrowed;for(const [m,s] of records){
   s.retain.value=spec.hemiRetain;m.envMap=texture;m.envMapIntensity=spec.environmentIntensity;
   if(!wasEnabled){m.onBeforeCompile=function(sh,r){s.compile?.call(m,sh,r);if(!sh.fragmentShader.includes('#include <lights_pars_begin>'))throw Error('V21 shader chunk missing');sh.uniforms.v21HemiRetain=s.retain;sh.fragmentShader=sh.fragmentShader.replace('#include <lights_pars_begin>','uniform float v21HemiRetain;\n'+patched);};
    m.customProgramCacheKey=()=> (s.key?.call(m)||'')+';v21-source-normalized-ibl';}
   if(!wasEnabled||wasTexture!==texture)m.needsUpdate=true;
  }
  enabled=true;mode=mood;borrowed=texture;return audit();
 }
 function audit(){return {enabled,mode,materials:records.size,sourceAlphaCutoutMaterials:[...records.keys()].filter(m=>m.alphaTest>0).length,sourceMapAndColorInvariant:[...records].every(([m,s])=>equalSource(m,s)),hemiRetain:enabled?SOURCE_CROWD_LIGHTING_V21[mode].hemiRetain:1,environmentIntensity:enabled?1:null,sourceSHA256:enabled?SOURCE_CROWD_LIGHTING_V21[mode].sourceSHA256:null,newAssetRequests:0,relativeOnly:true,limits:'Owner-borrowed source-normalized HDR, same V30 energy replacement across calibrated anchors; includes unchanged alpha test. No global scene lighting, source map, color, roughness, normal, alpha, geometry or exposure modification. Local occlusion not in shared HDR. Actual shader compile and visual proof pending.'};}
 function dispose(){if(closed)return;if(enabled)setEnabled(false);closed=true;records.clear();borrowed=null;}
 return {setEnabled,audit,dispose};
}
