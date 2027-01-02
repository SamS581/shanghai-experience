import * as T from 'three';
import mapPins from './reference/f10-spectral-map-pins.json' with {type:'json'};
// F10 original metric-band spectral gradient textures. Only existing Water
// normals/reflection sample are altered conditionally; no geometry, collision,
// source photographs, invented emitting billboards or sky code is touched.
const shader=`
uniform sampler2D f10Gravity, f10Chop, f10Capillary;
uniform float f10Enabled, f10Mode, f10Gain, f10Scatter, f10SlopeGain;
vec2 f10Rot(vec2 p,float a){float c=cos(a),s=sin(a);return vec2(c*p.x-s*p.y,s*p.x+c*p.y);}
vec3 f10Tap(sampler2D t,vec2 p,float tile,float rot,vec2 adv,vec2 offset){
 vec2 uv=f10Rot(p+adv*time,rot)/tile+offset;
 vec3 m=texture2D(t,uv).rgb;
 vec2 sl=(m.rg*255.-128.)/240.;
 vec2 slope=f10Rot(sl,-rot);
 // Third channel is the mip-filtered mean-square physical slope. Preserve
 // unresolved roughness when many subpixel wave facets average to zero.
 float variance=max(0.,m.b*.4-dot(sl,sl));
 return vec3(slope,variance);
}
vec3 f10Spectrum(vec2 p){
 // Distinct spatial wavelengths, rotated and non-commensurate tile scales,
 // two independent phase offsets per band, drift approximating visual wave
 // phase propagation. Not an ocean CFD solve or measured Huangpu wind.
 vec3 a=f10Tap(f10Gravity,p,61.44,.38,vec2(.93,.22),vec2(.073,.293));
 vec3 b=f10Tap(f10Gravity,p,73.113,-.62,vec2(-.31,.72),vec2(.553,.817));
 vec3 c=f10Tap(f10Chop,p,18.37,-.14,vec2(.61,.12),vec2(.389,.179));
 vec3 d=f10Tap(f10Chop,p,21.763,.71,vec2(-.19,.47),vec2(.817,.437));
 vec3 e=f10Tap(f10Capillary,p,4.93,.36,vec2(.32,.08),vec2(.225,.575));
 vec3 f=f10Tap(f10Capillary,p,5.837,-.91,vec2(-.14,.29),vec2(.757,.173));
 // Independent phases blended with approximately RMS-neutral weights.
 vec2 sl=.82*a.xy+.57*b.xy+.86*c.xy+.51*d.xy+.79*e.xy+.61*f.xy;
 float var=.6724*a.z+.3249*b.z+.7396*c.z+.2601*d.z+.6241*e.z+.3721*f.z;
 return vec3(sl*f10SlopeGain,var*f10SlopeGain*f10SlopeGain);
}
`;
const normal=/vec3\s+surfaceNormal\s*=\s*normalize\([^;]+\)\s*;/;
const angle=/float\s+theta\s*=\s*max\(\s*dot\(\s*eyeDirection\s*,\s*surfaceNormal\s*\)\s*,\s*0\.0\s*\)\s*;/;
function validate(m){
 if(!m?.isShaderMaterial||typeof m.fragmentShader!=='string')throw Error('F10 requires Water shader material');
 const s=m.fragmentShader;if(s.includes('f10Spectrum'))throw Error('F10 already installed');
 if(!normal.test(s)||!angle.test(s)||!s.includes('varying vec4 worldPosition;')||!s.includes('mirrorCoord')||!s.includes('mirrorSampler')||!s.includes('normalTilt')||!s.includes('reflectionSample')||!s.includes('void main()'))throw Error('F10 incompatible baseline; original kept');
}
export async function loadF10Textures(baseURL='./f10-assets/'){
 if(typeof window==='undefined')throw Error('F10 texture decoding requires browser or pass prepared textures');
 const loader=new T.TextureLoader(),out={};
 for(let b of mapPins.bands){const url=new URL(b.filename,new URL(baseURL,location.href)).href;
  // Verify exact procedural texture bytes before decode, not raw source imagery.
  const response=await fetch(url);if(!response.ok)throw Error('F10 missing '+b.filename);
  const bytes=await response.arrayBuffer(),hash=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');
  if(hash!==b.sha256)throw Error('F10 map checksum mismatch '+b.filename);
  const blob=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));try{let map=await loader.loadAsync(blob);
   if(map.image.width!==512||map.image.height!==512)throw Error('F10 unexpected map dimension');
   map.colorSpace=T.NoColorSpace;map.flipY=false;map.wrapS=map.wrapT=T.RepeatWrapping;map.generateMipmaps=true;map.minFilter=T.LinearMipmapLinearFilter;map.magFilter=T.LinearFilter;map.anisotropy=4;map.needsUpdate=true;map.name='F10 '+b.id;out[b.id]=map;
  }finally{URL.revokeObjectURL(blob);}
 }return out;
}
export function installF10WaterV2(water,{textures,enabled=true,mode='dusk',slopeGain=1.18,reflectionGain=null}={}){
 const m=water?.material??water;validate(m);if(!['gravity','chop','capillary'].every(k=>textures?.[k]?.isTexture))throw Error('F10 exact slope textures required; original kept');
 const original=m.fragmentShader;
 const u={f10Gravity:{value:textures.gravity},f10Chop:{value:textures.chop},f10Capillary:{value:textures.capillary},f10Enabled:{value:enabled?1:0},f10Mode:{value:1},f10Gain:{value:1.0},f10Scatter:{value:.16},f10SlopeGain:{value:slopeGain}};
 if(Object.keys(u).some(k=>m.uniforms[k]))throw Error('F10 uniform collision; original kept');
 let patched=original.replace('void main()',shader+'\nvoid main()').replace(normal,a=>a+`
 vec3 f10Spec=vec3(0.);
 if(f10Enabled>.5){f10Spec=f10Spectrum(worldPosition.xz);surfaceNormal=normalize(vec3(-f10Spec.x,1.,-f10Spec.y));}
 `).replace(angle,a=>`
 // Resample real planar reflection after both the new spectrum and any
 // installed local F09 wakes, retaining true sky/city reflection geometry.
 if(f10Enabled>.5){
   float dist=1./max(invDistance,.000001);
   float unresolved=sqrt(clamp(f10Spec.z,0.,.16));
   float far=smoothstep(35.,440.,dist);
   vec2 f10Distortion=-normalTilt*(.029+min(invDistance,.08)*.27)*vec2(.88,1.44)*distortionScale;
   vec2 f10UV=mirrorCoord.xy/mirrorCoord.w+f10Distortion;
   // Broaden vertical reflected angular support of unresolved facets.
   // Preserve the actual light-column energy and break coherent dark
   // trees/building silhouettes; do not make a sharp polished mirror.
   vec2 lobe=vec2(.0020,.010)+unresolved*vec2(.009,.058)+far*vec2(.001,.006);
   vec3 refl=texture2D(mirrorSampler,f10UV).rgb*.30;
   refl+=.08*(texture2D(mirrorSampler,f10UV+vec2(lobe.x,0.)).rgb+texture2D(mirrorSampler,f10UV-vec2(lobe.x,0.)).rgb);
   refl+=.13*(texture2D(mirrorSampler,f10UV+vec2(0.,lobe.y)).rgb+texture2D(mirrorSampler,f10UV-vec2(0.,lobe.y)).rgb);
   refl+=.065*(texture2D(mirrorSampler,f10UV+vec2(0.,lobe.y*2.)).rgb+texture2D(mirrorSampler,f10UV-vec2(0.,lobe.y*2.)).rgb);
   refl+=.075*(texture2D(mirrorSampler,f10UV+lobe*.70).rgb+texture2D(mirrorSampler,f10UV-lobe*.70).rgb);
   float Y=dot(refl,vec3(.2126,.7152,.0722));
   // Modeled light-source energy adjustment on the actual mirror, not a
   // reconstructed source texture, radiance calibration or fabricated lights.
   float gain=f10Gain/(1.+.42*max(0.,Y-.32)*max(0.,f10Gain-1.));
   reflectionSample=mix(reflectionSample,mix(refl*gain,waterColor,f10Scatter),.60);
 }
 `+a);
 Object.assign(m.uniforms,u);m.fragmentShader=patched;m.needsUpdate=true;
 function setMode(key){
  if(!['day','dusk','night'].includes(key))throw Error('F10 mode');
  u.f10Mode.value=key==='day'?0:key==='dusk'?1:2;
  u.f10Scatter.value=key==='day'?.27:key==='dusk'?.16:.085;
  u.f10Gain.value=reflectionGain??(key==='day'?1.0:key==='dusk'?1.10:3.40);
 }
 function setEnabled(on){u.f10Enabled.value=on?1:0;}
 function restore(){m.fragmentShader=original;for(let k of Object.keys(u))delete m.uniforms[k];m.needsUpdate=true;}
 function audit(){return {enabled:u.f10Enabled.value===1,mode:u.f10Mode.value,slopeGain:u.f10SlopeGain.value,reflectionGain:u.f10Gain.value,scatter:u.f10Scatter.value,maps:mapPins.bands.map(b=>({id:b.id,tileM:b.tileM,sha256:b.sha256,slopeRMS:b.slopeRMS})),scope:'Procedural original metric spectral slopes and unresolved variance; advection not physical dispersion/CFD; actual mirror only.'};}
 setMode(mode);return {setMode,setEnabled,restore,audit,uniforms:u};
}
