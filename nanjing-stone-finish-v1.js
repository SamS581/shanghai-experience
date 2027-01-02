/** NSF1: native matte-granite source finish for V35 and the existing V70
 * shared planar reflector. Preserve all exact paver geometry, stripe/module
 * UVs, native CC0 map objects and original reflector framebuffer. Source
 * photo informs relative contrast only, no source pixels/material cloning. */
import * as T from 'three';
import {makeModules} from './nanjing-paving-v35.js';
import {makeFinishModules} from './nanjing-paving-v56.js';
const sourceKey='nanjing-measured-format-granite-v35';
const pins={position:'586f47e2',uv:'edfeec34',normal:'cde2e158',index:'55a068e4'};
const fnv=arr=>{let h=2166136261;for(const x of new Uint8Array(arr.buffer,arr.byteOffset,arr.byteLength))h=Math.imul(h^x,16777619)>>>0;return h.toString(16).padStart(8,'0');};
function once(s,key,val){if(s.split(key).length!==2)throw Error('NSF1 exact shader source pin missing: '+key.slice(0,100));return s.replace(key,val);}
const hash=(q)=>{let x=Math.sin(q[0]*23.41+q[1]*77.13)*43758.53;return x-Math.floor(x);};
export function stoneSlabTone(hashValue){return .97+.06*hashValue;}
export function stoneCoherentCoverage(film,pool,roughness,joint){
 const matte=Math.min(1,Math.max(0,(roughness-.55)/.35)),coherent=film*(1-.58*matte*(1-pool));
 return Math.max(0,Math.min(.29,.02+.23*coherent+.12*pool))*(1-joint*.88*(1-pool));
}
export function stoneReflectionFilter(pool,roughness){return (5.0-4.25*pool)*(.75+.5*roughness);}
export function slabOffset(block,tile){const q=[block[0]*12+tile[0],block[1]*12+tile[1]];return [hash([q[0]+37.75,q[1]+13.25]),hash([q[0]+9.5,q[1]+71.5])];}
export function checkNanjingStoneSource(paver,{source='v35'}={}){
 if(!['v35','v56'].includes(source))throw Error('NSF1 explicit native source selection required');
 const v56=source==='v56',wantKey=sourceKey+(v56?':source-finish-v56':''),wantColor=v56?0xede9e0:0xd2c0aa,wantNormal=v56?1.10:.62;
 if(!paver?.isMesh||paver.name!=='Nanjing East Extension continuous directional stone candidate')throw Error('NSF1 exact source paver required');
 const g=paver.geometry,m=paver.material;
 if(!m?.isMeshStandardMaterial||m.customProgramCacheKey()!==wantKey||m.color.getHex()!==wantColor||m.roughness!==.92||m.metalness!==0||m.side!==T.DoubleSide||m.normalScale.x!==wantNormal||m.normalScale.y!==wantNormal)throw Error('NSF1 exact selected '+source+' source material changed');
 if(!g.index||g.index.count!==17280||g.groups.length||g.drawRange.start!==0||g.drawRange.count!==Infinity||Object.keys(g.morphAttributes).length||Object.keys(g.attributes).length!==3||Object.keys(g.attributes).some(k=>!pins[k])||Object.entries(g.attributes).some(([k,a])=>a.count!==3059||fnv(a.array)!==pins[k])||fnv(g.index.array)!==pins.index)throw Error('NSF1 exact native source positions/indices/UV/normal changed');
 for(const k of ['map','normalMap','roughnessMap']){
  const t=m[k];if(!t?.isTexture||t.wrapS!==T.RepeatWrapping||t.wrapT!==T.RepeatWrapping||t.repeat.x!==5.6||t.repeat.y!==5.6||t.offset.lengthSq()!==0||t.center.lengthSq()!==0||t.rotation!==0||t.colorSpace!==(k==='map'?T.SRGBColorSpace:T.NoColorSpace))throw Error('NSF1 original physical scan texture sampler changed: '+k);
 }
 const probe={uniforms:{},vertexShader:'#include <common>\n#include <project_vertex>',fragmentShader:'#include <common>\n#include <map_fragment>\n#include <roughnessmap_fragment>\n#include <normal_fragment_maps>'};m.onBeforeCompile(probe);
 const lut=probe.uniforms.n33Tiles?.value,expected=makeModules().data;
 if(!lut?.isDataTexture||lut.image.width!==96||lut.image.height!==12||lut.image.data.length!==expected.length||lut.image.data.some((v,i)=>v!==expected[i])||!Number.isFinite(probe.uniforms.n33Wet?.value))throw Error('NSF1 exact module LUT/wet field source changed');
 let finishUniform=null;
 if(v56){finishUniform=probe.uniforms.finish56Tiles;const data=makeFinishModules().data,tex=finishUniform?.value;if(!tex?.isDataTexture||tex.image.width!==96||tex.image.height!==12||tex.image.data.length!==data.length||tex.image.data.some((v,i)=>v!==data[i]))throw Error('NSF1 exact selected V56 finish LUT changed');}
 return {g,m,lut,finishUniform,probe,wantKey};
}
const offsetGLSL=(h,block,tile)=>`vec2 nsSlab=${block}*12.+${tile}.xy;
   vec2 nsShift=vec2(${h}(nsSlab+vec2(37.75,13.25)),${h}(nsSlab+vec2(9.5,71.5)));`;
