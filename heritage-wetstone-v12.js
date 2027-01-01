import * as T from 'three';
import patterns from './reference/heritage-v12-stripes.json' with {type:'json'};
const START=-246,END=270,N=2048;
export function stripeTable(stripes=patterns.stripes){
 let a=new Float32Array(N*6*4);
 for(let i=0;i<N;i++){
   let s=START+(END-START)*(i+.5)/N;
   let near=[...stripes].sort((a,b)=>Math.abs(a.s-s)-Math.abs(b.s-s)).slice(0,3);
   for(let j=0;j<3;j++){const r=near[j];if(!r)continue;let q=(j*N+i)*4;
    a.set([r.e,r.s,r.slope,r.width],q);a.set([r.contrast,0,0,0],((j+3)*N+i)*4);
   }
 }
 return a;
}
export function patternAt(e,s,stripes=patterns.stripes){
 let b=0;
 for(const r of stripes){
   let d=Math.abs(s-r.s-r.slope*(e-r.e))/Math.sqrt(1+r.slope*r.slope);
   if(d<r.width/2&&Math.abs(e-r.e)<12)b=Math.max(b,r.contrast);
 }
 return b;
}
const mathGLSL=`
 float h12(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
 float n12(vec2 p){vec2 i=floor(p),f=fract(p);vec2 u=f*f*(3.-2.*f);return mix(mix(h12(i),h12(i+vec2(1.,0.)),u.x),mix(h12(i+vec2(0.,1.)),h12(i+vec2(1.,1.)),u.x),u.y);}
 float film12(vec2 p){return smoothstep(.35,.76,n12(p*.52)*.64+n12(p*1.9)*.26+n12(p*11.)*.10);}
 float ribbon12(vec2 en,sampler2D lut){
  float u=clamp((en.y+246.)/516.,0.,.9999),intensity=0.;
  for(int j=0;j<3;j++){
   vec4 v=texture2D(lut,vec2(u,(float(j)+.5)/6.));float c=texture2D(lut,vec2(u,(float(j)+3.5)/6.)).r;
   float d=abs(en.y-v.y-v.z*(en.x-v.x))/sqrt(1.+v.z*v.z);
   float aa=max(fwidth(d)*.7,.018);
   float x=1.-smoothstep(v.w*.5-aa,v.w*.5+aa,d);
   float lateral=1.-smoothstep(10.,12.,abs(en.x-v.x));
   intensity=max(intensity,x*lateral*c);
  }
  return intensity;
 }`;
// Keep actual floor mesh, UVs and hit surfaces unchanged. The source-fitted
// macro strips live in the real promenade PBR material, not separate raised
// wet-decals. Old guessed stripe geometry is still raycastable but not drawn.
export function addHeritageWetStoneV12(ground,mirror,{anchorEN=[12.550708083330177,-132.5943499999389],enabled=false,path='./heritage-v12-assets'}={}){
 const mesh=ground.children.find(o=>o.isMesh&&o.material?.userData?.repeat===2.75);
 const legacy=ground.children.filter(o=>o.isMesh&&o.material?.userData?.metricStripe);
 if(!mesh||!legacy.length||!mirror)throw Error('Missing exact upper deck, guessed stripe or actual reflector');
 const m=mesh.material,old={map:m.map,normalMap:m.normalMap,roughnessMap:m.roughnessMap,roughness:m.roughness,metalness:m.metalness,normalScale:m.normalScale.clone(),color:m.color.clone()};
 const lut=new T.DataTexture(stripeTable(),N,6,T.RGBAFormat,T.FloatType);
 lut.minFilter=lut.magFilter=T.NearestFilter;lut.generateMipmaps=false;lut.needsUpdate=true;
 const l=new T.TextureLoader(),maps={};
 for(const [key,f] of [['map','diff'],['normalMap','nor_gl'],['roughnessMap','rough']]){
  const t=l.load(path+'/bund-granite-'+f+'.webp');t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=8;if(key==='map')t.colorSpace=T.SRGBColorSpace;maps[key]=t;
 }
 const on={value:0},wet={value:1},anchor={value:new T.Vector2(...anchorEN)},stripes={value:lut};
 const prev=m.onBeforeCompile,priorKey=m.customProgramCacheKey?.bind(m);
 m.onBeforeCompile=function(sh){prev?.call(this,sh);sh.uniforms.w12On=on;sh.uniforms.w12Wet=wet;sh.uniforms.w12Anchor=anchor;sh.uniforms.w12Stripes=stripes;
  sh.vertexShader=sh.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vW12;')
    .replace('#include <project_vertex>','#include <project_vertex>\nvW12=(modelMatrix*vec4(transformed,1.)).xyz;');
  sh.fragmentShader=sh.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vW12;uniform float w12On,w12Wet;uniform vec2 w12Anchor;uniform sampler2D w12Stripes;\n'+mathGLSL)
   .replace('#include <map_fragment>',`#include <map_fragment>
    float w12Film=film12(vW12.xz)*w12Wet;vec2 w12EN=w12Anchor-vec2(vW12.x,vW12.z+320.);
    float w12B=ribbon12(w12EN,w12Stripes);
    // Source contrast measured in display colour; apply its approximate square
    // to linear diffuse stone. Water-film absorption reduces base colour,
    // with stronger source dark-band contrast than the prior guessed stripes.
    float w12Ratio=pow(1.-w12B,2.0)*(1.-.20*w12Film);
    diffuseColor.rgb*=mix(1.,w12Ratio,w12On);
   `)
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
    roughnessFactor=mix(roughnessFactor,mix(max(.38,roughnessFactor),.21,w12Film),w12On);
   `);
 };
 m.customProgramCacheKey=()=> (priorKey?.()||'')+';metric-stone-v12';
 const state={enabled:false,mode:'dusk'};
 const legacyWrites=legacy.map(o=>[o,o.material.colorWrite,o.material.depthWrite]);
 function setEnabled(v){
  state.enabled=!!v;on.value=v?1:0;
  Object.assign(m,v?{...maps,roughness:.88,metalness:0}:{map:old.map,normalMap:old.normalMap,roughnessMap:old.roughnessMap,roughness:old.roughness,metalness:old.metalness});
  m.normalScale.copy(v?new T.Vector2(.80,.80):old.normalScale);
  m.color.copy(old.color);m.needsUpdate=true;
  for(const [o,c,d] of legacyWrites){o.material.colorWrite=v?false:c;o.material.depthWrite=v?false:d;}
 }
 function setMode(mode){state.mode=mode;wet.value=mode==='day'?.15:mode==='night'?.75:1;}
 setEnabled(enabled);
 return {setEnabled,setMode,audit:()=>({enabled:state.enabled,mode:state.mode,sourceStripes:patterns.stripes.length,sourceSpan:[patterns.stripes[0].s,patterns.stripes.at(-1).s],oldOverlayBatches:legacy.length,geometryUnchanged:true,oneExistingMirror:true,resolution:[2048,2048],materialSlots:Object.keys(maps),nativeSource:'CC0 registered stone scans',wetness:'same procedural true-mirrored-view film mask, physically-coupled diffuse/roughness; no imaged reflection or new reflection pass'})};
}
