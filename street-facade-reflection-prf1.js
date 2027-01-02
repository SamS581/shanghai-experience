/** PRF1 source-native straight facade reflection experiment. Explicit cached
 * mirror radiance and actual depth, not a live mirror or photographic overlay.
 * Existing aperture geometry, absorption, transmission and Fresnel unchanged. */
import * as T from 'three';
import plan from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import {peaceReflectCamera,withPeaceRetailReflectionCapture} from './peace-retail-planar-v1.js';

const MODES=new Set(['day','dusk','night']);
const SPECS={
 peace:{tag:'peaceGlassHR2',key:'hr2b-explicit-reflect-transmit',counts:[3570,36],d:-.56,anchor:'float hr2Alpha=clamp(hr2F+hr2Abs,.06,.98);',refl:'hr2Reflection'},
 palace:{tag:'palaceGlassV37',key:'palace-v37-fresnel',counts:[5664],d:-.52,anchor:'float p37Alpha=clamp(p37F+p37Abs,.06,.98);',refl:'p37Refl'},
};
const roles=Object.keys(SPECS),other=r=>r==='peace'?'palace':'peace';
export const PRF_LIMITS=Object.freeze({translationM:2.5,orientationDeg:15,sourceDepthM:90,distanceFromOppositePlaneM:3.5,worldResidualM:.30,neighborJumpM:.65,iterations:3});
export function facadeFrame(heritage,worldEN,r){
 const f=heritage.userData.nanjingHotelAudit?.targetFaces.find(t=>t.kind===r);if(!f||!SPECS[r])throw Error('PRF1 mapped source face absent');
 const A=worldEN(...plan[r].fromEN,f.grade),B=worldEN(...plan[r].toEN,f.grade),L=A.distanceTo(B),U=B.clone().sub(A).normalize(),N=U.clone().cross(new T.Vector3(0,1,0)).normalize();
 return {A,B,U,N,L,H:plan[r].heightM,point:A.clone().addScaledVector(N,SPECS[r].d)};
}
function bounded(q,F,depth){const off=q.clone().sub(F.A);return off.dot(F.U)>=-.06&&off.dot(F.U)<=F.L+.06&&off.y>=-.01&&off.y<=F.H+1&&Math.abs(off.dot(F.N))<=depth;}
export function sourceRay(surface,normal,eye,F,O){
 if(normal.dot(F.N)<.996||!bounded(surface,F,1.65)||surface.clone().sub(F.A).dot(F.N)>.25)return null;
 const v=eye.clone().sub(surface).normalize();if(v.dot(F.N)<.15)return null;
 const d=v.negate().reflect(F.N),den=d.dot(O.N);if(den>=-.15)return null;
 const t=O.A.clone().sub(surface).dot(O.N)/den;
 if(t<6||t>90||!bounded(surface.clone().addScaledVector(d,t),O,3.5))return null;
 return {surface,d,t};
}
function project(q,VP){const h=new T.Vector4(...q.toArray(),1).applyMatrix4(VP);return h.w>1e-6?new T.Vector2(h.x/h.w*.5+.5,h.y/h.w*.5+.5):null;}
function hit(uv,depth,inv,w,h){
 if(!uv||uv.x<2/w||uv.x>1-2/w||uv.y<2/h||uv.y>1-2/h)return null;
 uv=new T.Vector2((Math.floor(uv.x*w)+.5)/w,(Math.floor(uv.y*h)+.5)/h);
 const z=depth(uv);if(!(z>=0&&z<1-1e-7))return null;
 const v=new T.Vector4(uv.x*2-1,uv.y*2-1,z*2-1,1).applyMatrix4(inv);
 return Math.abs(v.w)>1e-6?{q:new T.Vector3(v.x/v.w,v.y/v.w,v.z/v.w),uv}:null;
}
/** Native CPU mirror of the fragment ray/depth gate, pixel-center quantization.
 * No assumed depth on sky/no-data or unsupported opposing facade. */
