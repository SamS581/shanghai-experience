/** Native rendered visibility witness: read the actual depth attachment of
 * the same color cube, rather than rerender every city mesh with overrides.
 * No browser or GPU proof is implied by CPU-only tests. */
import * as T from 'three';
export const PROBE_NEAR=.08, PROBE_FAR=650, MAX_WITNESS_M=160;
export function nativeFaceDirection(face,s,t){
 if(!Number.isInteger(face)||face<0||face>5||!Number.isFinite(s)||!Number.isFinite(t))throw Error('Invalid native cubemap direction');
 const v=[[1,-t,-s],[-1,-t,s],[s,1,t],[s,-1,-t],[s,-t,1],[-s,-t,-1]][face];
 return new T.Vector3(...v).normalize();
}
export function linearWitnessDistance(z,s,t,near=PROBE_NEAR,far=PROBE_FAR){
 if(!Number.isFinite(z)||z<0||z>=1)return 0;
 const d=near*far/(far-(far-near)*z)*Math.hypot(s,t,1);
 return d<=MAX_WITNESS_M?d:0;
}
export function packWitnessMillimetres(d){
 if(!Number.isFinite(d)||d<0||d>MAX_WITNESS_M)throw Error('Invalid depth witness');
 const mm=Math.round(d*1000);return[mm>>>16,(mm>>>8)&255,mm&255,mm?255:0];
}
export function unpackWitnessMillimetres(r,g,b,a){return a===255?(r*65536+g*256+b)/1000:0;}
/** Ensure standard projection and exact renderer target compatibility.
 * The capture adapter uses the same opaque+native alpha discard depth as the
 * color render. Transparent surfaces are conservative only to the extent
 * they depth-write; no claim about physical secondary transparency. */
export function createNativeDepthAttachment(renderer,size){
 if(renderer.capabilities.logarithmicDepthBuffer||renderer.capabilities.reversedDepthBuffer||renderer.state.buffers.depth.getReversed?.())throw Error('Unsupported depth convention');
 const depth=new T.CubeDepthTexture(size,T.UnsignedIntType);
 depth.minFilter=T.NearestFilter;depth.magFilter=T.NearestFilter;depth.generateMipmaps=false;depth.compareFunction=null;depth.isRenderTargetTexture=true;
 return depth;
}
/** GPU pack only, six screen quads, no additional city passes. Distances
 * are from the same probe anchor, not planar face depths. */
