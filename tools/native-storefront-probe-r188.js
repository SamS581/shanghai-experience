/** Offline native material probe capture / RGBE packaging for Three r188.
 * No per-frame cube camera, no photographic texture reprojection. Call only
 * in an explicitly separate offline capture entry, after material load and
 * the scene's existing deterministic mode setter. Actual render/decode
 * orientation parity required before using this in production.
 */
import * as T from 'three';
import {createNativeDepthAttachment,extractNativeDepthWitness,PROBE_NEAR,PROBE_FAR} from './native-storefront-probe-depth-r188.js';
export const FACE_NAMES=['+X','-X','+Y','-Y','+Z','-Z'];
const FACE_ORDER_X_MIRROR=[1,0,2,3,4,5];
export function assertProbeSize(size){if(![256,512].includes(size))throw Error('Use 256 or 512 power-of-two native probe');return size;}
function validateLayout(faces,size,type=Uint16Array){assertProbeSize(size);if(faces.length!==6||faces.some(f=>!(f instanceof type)||f.length!==size*size*4))throw Error('Expected six exact RGBA native faces');}
export function encodeRGBE(r,g,b){
 if(![r,g,b].every(v=>Number.isFinite(v)&&v>=0))throw Error('Invalid linear HDR sample');
 const m=Math.max(r,g,b);if(m===0)return [0,0,0,0];
 const e=Math.floor(Math.log2(m))+1,scale=256/2**e;
 if(e<=-128||e>=128)throw Error('HDR outside RGBE exponent');
 return [r,g,b].map(v=>Math.max(0,Math.min(255,Math.round(v*scale)))).concat(e+128);
}
export function decodeRGBE(r,g,b,e){if(!e)return [0,0,0];const s=2**(e-128)/256;return[r*s,g*s,b*s];}
export function encodeNativeCube(faces,size){
 validateLayout(faces,size);let maxAbs=0,maxDominantRelative=0,min=Infinity,max=0,positive=0;const faceStats=[];
 const bytes=new Uint8Array(6*size*size*4);
 for(let i=0;i<6;i++){let nz=0,hi=0;for(let p=0;p<faces[i].length;p+=4){
  const rgb=[0,1,2].map(c=>T.DataUtils.fromHalfFloat(faces[i][p+c]));
  const a=T.DataUtils.fromHalfFloat(faces[i][p+3]);if(!Number.isFinite(a))throw Error('Unread/invalid half-float alpha in cube '+FACE_NAMES[i]);
  const enc=encodeRGBE(...rgb),dec=decodeRGBE(...enc),m=Math.max(...rgb);
  if(m>0){positive++;nz++;hi=Math.max(hi,m);max=Math.max(max,m);min=Math.min(min,m);const delta=Math.max(...rgb.map((v,j)=>Math.abs(v-dec[j])));maxAbs=Math.max(maxAbs,delta);maxDominantRelative=Math.max(maxDominantRelative,delta/m);}
  bytes.set(enc,i*size*size*4+p);
 }faceStats.push({face:FACE_NAMES[i],nonzeroPixels:nz,maxRadiance:hi});}
 if(positive===0)throw Error('All-black/unread native cube');
 return {bytes,audit:{size,faceOrder:FACE_NAMES,layout:'six bottom-up WebGL render-target RGBA RGBE8 faces, native orientation',positivePixels:positive,minNonzeroRadiance:min,maxRadiance:max,maxAbsoluteError:maxAbs,maxDominantRelativeError:maxDominantRelative,faceStats}};
}
/** Offline GPU readback retains render-target (right-handed) face convention.
 * Three's external CubeTexture follows a left-handed convention and r188
 * CubeMapGenerator.fromTexture() explicitly negates X for it. To restore
 * exact orientation with an ordinary uploaded CubeTexture, swap ±X faces
 * AND mirror each face's U (row origin remains the original GL bottom).
 */
export function nativeToExternalCubeRGBE(bytes,size){
 assertProbeSize(size);const len=size*size*4;if(!(bytes instanceof Uint8Array)||bytes.length!==6*len)throw Error('Native cube bytes mismatch');
 const out=new Uint8Array(bytes.length);
 for(let f=0;f<6;f++)for(let y=0;y<size;y++)for(let x=0;x<size;x++){const src=FACE_ORDER_X_MIRROR[f]*len+(y*size+(size-1-x))*4,dst=f*len+(y*size+x)*4;out.set(bytes.subarray(src,src+4),dst);}
 return out;
}
/** Capture scope must be explicitly provided by isolated caller. Never
 * render dynamic water/ground reflector or local-glass recursive callbacks.
 * Native facade shader/materials and all accepted existing lights untouched;
 * save/restore exact visible flags and renderer settings on every exit.
 */