export function reprojectFacadeRay({ray,O,VP,invVP,forward,depth,w,h}){
 if(!ray)return null;const {surface,d}=ray,den=d.dot(forward);if(den<.15)return null;
 let t=ray.t;for(let i=0;i<3;i++){const a=hit(project(surface.clone().addScaledVector(d,t),VP),depth,invVP,w,h);if(!a||!bounded(a.q,O,3.5))return null;t=a.q.clone().sub(surface).dot(forward)/den;if(t<6||t>90)return null;}
 const a=hit(project(surface.clone().addScaledVector(d,t),VP),depth,invVP,w,h);
 if(!a||!bounded(a.q,O,3.5))return null;
 const residual=a.q.clone().sub(surface.clone().addScaledVector(d,t)).length();if(residual>.30)return null;
 for(const [x,y] of [[-1,0],[1,0],[0,-1],[0,1],[-1,-1],[-1,1],[1,-1],[1,1]]){const b=hit(a.uv.clone().add(new T.Vector2(x/w,y/h)),depth,invVP,w,h);if(!b||Math.abs(b.q.clone().sub(a.q).dot(forward))>.65)return null;}
 return {uv:a.uv,residual,t,q:a.q};
}
export function cameraWithinCapture(camera,cached){
 if(!cached||!camera?.isPerspectiveCamera)return false;camera.updateWorldMatrix(true,false);
 return camera.getWorldPosition(new T.Vector3()).distanceTo(cached.eye)<=PRF_LIMITS.translationM&&camera.getWorldDirection(new T.Vector3()).dot(cached.direction)>=Math.cos(T.MathUtils.degToRad(PRF_LIMITS.orientationDeg));
}
const GLSL=String.raw`
uniform float prfValid;uniform sampler2D prfColor,prfDepth;
uniform mat4 prfVP,prfInvVP,prfWorldFromView;
uniform vec3 prfForward,prfA,prfU,prfN,prfOppA,prfOppU,prfOppN;
uniform vec2 prfSize,prfExtent,prfOppExtent;
bool prfBound(vec3 q,vec3 A,vec3 U,vec3 N,vec2 span,float thick){
 vec3 v=q-A;float x=dot(v,U);return x>=-.06&&x<=span.x+.06&&v.y>=-.01&&v.y<=span.y+1.&&abs(dot(v,N))<=thick;
}
bool prfProject(vec3 q,out vec2 uv){vec4 h=prfVP*vec4(q,1.);if(h.w<=.000001)return false;uv=h.xy/h.w*.5+.5;return true;}
bool prfHit(vec2 uv,out vec3 q,out vec2 center){
 vec2 edge=2./prfSize;
 if(any(lessThan(uv,edge))||any(greaterThan(uv,1.-edge)))return false;
 center=(floor(uv*prfSize)+.5)/prfSize;
 float z=texture2D(prfDepth,center).r;if(z<0.||z>=1.-.0000001)return false;
 vec4 v=prfInvVP*vec4(center*2.-1.,z*2.-1.,1.);
 if(abs(v.w)<=.000001)return false;q=v.xyz/v.w;return true;
}
bool prfTry(vec3 p,vec3 n,vec3 v,out vec3 radiance){
 if(prfValid<.5||dot(n,prfN)<.996||!prfBound(p,prfA,prfU,prfN,prfExtent,1.65)||dot(p-prfA,prfN)>.25||dot(v,prfN)<.15)return false;
 vec3 d=reflect(-v,prfN);float opp=dot(d,prfOppN),den=dot(d,prfForward);if(opp>=-.15||den<.15)return false;
 float t=dot(prfOppA-p,prfOppN)/opp;
 if(t<6.||t>90.||!prfBound(p+t*d,prfOppA,prfOppU,prfOppN,prfOppExtent,3.5))return false;
 vec2 uv=vec2(0.),center=vec2(0.);vec3 q=vec3(0.);
 for(int j=0;j<3;j++){
  if(!prfProject(p+t*d,uv)||!prfHit(uv,q,center)||!prfBound(q,prfOppA,prfOppU,prfOppN,prfOppExtent,3.5))return false;
  t=dot(q-p,prfForward)/den;if(t<6.||t>90.)return false;
 }
 if(!prfProject(p+t*d,uv)||!prfHit(uv,q,center)||!prfBound(q,prfOppA,prfOppU,prfOppN,prfOppExtent,3.5)||length(q-p-t*d)>.30)return false;
 for(int k=0;k<8;k++){
  vec2 stepv=k==0?vec2(-1.,0.):k==1?vec2(1.,0.):k==2?vec2(0.,-1.):k==3?vec2(0.,1.):k==4?vec2(-1.,-1.):k==5?vec2(-1.,1.):k==6?vec2(1.,-1.):vec2(1.,1.);vec3 b;vec2 c;
  if(!prfHit(center+stepv/prfSize,b,c)||abs(dot(b-q,prfForward))>.65)return false;
 }
 radiance=texture2D(prfColor,uv).rgb;return true;
}
`;
const blank=()=>new T.DataTexture(new Uint8Array([0,0,0,255]),1,1);
function sourceOwners(scene,r){
 const spec=SPECS[r],found=[];scene.traverse(o=>{if(o.isMesh&&o.material?.userData?.heritageMaterial===spec.tag)found.push(o);});
 if(found.length!==spec.counts.length||found.map(o=>o.geometry.attributes.position.count).sort((a,b)=>a-b).join()!==[...spec.counts].sort((a,b)=>a-b).join()||found.some(o=>o.material.customProgramCacheKey()!==spec.key||!o.material.transparent||o.material.depthWrite!==false))throw Error('PRF1 exact glazing native owner/counts changed: '+r);
 return found;
}
export function prepareStreetFacadePRF1({scene,renderer,heritage,worldEN,retail,hidden=[],maxPixels=640,captureRender=(r,s,c,t)=>{r.setRenderTarget(t);r.clear();r.render(s,c);}}){
 if(!scene?.isScene||!renderer?.isWebGLRenderer||!retail?.audit().enabled||maxPixels<256||maxPixels>1024||!Number.isInteger(maxPixels))throw Error('PRF1 exact enabled PRV86/native source required');
 const F=Object.fromEntries(roles.map(r=>[r,facadeFrame(heritage,worldEN,r)]));let mode='dusk',primary=null,disposed=false,busy=false;
 const rows=Object.fromEntries(roles.map(r=>{
  const owners=sourceOwners(scene,r),src=owners[0].material;
  if(owners.some(o=>o.material!==src))throw Error('PRF1 shared source material identity changed');
  const O=F[other(r)],f=F[r],fallback=blank(),mat=src.clone(),u={
   prfValid:{value:0},prfColor:{value:fallback},prfDepth:{value:fallback},
   prfVP:{value:new T.Matrix4()},prfInvVP:{value:new T.Matrix4()},prfWorldFromView:{value:new T.Matrix4()},prfForward:{value:new T.Vector3()},
   prfA:{value:f.A},prfU:{value:f.U},prfN:{value:f.N},prfExtent:{value:new T.Vector2(f.L,f.H)},
   prfOppA:{value:O.A},prfOppU:{value:O.U},prfOppN:{value:O.N},prfOppExtent:{value:new T.Vector2(O.L,O.H)},prfSize:{value:new T.Vector2(1,1)}};
  fallback.needsUpdate=true;mat.name='PRF1 straight '+r+' actual mirrored HDR/depth';
  const spec=SPECS[r];mat.onBeforeCompile=sh=>{
   src.onBeforeCompile.call(mat,sh);
   if(sh.fragmentShader.split(spec.anchor).length!==2)throw Error('PRF1 source energy anchor changed');
   Object.assign(sh.uniforms,u);sh.fragmentShader=GLSL+sh.fragmentShader.replace(spec.anchor,`
   if(gl_FrontFacing && prfValid>.5){
    vec3 prfP=(prfWorldFromView*vec4(-vViewPosition,1.)).xyz;
    vec3 prfNorm=normalize(mat3(prfWorldFromView)*normal);
    vec3 prfView=normalize(mat3(prfWorldFromView)*vViewPosition);
    vec3 prfR;if(prfTry(prfP,prfNorm,prfView,prfR))${spec.refl}=prfR;
   }
   ${spec.anchor}`);
  };mat.customProgramCacheKey=()=> 'prf1-native-'+r+'-hdr-depth';
  const row={owners,src,sourceHook:src.onBeforeCompile,sourceKey:src.customProgramCacheKey,mat,u,fallback,active:false,cached:null,error:null,matched:0,draws:0,auxiliary:0,original:owners.map(o=>({o,g:o.geometry,hook:o.onBeforeRender,on:null}))};
  for(const a of row.original){a.on=function(R,S,C,G,M,group){a.hook.call(this,R,S,C,G,M,group);u.prfValid.value=0;if(C!==primary){row.auxiliary++;return;}row.draws++;if(!busy&&row.cached?.mode===mode&&retail.audit().enabled&&cameraWithinCapture(C,row.cached)){row.matched++;u.prfValid.value=1;u.prfWorldFromView.value.copy(C.matrixWorld);}if(mat.envMap!==src.envMap){mat.envMap=src.envMap;mat.needsUpdate=true;}};}
  return [r,row];
 }));
 function own(row){if(row.src.onBeforeCompile!==row.sourceHook||row.src.customProgramCacheKey!==row.sourceKey)throw Error('PRF1 source shader ownership changed');for(const a of row.original)if(a.o.geometry!==a.g||a.o.material!==(row.active?row.mat:row.src)||a.o.onBeforeRender!==(row.active?a.on:a.hook))throw Error('PRF1 source ownership changed');}
 function invalidate(row){row.cached?.target.dispose();row.cached=null;row.u.prfValid.value=0;row.u.prfColor.value=row.u.prfDepth.value=row.fallback;}
 function setEnabled(r,on){const row=rows[r];if(!row||disposed)throw Error('PRF1 invalid face');own(row);if(on&&(!row.cached||row.cached.mode!==mode||!retail.audit().enabled))throw Error('PRF1 matching capture/mood required');row.active=!!on;for(const a of row.original){a.o.material=on?row.mat:row.src;a.o.onBeforeRender=on?a.on:a.hook;}row.u.prfValid.value=0;return audit();}
 function setMode(m){if(!MODES.has(m)||disposed)throw Error('PRF1 invalid mood');if(m!==mode){for(const r of roles){setEnabled(r,false);invalidate(rows[r]);}mode=m;}return audit();}
 function capture(r,camera){const row=rows[r];if(!row||disposed||busy||!camera?.isPerspectiveCamera||!Number.isFinite(camera.aspect)||camera.aspect<.25||camera.aspect>4||!retail.audit().enabled)throw Error('PRF1 exact review capture unavailable');for(const q of Object.values(rows))own(q);
 if(!renderer.capabilities?.isWebGL2||renderer.xr.isPresenting||renderer.capabilities.logarithmicDepthBuffer||renderer.capabilities.reversedDepthBuffer||!renderer.extensions.has('EXT_color_buffer_float'))throw Error('PRF1 standard WebGL2 depth/HDR needed');
 const f=F[r],eye=camera.getWorldPosition(new T.Vector3()),direction=camera.getWorldDirection(new T.Vector3());let target=null;busy=true;
 try{
  const c=camera.clone(false);c.position.copy(eye);c.quaternion.copy(camera.getWorldQuaternion(new T.Quaternion()));c.updateMatrixWorld(true);
  c.fov=Math.min(100,c.fov+22);c.updateProjectionMatrix();const p=peaceReflectCamera(c,f.N,f.point);
  const w=Math.round(maxPixels*Math.min(1,c.aspect)),h=Math.round(maxPixels*Math.min(1,1/c.aspect));
  target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,depthBuffer:true,stencilBuffer:false,samples:0});target.texture.generateMipmaps=false;target.depthTexture=new T.DepthTexture(w,h,T.UnsignedIntType);target.depthTexture.minFilter=target.depthTexture.magFilter=T.NearestFilter;
  withPeaceRetailReflectionCapture(renderer,scene,row.owners[0],[...hidden,...row.owners.slice(1)],()=>captureRender(renderer,scene,p.camera,target));
  if(renderer.getContext?.().isContextLost?.())throw Error('PRF1 context lost during capture');
  const vp=p.camera.projectionMatrix.clone().multiply(p.camera.matrixWorldInverse);invalidate(row);
  row.cached={target,eye,direction,mode,w,h};target=null;row.u.prfVP.value.copy(vp);row.u.prfInvVP.value.copy(vp).invert();row.u.prfForward.value.copy(p.camera.getWorldDirection(new T.Vector3()));row.u.prfSize.value.set(w,h);row.u.prfColor.value=row.cached.target.texture;row.u.prfDepth.value=row.cached.target.depthTexture;row.error=null;
  return {ok:true,...audit()};
 }catch(e){target?.dispose();invalidate(row);row.error=String(e);setEnabled(r,false);return {ok:false,error:row.error};}finally{busy=false;}
 }
 function beginPrimaryFrame(camera){if(disposed||!camera?.isPerspectiveCamera)throw Error('PRF1 exact primary camera required');primary=camera;for(const row of Object.values(rows)){row.draws=row.matched=row.auxiliary=0;row.u.prfValid.value=0;}}
 function audit(){return {mode,limits:PRF_LIMITS,livePasses:0,faces:Object.fromEntries(roles.map(r=>{const row=rows[r];return [r,{enabled:row.active,cached:row.cached?{mode:row.cached.mode,width:row.cached.w,height:row.cached.h}:null,owners:row.owners.length,vertices:row.owners.map(o=>o.geometry.attributes.position.count),primaryDraws:row.draws,primaryPoseQualified:row.matched,auxiliaryDraws:row.auxiliary,error:row.error,restored:!row.active&&row.owners.every(o=>o.material===row.src)}];}))};}
 return {capture,beginPrimaryFrame,setEnabled,setMode,audit,invalidate(){for(const r of roles){setEnabled(r,false);invalidate(rows[r]);}return audit();},dispose(){if(disposed)return;for(const r of roles){setEnabled(r,false);const row=rows[r];invalidate(row);row.mat.dispose();row.fallback.dispose();}disposed=true;}};
}