export function extractNativeDepthWitness(renderer,target,size,faceList=[0,1,2,3,4,5]){
 if(!target.depthTexture?.isCubeDepthTexture)throw Error('Missing native aligned depth attachment');
 const old={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),autoClear:renderer.autoClear};
 const out=new T.WebGLRenderTarget(size,size,{format:T.RGBAFormat,type:T.UnsignedByteType,depthBuffer:false,colorSpace:T.NoColorSpace,generateMipmaps:false,minFilter:T.NearestFilter,magFilter:T.NearestFilter});
 const quad=new T.PlaneGeometry(2,2);
 const mat=new T.ShaderMaterial({depthTest:false,depthWrite:false,toneMapped:false,blending:T.NoBlending,uniforms:{nativeDepth:{value:target.depthTexture},face:{value:0},probeNear:{value:PROBE_NEAR},probeFar:{value:PROBE_FAR}},
 vertexShader:'varying vec2 vUV;void main(){vUV=uv;gl_Position=vec4(position.xy,0.,1.);}',
 fragmentShader:`precision highp float; varying vec2 vUV; uniform samplerCube nativeDepth; uniform int face; uniform float probeNear,probeFar;
 vec3 direction(vec2 q){
 if(face==0)return vec3(1.,-q.y,-q.x);
 if(face==1)return vec3(-1.,-q.y,q.x);
 if(face==2)return vec3(q.x,1.,q.y);
 if(face==3)return vec3(q.x,-1.,-q.y);
 if(face==4)return vec3(q.x,-q.y,1.);
 return vec3(-q.x,-q.y,-1.);
 }
 void main(){vec2 q=2.*vUV-1.;float z=textureCube(nativeDepth,direction(q)).r;
 float d=probeNear*probeFar/(probeFar-(probeFar-probeNear)*z)*length(vec3(q,1.));
 if(z>=1.||d>160.||d<=0.){gl_FragColor=vec4(0.);return;}
 float mm=floor(d*1000.+.5);float b=mod(mm,256.);mm=floor(mm/256.);float g=mod(mm,256.);float r=floor(mm/256.);
 gl_FragColor=vec4(r,g,b,255.)/255.;}`});
 const scene=new T.Scene();scene.add(new T.Mesh(quad,mat));const camera=new T.Camera(),bytes=new Uint8Array(6*size*size*4),faces=[];
 try{
  renderer.autoClear=true;
  for(const f of faceList){
   if(!Number.isInteger(f)||f<0||f>5)throw Error("Invalid depth face");
   mat.uniforms.face.value=f;renderer.setRenderTarget(out);renderer.render(scene,camera);
   const p=new Uint8Array(size*size*4).fill(127);renderer.readRenderTargetPixels(out,0,0,size,size,p);
   let count=0,min=Infinity,max=0;
   for(let i=0;i<p.length;i+=4){if(p[i+3]!==0&&p[i+3]!==255)throw Error('Unwritten native depth readback');const d=unpackWitnessMillimetres(...p.subarray(i,i+4));if(d){count++;min=Math.min(min,d);max=Math.max(max,d);}}
   bytes.set(p,f*p.length);faces.push({face:f,valid:count,minM:Number.isFinite(min)?min:null,maxM:max});
  }
  if(!faces.some(f=>f.valid))throw Error('No usable depth witness');
  return {bytes,audit:{encoding:'native cubemap RGBA8 unsigned 24-bit radial millimetres, alpha valid flag',faces}};
 }finally{renderer.autoClear=old.autoClear;renderer.setRenderTarget(old.target,old.face,old.mip);quad.dispose();mat.dispose();out.dispose();}
}
/** Direction to exact native cube face pixel. Ties at face edges are
 * deliberately rejected (the GL cube face tie policy is implementation-defined). */
export function rayToNativeFacePixel(v,size){
 const [x,y,z]=v.toArray(),a=[Math.abs(x),Math.abs(y),Math.abs(z)],m=Math.max(...a);
 if(!Number.isFinite(m)||m===0||a.filter(k=>Math.abs(k-m)<1e-12).length!==1)throw Error('Ambiguous native face edge');
 let face,s,t;
 if(a[0]===m){face=x>0?0:1;s=x>0?-z/m:z/m;t=-y/m;}
 else if(a[1]===m){face=y>0?2:3;s=x/m;t=y>0?z/m:-z/m;}
 else {face=z>0?4:5;s=z>0?x/m:-x/m;t=-y/m;}
 const pixelX=Math.max(0,Math.min(size-1,Math.floor((s+1)*size/2))),pixelY=Math.max(0,Math.min(size-1,Math.floor((t+1)*size/2)));
 return {face,pixelX,pixelY,direction:nativeFaceDirection(face,2*(pixelX+.5)/size-1,2*(pixelY+.5)/size-1)};
}
export function prepareNativeDepthWitnessCube(bytes,size){
 const n=size*size*4;
 if(!(bytes instanceof Uint8Array)||bytes.length!==6*n)throw Error('Depth witness exact bytes required');
 const images=[];
 // Raw RGBA8 samplerCube is NOT sampled as an environment map, hence no
 // external PMREM +X/-X transform. Preserve exact native world face orientation.
 for(let f=0;f<6;f++){const im=new T.DataTexture(bytes.slice(f*n,(f+1)*n),size,size,T.RGBAFormat,T.UnsignedByteType);im.flipY=false;im.colorSpace=T.NoColorSpace;im.needsUpdate=true;images.push(im);}
 const cube=new T.CubeTexture(images);cube.type=T.UnsignedByteType;cube.format=T.RGBAFormat;cube.colorSpace=T.NoColorSpace;cube.flipY=false;cube.generateMipmaps=false;cube.minFilter=T.NearestFilter;cube.magFilter=T.NearestFilter;cube.needsUpdate=true;
 return {texture:cube,dispose(){cube.dispose();for(const t of images)t.dispose();}};
}