function shiftedChunk(chunk,sampler,uv){
 const s=`texture2D( ${sampler}, ${uv} )`;
 // In Three's tangent/object normal branches a source-identical sampler
 // call appears twice; both receive the same rigid location and footprint.
 const n=chunk.split(s).length-1,expected=sampler==='normalMap'?2:1;
 if(n!==expected)throw Error('NSF1 pinned Three shader chunk changed: '+sampler);
 return chunk.split(s).join(`textureGrad( ${sampler}, ${uv}+nsShift, dFdx(${uv}), dFdy(${uv}) )`);
}
export function compileStoneFinish(shader){
 let fs=shader.fragmentShader;
 // Existing source computes tile identity immediately after albedo map.
 // Move only that include after the identical tile lookup, then translate
 // physical scan UVs within each slab. Explicit original UV derivatives
 // avoid discontinuous tile offsets destroying distance mip filtering.
 fs=once(fs,'#include <map_fragment>','');
 fs=once(fs,'vec2 n33Within=(n33Local-n33Tile.xy)*.15;',`${offsetGLSL('n33Hash','n33Block','n33Tile')}
   ${shiftedChunk(T.ShaderChunk.map_fragment,'map','vMapUv')}
   vec2 n33Within=(n33Local-n33Tile.xy)*.15;`);
 fs=once(fs,'#include <roughnessmap_fragment>',shiftedChunk(T.ShaderChunk.roughnessmap_fragment,'roughnessMap','vRoughnessMapUv'));
 fs=once(fs,'#include <normal_fragment_maps>',shiftedChunk(T.ShaderChunk.normal_fragment_maps,'normalMap','vNormalMapUv'));
 fs=once(fs,'float n33Variance=.93+.14*n33Hash(n33Block*12.+n33Tile.xy);','float n33Variance=.97+.06*n33Hash(n33Block*12.+n33Tile.xy);');
 // Preserve existing exactly authored stripe width/color and macro/pore term.
 // Sharp near seam is photo-informed shade, derivative attenuation retained.
 fs=once(fs,'diffuseColor.rgb*=1.-n33Seam*.20;','diffuseColor.rgb*=1.-n33Seam*.34;');
 fs=once(fs,'roughnessFactor=mix(max(.70,roughnessFactor),.31,n33Film);\n   roughnessFactor=mix(roughnessFactor,.10,n33Pool);','roughnessFactor=mix(max(.70,roughnessFactor),.54,n33Film);\n   roughnessFactor=mix(roughnessFactor,.21,n33Pool);');
 fs=once(fs,'normal=normalize(mix(normal,nonPerturbedNormal,clamp(n33Film*.40+n33Pool*.45,0.,.85)));','normal=normalize(mix(normal,nonPerturbedNormal,clamp(n33Film*.14+n33Pool*.57,0.,.80)));');
 shader.fragmentShader=fs;
}
export function buildStoneReflectionShader(s){
 // Same original V35 module boundaries and 0.5m scan metrics in mirror
 // source UV. Exactly shared source LUT and PBR scans, no duplicate image.
 s=once(s,'void main(){','uniform sampler2D nsTiles;uniform sampler2D nsNormal;uniform sampler2D nsRough;\nvoid main(){');
 const old=`float f35=.02+.98*pow(1.-facing,5.);
   float a35=clamp((.02+.23*film35+.12*pool35)*f35,0.,.29)*n35Fade;
   vec2 q35=vUv.xy/vUv.w;
   vec2 nr=(vec2(n35(n35Meters*5.1),n35(n35Meters.yx*6.3))-.5)*.009*(1.-pool35);
   q35+=nr;
   vec3 r35=texture2D(tDiffuse,q35).rgb*.40;
   float blur35=.0015+.005*(1.-pool35);
   r35+=(texture2D(tDiffuse,q35+vec2(blur35,0.)).rgb+texture2D(tDiffuse,q35-vec2(blur35,0.)).rgb+texture2D(tDiffuse,q35+vec2(0.,blur35)).rgb+texture2D(tDiffuse,q35-vec2(0.,blur35)).rgb)*.15;
   gl_FragColor=vec4(r35*vec3(.97),a35);`;
 const next=`// NSF1: exact nominal slab domain shared with V35.
   vec2 nsBlock=floor(n35Meters/1.8),nsLocal=mod(n35Meters,1.8)/.15;
   float nsModule=floor(8.*h35(nsBlock));vec2 nsCell=floor(nsLocal);
   vec4 nsTile=floor(texture2D(nsTiles,vec2((nsModule*12.+nsCell.x+.5)/96.,(nsCell.y+.5)/12.))*255.+.5);
   ${offsetGLSL('h35','nsBlock','nsTile')}
   vec2 nsWithin=(nsLocal-nsTile.xy)*.15;
   vec2 nsEdge=min(nsWithin,nsTile.zw*.15-nsWithin);
   float nsDist=min(nsEdge.x,nsEdge.y),nsAA=max(.001,max(fwidth(n35Meters.x),fwidth(n35Meters.y))*.66);
   float nsJoint=(1.-smoothstep(.0025,.0025+nsAA,nsDist))*min(1.,.005/max(.005,nsAA*2.));
   vec2 nsUV=n35Meters*2.;
   float nsRoughness=textureGrad(nsRough,nsUV+nsShift,dFdx(nsUV),dFdy(nsUV)).g;
   vec2 nsSlope=textureGrad(nsNormal,nsUV+nsShift,dFdx(nsUV),dFdy(nsUV)).xy*2.-1.;
   // The existing source roughness map supplies film/coherent fraction;
   // on pool-covered regions preserve the original stronger reflection.
   float nsMatte=clamp((nsRoughness-.55)/.35,0.,1.);
   float nsCoherent=film35*(1.-.58*nsMatte*(1.-pool35));
   float f35=.02+.98*pow(1.-facing,5.);
   float a35=clamp((.02+.23*nsCoherent+.12*pool35)*f35,0.,.29)*n35Fade;
   // Porous recessed nominal joints interrupt the coherent film unless
   // locally water-filled; use the same subpixel area filter as paver.
   a35*=1.-nsJoint*.88*(1.-pool35);
   vec2 nsTexel=vec2(1./512.,1./384.);
   vec2 q35=vUv.xy/vUv.w+nsSlope*nsTexel*2.*(1.-pool35);
   vec2 nsBlur=nsTexel*mix(5.,.75,pool35)*(.75+.5*nsRoughness);
   vec3 r35=texture2D(tDiffuse,q35).rgb*.40;
   r35+=(texture2D(tDiffuse,q35+vec2(nsBlur.x,0.)).rgb+texture2D(tDiffuse,q35-vec2(nsBlur.x,0.)).rgb+texture2D(tDiffuse,q35+vec2(0.,nsBlur.y)).rgb+texture2D(tDiffuse,q35-vec2(0.,nsBlur.y)).rgb)*.15;
   gl_FragColor=vec4(r35*vec3(.97),a35);`;
 return once(s,old,next);
}
// V56 retains its source finish tile seed, both exact finish types, five
// source grooves and the selected longitudinal accent. Rigid translation
// uses that same finish seed for the physical map and planar receiver.
const shift56=`vec2 nsShift=vec2(finish56Hash(vec2(tile56.seed*79.3+37.75,13.25)),finish56Hash(vec2(tile56.seed*79.3+9.5,71.5)));`;
export function compileStoneFinish56(shader){
 let fs=shader.fragmentShader;
 fs=once(fs,'#include <map_fragment>','');
 fs=once(fs,'vec2 edge56=min(tile56.within,tile56.extent-tile56.within);',`${shift56}
   ${shiftedChunk(T.ShaderChunk.map_fragment,'map','vMapUv')}
   vec2 edge56=min(tile56.within,tile56.extent-tile56.within);`);
 fs=once(fs,'#include <roughnessmap_fragment>',shiftedChunk(T.ShaderChunk.roughnessmap_fragment,'roughnessMap','vRoughnessMapUv'));
 fs=once(fs,'#include <normal_fragment_maps>',shiftedChunk(T.ShaderChunk.normal_fragment_maps,'normalMap','vNormalMapUv'));
 fs=once(fs,'float tileTone56=.92+.16*tile56.seed;','float tileTone56=.97+.06*tile56.seed;');
 fs=once(fs,'diffuseColor.rgb*=1.-seam56*.27-groove56*.11;','diffuseColor.rgb*=1.-seam56*.34-groove56*.11;');
 shader.fragmentShader=fs;
}
export function stoneCoherentCoverage56(coverage,pore,finish,roughness,seam,groove){
 const smooth=(a,b,x)=>{const t=Math.min(1,Math.max(0,(x-a)/(b-a)));return t*t*(3-2*t);};
 const matte=Math.min(1,Math.max(0,(roughness-.55)/.35)),saturated=smooth(.42,.72,pore);
 return coverage*(1-.52*matte*(1-finish)*(1-saturated))*(1-.88*seam*(1-saturated))*(1-.60*groove*(1-saturated));
}
export function buildStoneReflectionShader56(s){
 s=once(s,'void main(){','uniform sampler2D nsNormal;uniform sampler2D nsRough;\nvoid main(){');
 s=once(s,'vec2 warp56=(vec2(finish56Noise(n35Meters*5.1),finish56Noise(n35Meters.yx*6.3))-.5)*texel56*mix(2.4,.42,tile56.finish)*(1.-.6*coverage56);',`${shift56}
   vec2 nsUV=n35Meters*2.;
   float nsRoughness=textureGrad(nsRough,nsUV+nsShift,dFdx(nsUV),dFdy(nsUV)).g;
   vec2 nsSlope=textureGrad(nsNormal,nsUV+nsShift,dFdx(nsUV),dFdy(nsUV)).xy*2.-1.;
   vec2 warp56=nsSlope*texel56*mix(2.,.42,tile56.finish)*(1.-.6*coverage56);`);
 s=once(s,'float blur56=mix(3.2,1.15,tile56.finish)*(1.-.22*pore56);','float blur56=mix(4.8*(.75+.5*nsRoughness),1.15,tile56.finish)*(1.-.22*pore56);');
 s=once(s,'float a56=clamp((coverage56+tile56.finish*.025*(1.-n35Wet))*finish56WaterFresnel(facing),0.,.62)*n35Fade*edge56;',`
   // Exact V56 joint/groove area masks, shared nominal groove placement.
   vec2 nsEdge=min(tile56.within,tile56.extent-tile56.within);
   float nsJointDist=min(nsEdge.x,nsEdge.y),nsAA=max(.001,max(fwidth(n35Meters.x),fwidth(n35Meters.y))*.66);
   float nsSeam=(1.-smoothstep(.0025,.0025+nsAA,nsJointDist))*min(1.,.005/max(.005,nsAA*2.));
   float nsGp=tile56.within.y*6./tile56.extent.y,nsGi=floor(nsGp+.5);
   float nsGd=abs((nsGp-nsGi)*tile56.extent.y/6.),nsGa=max(.0006,fwidth(n35Meters.y)*.65);
   float nsGm=tile56.finish*step(1.,nsGi)*(1.-step(6.,nsGi))*smoothstep(.013,.025,nsEdge.x);
   float nsGroove=nsGm*(1.-smoothstep(.0015,.0015+nsGa,nsGd))*min(1.,.003/max(.003,2.*nsGa));
   float nsMatte=clamp((nsRoughness-.55)/.35,0.,1.);
   float nsSat=smoothstep(.42,.72,pore56);
   float nsCoherent=coverage56*(1.-.52*nsMatte*(1.-tile56.finish)*(1.-nsSat));
   float a56=clamp((nsCoherent+tile56.finish*.025*(1.-n35Wet))*finish56WaterFresnel(facing),0.,.62)*n35Fade*edge56;
   a56*=(1.-.88*nsSeam*(1.-nsSat))*(1.-.60*nsGroove*(1.-nsSat));`);
 return s;
}
export function patchNanjingStoneFinishV1(paver,reflector,{enabled=false,source='v35'}={}){
 const v56=source==='v56',{m,g,lut,finishUniform,probe,wantKey}=checkNanjingStoneSource(paver,{source}),rm=reflector?.material,target=reflector?.getRenderTarget?.();
 if(!reflector?.isReflector||!rm?.isShaderMaterial||target?.width!==512||target?.height!==384||rm.uniforms.tDiffuse?.value!==target.texture||!['n35On','n35Fade','n35Wet','tDiffuse'].every(k=>rm.uniforms[k])||!rm.vertexShader.includes('n35Meters=uv*2.8;')||['nsTiles','nsNormal','nsRough'].some(k=>k in rm.uniforms))throw Error('NSF1 exact V70 shared native reflector required');
 if(v56?rm.uniforms.finish56Tiles!==finishUniform:!!rm.uniforms.finish56Tiles)throw Error('NSF1 exact selected reflector finish ownership changed');
 const original=m.onBeforeCompile,key=m.customProgramCacheKey,fragment=rm.fragmentShader;
 // Preflight native source replacement before any live mutation.
 const patch=v56?compileStoneFinish56:compileStoneFinish;
 patch(probe);const replacement=(v56?buildStoneReflectionShader56:buildStoneReflectionShader)(fragment),u={nsNormal:{value:m.normalMap},nsRough:{value:m.roughnessMap}};
 if(!v56)u.nsTiles={value:lut};
 const wrapped=function(sh,r){original.call(this,sh,r);if(sh.uniforms.n33Tiles.value!==lut||v56&&sh.uniforms.finish56Tiles!==finishUniform)throw Error('NSF1 runtime exact source LUT changed');patch(sh);},candidateKey=()=>wantKey+':nanjing-stone-finish-v1';
 let active=false,disposed=false;
 function audit(){return {active,selectedSource:source,sourcePaverGeometryUnchanged:paver.geometry===g,sourceMaterialUnchanged:paver.material===m,sourceTileLUTShared:active&&(v56?rm.uniforms.finish56Tiles===finishUniform:rm.uniforms.nsTiles===u.nsTiles),sourceV56FinishPreserved:v56&&rm.uniforms.finish56Tiles===finishUniform,sourceScanShared:active&&rm.uniforms.nsNormal?.value===m.normalMap&&rm.uniforms.nsRough?.value===m.roughnessMap,sourceTextureScaleM:.5,sourceTriangles:g.index.count/3,sourcePositionIndexUVNormalPins:pins,sourceGeometryAndUVPreserved:true,oneReflectionTarget:reflector.getRenderTarget()===target,sourceStripePreserved:true,sourceWetnessFieldsPreserved:true,limits:'Authentic CC0 analog stone, rigid per-tile image translation preserving true scale and derivatives; source-informed relative grout contrast and reduced random tile shift; physical coherent wet finish inferred from anti-slip matte source not measured BRDF.'};}
 function setEnabled(on){
  if(disposed)throw Error('NSF1 disposed');
  if(paver.geometry!==g||paver.material!==m||reflector.material!==rm||m.onBeforeCompile!==(active?wrapped:original)||m.customProgramCacheKey!==(active?candidateKey:key)||rm.fragmentShader!==(active?replacement:fragment)||(v56?rm.uniforms.finish56Tiles!==finishUniform:!!rm.uniforms.finish56Tiles)||Object.entries(u).some(([k,v])=>active?rm.uniforms[k]!==v:k in rm.uniforms))throw Error('NSF1 source shader/geometry ownership conflict');
  on=!!on;if(on===active)return audit();
  m.onBeforeCompile=on?wrapped:original;m.customProgramCacheKey=on?candidateKey:key;
  rm.fragmentShader=on?replacement:fragment;if(on)Object.assign(rm.uniforms,u);else for(const k in u)delete rm.uniforms[k];
  m.needsUpdate=true;rm.needsUpdate=true;active=on;return audit();
 }
 try{setEnabled(enabled);}catch(e){throw e;}
 return {setEnabled,audit,dispose(){if(!disposed){setEnabled(false);disposed=true;}}};
}