export function captureNativeProbe({renderer,scene,anchor,size=512,exclude}){
 if(T.REVISION!=='188'||!renderer?.isWebGLRenderer||typeof exclude!=='function'||!scene?.isScene||!Array.isArray(anchor)||anchor.length!==3||!anchor.every(Number.isFinite))throw Error('Exact r188 offline capture input required');
 assertProbeSize(size);const gl=renderer.getContext();if(gl.isContextLost())throw Error('Capture context lost');
 const depthTexture=createNativeDepthAttachment(renderer,size);
 const target=new T.WebGLCubeRenderTarget(size,{depthTexture,type:T.HalfFloatType,format:T.RGBAFormat,colorSpace:T.LinearSRGBColorSpace,depthBuffer:true,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const old={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil,xr:renderer.xr.enabled};
 const hides=[],audit=[];
 try{
  scene.traverse(o=>{if(o.visible&&exclude(o)){hides.push(o);audit.push({type:o.type,name:o.name||'(unnamed)'});o.visible=false;}});
  renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.autoClear=true;renderer.autoClearColor=true;renderer.autoClearDepth=true;renderer.autoClearStencil=true;
  const camera=new T.CubeCamera(PROBE_NEAR,PROBE_FAR,target);camera.position.fromArray(anchor);camera.updateMatrixWorld(true);camera.update(renderer,scene);
  if(gl.isContextLost())throw Error('Capture context lost after cube renders');
  const faces=[];for(let f=0;f<6;f++){const pixels=new Uint16Array(size*size*4).fill(0x7e00);renderer.readRenderTargetPixels(target,0,0,size,size,pixels,f);faces.push(pixels);}
  const encoded=encodeNativeCube(faces,size);let depth=null,depthError=null,rawOrientation=null;
  try{depth=extractNativeDepthWitness(renderer,target,size);}catch(e){depthError=String(e);}
  try{rawOrientation=verifyRawProbeGpuOrientation(renderer,target.texture,encoded.bytes,size);}catch(e){rawOrientation={gate:false,error:String(e)};}
  return {faces,encoded,depth,audit:{anchor:[...anchor],hidden:audit,mode:'offline GPU actual source scene (pending visual gate)',resolution:size,format:'linear RGBA16F',depth:depth?.audit??null,depthError,rawOrientation}};
 }finally{for(const o of hides)o.visible=true;renderer.toneMapping=old.tone;renderer.toneMappingExposure=old.exposure;renderer.autoClear=old.autoClear;renderer.autoClearColor=old.autoClearColor;renderer.autoClearDepth=old.autoClearDepth;renderer.autoClearStencil=old.autoClearStencil;renderer.xr.enabled=old.xr;renderer.setRenderTarget(old.target,old.face,old.mip);target.dispose();}
}
/** Check pinned bytes on a secure/same-origin client path before decoding.
 * PMREM generation is one-shot per loaded mode; no live reflection camera.
 * The native r188 PMREM output is a prefiltered cubemap, NOT a CubeUV atlas.
 * A renderer orientation test must compare live native target PMREM against
 * this extracted / uploaded / prefiltered path before any visual claim.
 */
export async function fetchPinnedProbe(url,pin,{signal}={}){
 const u=new URL(url,location.href);if(u.origin!==location.origin||!['http:','https:'].includes(u.protocol))throw Error('Probe same-origin HTTP(S) required');
 const res=await fetch(u,{redirect:'error',signal});if(!res.ok)throw Error('Probe fetch '+res.status);
 const bytes=new Uint8Array(await res.arrayBuffer());if(bytes.byteLength!==pin.bytes)throw Error('Probe size mismatch');
 const sha=Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',bytes)),v=>v.toString(16).padStart(2,'0')).join('');if(sha!==pin.sha256)throw Error('Probe SHA mismatch');return bytes;
}
export function decodeNativeRadianceCube(bytes,size,{nearest=false}={}){
 const external=nativeToExternalCubeRGBE(bytes,size),stride=size*size*4,images=[];
 for(let f=0;f<6;f++){const src=external.subarray(f*stride,(f+1)*stride),data=new Uint16Array(stride);
  for(let i=0;i<stride;i+=4){const rgb=decodeRGBE(src[i],src[i+1],src[i+2],src[i+3]);for(let c=0;c<3;c++)data[i+c]=T.DataUtils.toHalfFloat(rgb[c]);data[i+3]=0x3c00;}
  const t=new T.DataTexture(data,size,size,T.RGBAFormat,T.HalfFloatType);t.flipY=false;t.colorSpace=T.LinearSRGBColorSpace;t.needsUpdate=true;images.push(t);
 }
 const cube=new T.CubeTexture(images);cube.type=T.HalfFloatType;cube.format=T.RGBAFormat;cube.colorSpace=T.LinearSRGBColorSpace;cube.flipY=false;cube.generateMipmaps=false;cube.minFilter=nearest?T.NearestFilter:T.LinearFilter;cube.magFilter=nearest?T.NearestFilter:T.LinearFilter;cube.needsUpdate=true;
 return {texture:cube,dispose(){cube.dispose();for(const t of images)t.dispose();}};
}
export function prepareNativeProbePMREM({renderer,bytes,size}){
 if(T.REVISION!=='188'||!renderer?.isWebGLRenderer||renderer.getContext().isContextLost())throw Error('r188 native PMREM context required');
 const decoded=decodeNativeRadianceCube(bytes,size),cube=decoded.texture;
 const gen=new T.PMREMGenerator(renderer);let target=null;
 try{target=gen.fromCubemap(cube);if(renderer.getContext().isContextLost()||!target.texture.isPMREMTexture||!target.texture.isCubeTexture)throw Error('Native PMREM texture/type failed');return {target,maxLod:target.texture.mipmaps.length-1,sourceSize:size};}
 catch(e){target?.dispose();throw e;}
 finally{gen.dispose();decoded.dispose();}
}
/** Lightweight GPU native readback vs separately uploaded RGBE color
 * directions. Does not run PMREM. Relative dominant-channel error encoded
 * in 16-bit RG (range [0,1]); exact face/pixel centres prevent ambiguous
 * cubemap seams. Actual result required before claiming upload parity. */
export function verifyRawProbeGpuOrientation(renderer,native,bytes,size){
 const decoded=decodeNativeRadianceCube(bytes,size,{nearest:true});
 const sourceMin=native.minFilter,sourceMag=native.magFilter;
 // Sample exact centres, so linear source filter is acceptable; avoid
 // changing original render target filter state or triggering reallocation.
 const out=new T.WebGLRenderTarget(25,6,{format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:false,colorSpace:T.NoColorSpace,generateMipmaps:false});
 const quad=new T.PlaneGeometry(2,2);
 const m=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,
 uniforms:{src:{value:native},dst:{value:decoded.texture},zsize:{value:size}},
 vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float;uniform samplerCube src,dst;uniform float zsize;varying vec2 vUV;
 vec3 direction(int f,vec2 q){if(f==0)return vec3(1.,-q.y,-q.x);if(f==1)return vec3(-1.,-q.y,q.x);if(f==2)return vec3(q.x,1.,q.y);if(f==3)return vec3(q.x,-1.,-q.y);if(f==4)return vec3(q.x,-q.y,1.);return vec3(-q.x,-q.y,-1.);}
 void main(){float col=floor(gl_FragCoord.x),row=floor(gl_FragCoord.y);vec2 p=(floor(vec2(mod(col,5.),floor(col/5.))*zsize/5.+zsize/10.)+.5)/zsize*2.-1.;
 vec3 k=normalize(direction(int(row),p));vec3 a=textureCube(src,k).rgb,b=textureCube(dst,vec3(-k.x,k.y,k.z)).rgb;
 vec3 d=abs(a-b);float delta=max(d.x,max(d.y,d.z)),den=max(.02,max(a.x,max(a.y,a.z)));
 float error=clamp(delta/den,0.,1.),v=floor(error*65535.+.5);gl_FragColor=vec4(floor(v/256.),mod(v,256.),255.,255.)/255.;}`});
 const scene=new T.Scene();scene.add(new T.Mesh(quad,m));const camera=new T.Camera();
 const old={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),autoClear:renderer.autoClear};
 try{
  renderer.autoClear=true;renderer.setRenderTarget(out);renderer.render(scene,camera);
  const p=new Uint8Array(25*6*4).fill(127);renderer.readRenderTargetPixels(out,0,0,25,6,p);
  let max=0,passed=0;const faceMax=[];for(let f=0;f<6;f++){let fm=0;for(let i=0;i<25;i++){
   const k=(f*25+i)*4;if(p[k+2]!==255||p[k+3]!==255)throw Error('Raw orientation readback failed');const err=(p[k]*256+p[k+1])/65535;
   fm=Math.max(fm,err);max=Math.max(max,err);if(err<=.012)passed++;
  }faceMax.push(fm);}
  if(native.minFilter!==sourceMin||native.magFilter!==sourceMag)throw Error('Raw probe source filter changed');
  return {checks:150,passCount:passed,maxRelativeDominantError:max,faceMax,gate:passed===150,limits:'Actual GPU raw native cube vs RGBE-uploaded world directions only; PMREM parity and glass visual selection remain outstanding.'};
 }finally{renderer.autoClear=old.autoClear;renderer.setRenderTarget(old.target,old.face,old.mip);out.dispose();quad.dispose();m.dispose();decoded.dispose();}
}

/** One actual native face with exact r188 cube child pose; independently
 * resumable across browser slots. Unrendered faces are absent, never fabricated.
 * Depth is the original same-color-pass cube attachment. No PMREM or full
 * orientation claim until every required face is qualified. */
export function captureNativeProbeFace({renderer,scene,anchor,size=512,face,exclude}){
 if(T.REVISION!=='188'||!renderer?.isWebGLRenderer||typeof exclude!=='function'||!scene?.isScene||!Array.isArray(anchor)||anchor.length!==3||!anchor.every(Number.isFinite)||!Number.isInteger(face)||face<0||face>5)throw Error('Invalid pinned native face');
 assertProbeSize(size);const target=new T.WebGLCubeRenderTarget(size,{depthTexture:createNativeDepthAttachment(renderer,size),type:T.HalfFloatType,format:T.RGBAFormat,colorSpace:T.LinearSRGBColorSpace,depthBuffer:true,generateMipmaps:false,minFilter:T.LinearFilter,magFilter:T.LinearFilter});
 const old={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),tone:renderer.toneMapping,exposure:renderer.toneMappingExposure,autoClear:renderer.autoClear,autoClearColor:renderer.autoClearColor,autoClearDepth:renderer.autoClearDepth,autoClearStencil:renderer.autoClearStencil,xr:renderer.xr.enabled};
 const hides=[];try{
  scene.traverse(o=>{if(o.visible&&exclude(o)){hides.push(o);o.visible=false;}});
  renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.autoClear=renderer.autoClearColor=renderer.autoClearDepth=renderer.autoClearStencil=true;renderer.xr.enabled=false;
  const camera=new T.CubeCamera(PROBE_NEAR,PROBE_FAR,target);camera.coordinateSystem=T.WebGLCoordinateSystem;camera.updateCoordinateSystem();camera.position.fromArray(anchor);camera.updateMatrixWorld(true);
  renderer.setRenderTarget(target,face);renderer.render(scene,camera.children[face]);
  const raw=new Uint16Array(size*size*4).fill(0x7e00);renderer.readRenderTargetPixels(target,0,0,size,size,raw,face);
  const bytes=new Uint8Array(raw.length);let positive=0,maxRadiance=0;
  for(let i=0;i<raw.length;i+=4){const rgb=[0,1,2].map(c=>T.DataUtils.fromHalfFloat(raw[i+c]));if(!Number.isFinite(T.DataUtils.fromHalfFloat(raw[i+3])))throw Error('Unread face alpha');const m=Math.max(...rgb);if(m>0)positive++;maxRadiance=Math.max(maxRadiance,m);bytes.set(encodeRGBE(...rgb),i);}
  if(!positive)throw Error('Unread/all-black native face');
  let depth=null,depthError=null;try{const d=extractNativeDepthWitness(renderer,target,size,[face]);depth=d.bytes.slice(face*raw.length,(face+1)*raw.length);}catch(e){depthError=String(e);}
  return {raw,bytes,depth,audit:{face,faceName:FACE_NAMES[face],anchor:[...anchor],size,positive,maxRadiance,depthError,hidden:hides.map(o=>o.name||o.type),limits:'One native face; other faces absent. Actual scope, full cube/PMREM and translated glass proof pending.'}};
 }finally{for(const o of hides)o.visible=true;renderer.toneMapping=old.tone;renderer.toneMappingExposure=old.exposure;renderer.autoClear=old.autoClear;renderer.autoClearColor=old.autoClearColor;renderer.autoClearDepth=old.autoClearDepth;renderer.autoClearStencil=old.autoClearStencil;renderer.xr.enabled=old.xr;renderer.setRenderTarget(old.target,old.face,old.mip);target.dispose();}
}
