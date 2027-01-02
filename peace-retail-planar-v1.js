/** PRP1 optional same-pose native planar reflection for the six coplanar PRV86
 * panes. No generic radiance texture, new geometry, shop light or live pass.
 * Explicit capture uses actual selected native source scene. Stale view/mood
 * falls back to native HR2 IBL. Not an interactive-performance claim. */
import * as T from 'three';
const modes=new Set(['day','dusk','night']),one=new T.Vector3(1,1,1);
const bias=new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1);
const matrixDifference=(a,b)=>Math.max(...a.elements.map((x,i)=>Math.abs(x-b.elements[i])));
function verifyPane(retail){
 if(!retail?.audit||!retail.group?.isGroup||!retail.plan?.N?.isVector3||retail.audit().newDraws!==9)throw Error('PRP1 exact three-bay candidate required');
 const found=retail.group.children.filter(m=>m.name==='PRV86 exact shared native HR2 glazing');
 if(found.length!==1)throw Error('PRP1 exact pane mesh unavailable');
 const mesh=found[0],source=mesh.material,geom=mesh.geometry,p=geom.attributes.position;
 if(!mesh.isMesh||source?.userData?.hr2Glass!==true||source.userData.heritageMaterial!=='peaceGlassHR2'||source.customProgramCacheKey()!=='hr2b-explicit-reflect-transmit'||!source.transparent||source.depthWrite!==false||geom.index||p.count!==36||mesh.position.lengthSq()>1e-10||mesh.scale.distanceTo(one)>1e-7||mesh.quaternion.angleTo(new T.Quaternion())>1e-7)throw Error('PRP1 unexpected native glazing ownership');
 retail.group.updateWorldMatrix(true,true);
 const planeP=retail.plan.A.clone().addScaledVector(retail.plan.N,-.56),N=retail.plan.N.clone();
 // Candidate source positions were transformed into destination local space.
 // Compare actual world-space points rather than assuming root identity.
 // The existing source plan is in native world metric frame; root is identity.
 const worldPoints=[],byBay=[0,0,0];
 for(let i=0;i<p.count;i++){
  const w=new T.Vector3().fromBufferAttribute(p,i).applyMatrix4(mesh.matrixWorld),l=retail.plan.local(w);
  if(Math.abs(l[2]+.56)>.00015)throw Error('PRP1 pane no longer on exact calibrated plane');
  const bay=retail.plan.bays.findIndex(b=>Math.abs(l[0]-b.x)<=b.w/2+.001);
  if(bay<0)throw Error('PRP1 pane outside three source-supported limits');byBay[bay]++;worldPoints.push(w);
 }
 if(byBay.some(n=>n!==12))throw Error('PRP1 pane groups changed');
 return {mesh,source,geom,N,point:planeP,byBay,worldPoints};
}
export function peaceReflectCamera(camera,N,point,{clipBias=0}={}){
 if(!camera?.isPerspectiveCamera||!N?.isVector3||!point?.isVector3||Math.abs(N.length()-1)>1e-7||clipBias<0||clipBias>.003)throw Error('PRP1 native perspective camera/plane required');
 camera.updateWorldMatrix(true,false);const pos=camera.getWorldPosition(new T.Vector3()),d=pos.clone().sub(point).dot(N);
 if(d<.04)throw Error('PRP1 viewer must be outward of physical panes');
 const refl=camera.clone(false),v=camera.getWorldDirection(new T.Vector3()).reflect(N),up=new T.Vector3(0,1,0).transformDirection(camera.matrixWorld).reflect(N);
 refl.position.copy(pos).addScaledVector(N,-2*d);refl.up.copy(up);refl.lookAt(refl.position.clone().add(v));refl.layers.mask=camera.layers.mask;refl.updateMatrixWorld(true);
 refl.projectionMatrix.copy(camera.projectionMatrix);const m=refl.projectionMatrix.elements;m[8]*=-1;m[12]*=-1;
 const matrix=bias.clone().multiply(refl.projectionMatrix).multiply(refl.matrixWorldInverse).multiply(camera.matrixWorld);
 const plane=new T.Plane().setFromNormalAndCoplanarPoint(N,point).applyMatrix4(refl.matrixWorldInverse),cp=new T.Vector4(plane.normal.x,plane.normal.y,plane.normal.z,plane.constant),q=new T.Vector4((Math.sign(cp.x)+m[8])/m[0],(Math.sign(cp.y)+m[9])/m[5],-1,(1+m[10])/m[14]);
 const denominator=cp.dot(q);if(!Number.isFinite(denominator)||denominator<=1e-9)throw Error('PRP1 invalid oblique clip for current view');
 cp.multiplyScalar(2/denominator);m[2]=cp.x;m[6]=cp.y;m[10]=cp.z+1-clipBias;m[14]=cp.w;refl.projectionMatrixInverse.copy(refl.projectionMatrix).invert();
 return {camera:refl,matrix,distance:d,clipPlane:plane};
}
/** Exact viewport crop to native pane vertices, with conservative full-target
 * fallback for any behind-camera vertex and two-pixel filtering guard. */
export function cropPeaceReflection(pair,view,worldPoints,fullW,fullH){
 const bounds=[Infinity,Infinity,-Infinity,-Infinity],q=new T.Vector4(),v=new T.Vector3();
 for(const w of worldPoints){
  v.copy(w).applyMatrix4(view.matrixWorldInverse);q.set(v.x,v.y,v.z,1).applyMatrix4(pair.matrix);
  if(q.w<=1e-7||!q.toArray().every(Number.isFinite))return {matrix:pair.matrix,w:fullW,h:fullH,crop:[0,0,fullW,fullH],fallback:'behind or invalid projection'};
  const x=q.x/q.w,y=q.y/q.w;bounds[0]=Math.min(bounds[0],x);bounds[1]=Math.min(bounds[1],y);bounds[2]=Math.max(bounds[2],x);bounds[3]=Math.max(bounds[3],y);
 }
 if(bounds[2]<=0||bounds[0]>=1||bounds[3]<=0||bounds[1]>=1)throw Error('PRP1 exact projected panes are offscreen');
 const x0=Math.max(0,Math.floor(bounds[0]*fullW)-2),y0=Math.max(0,Math.floor(bounds[1]*fullH)-2),x1=Math.min(fullW,Math.ceil(bounds[2]*fullW)+2),y1=Math.min(fullH,Math.ceil(bounds[3]*fullH)+2);
 const w=x1-x0,h=y1-y0,u0=x0/fullW,u1=x1/fullW,v0=y0/fullH,v1=y1/fullH,du=u1-u0,dv=v1-v0;
 const clip=new T.Matrix4().set(1/du,0,0,(1-u0-u1)/du,0,1/dv,0,(1-v0-v1)/dv,0,0,1,0,0,0,0,1),uv=new T.Matrix4().set(1/du,0,0,-u0/du,0,1/dv,0,-v0/dv,0,0,1,0,0,0,0,1);
 pair.camera.projectionMatrix.premultiply(clip);pair.camera.projectionMatrixInverse.copy(pair.camera.projectionMatrix).invert();
 return {matrix:uv.multiply(pair.matrix),w,h,crop:[x0,y0,x1,y1],fallback:null};
}
function covered(o,hidden){for(let q=o;q;q=q.parent)if(hidden.has(q))return true;return false;}
export function withPeaceRetailReflectionCapture(renderer,scene,mesh,hidden,action){
 if(!renderer?.isWebGLRenderer||!scene?.isScene||!mesh?.isMesh||typeof action!=='function')throw Error('PRP1 actual native capture required');
 if(renderer.getRenderTarget()!==null)throw Error('PRP1 capture needs idle default framebuffer');
 const h=new Set(hidden.filter(Boolean)),ancestors=new Set();for(let x=mesh;x;x=x.parent)ancestors.add(x);
 for(const o of h)if(!o?.isObject3D||ancestors.has(o))throw Error('PRP1 invalid capture visibility scope');
 scene.traverseVisible(o=>{if((o.isWater||o.isReflector||o.isRefractor)&&!covered(o,h))throw Error('PRP1 unhidden recursive reflector: '+(o.name||o.type));});
 const vars=[...h,mesh].map(o=>[o,o.visible]),s={target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),vp:renderer.getViewport(new T.Vector4()),sc:renderer.getScissor(new T.Vector4()),test:renderer.getScissorTest(),auto:renderer.autoClear,tone:renderer.toneMapping,exp:renderer.toneMappingExposure,xr:renderer.xr.enabled,shadow:renderer.shadowMap?.autoUpdate,shadowNeeds:renderer.shadowMap?.needsUpdate,clear:renderer.getClearColor(new T.Color()),alpha:renderer.getClearAlpha()};
 try{
  for(const [o] of vars)o.visible=false;
  renderer.xr.enabled=false;renderer.autoClear=true;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.setScissorTest(false);
  if(renderer.shadowMap)renderer.shadowMap.autoUpdate=false;
  return action();
 }finally{
  for(const [o,v] of vars)o.visible=v;
  renderer.setRenderTarget(s.target,s.face,s.mip);renderer.setViewport(s.vp);renderer.setScissor(s.sc);renderer.setScissorTest(s.test);
  renderer.autoClear=s.auto;renderer.toneMapping=s.tone;renderer.toneMappingExposure=s.exp;renderer.xr.enabled=s.xr;renderer.setClearColor(s.clear,s.alpha);
  if(renderer.shadowMap){renderer.shadowMap.autoUpdate=s.shadow;renderer.shadowMap.needsUpdate=s.shadowNeeds;}
 }
}
export function preparePeaceRetailPlanarV1({retail,renderer,scene,hidden=[],maxPixels=512,captureRender=(r,s,c,t)=>{r.setRenderTarget(t);r.clear();r.render(s,c);}}={}){
 if(!renderer?.isWebGLRenderer||!scene?.isScene||!Number.isInteger(maxPixels)||maxPixels<128||maxPixels>768||typeof captureRender!=='function')throw Error('PRP1 invalid native reflection setup');
 const {mesh,source,geom,N,point,byBay,worldPoints}=verifyPane(retail),oldBeforeRender=mesh.onBeforeRender,mat=source.clone();
 const u={prpValid:{value:0},prpColor:{value:null},prpMirrorFromView:{value:new T.Matrix4()}};
 const fragmentAnchor='float hr2Alpha=clamp(hr2F+hr2Abs,.06,.98);';
 mat.name='PRP1 actual local coplanar reflection HDR';mat.onBeforeCompile=shader=>{
  source.onBeforeCompile.call(mat,shader);
  if(!shader.fragmentShader.includes(fragmentAnchor))throw Error('PRP1 exact HR2 energy blend changed');
  Object.assign(shader.uniforms,u);shader.fragmentShader='uniform float prpValid; uniform sampler2D prpColor; uniform mat4 prpMirrorFromView;\n'+shader.fragmentShader.replace(fragmentAnchor,`
  if(prpValid>.5){
   vec4 prpProj=prpMirrorFromView*vec4(-vViewPosition,1.);
   vec2 prpUV=prpProj.xy/prpProj.w;
   if(prpProj.w>0.&&all(greaterThanEqual(prpUV,vec2(0.)))&&all(lessThanEqual(prpUV,vec2(1.))))hr2Reflection=texture2D(prpColor,prpUV).rgb;
  }
  ${fragmentAnchor}`);
 };mat.customProgramCacheKey=()=> 'prp1-hr2b-native-coplanar-hdr-same-pose';
 let mode='dusk',active=false,disposed=false,cached=null,captures=0,error=null,busy=false,lastUsed=false,primaryCamera=null;
 const freshFrame=()=>({primaryDraws:0,primaryMatched:0,auxiliaryDraws:0,auxiliaryMatched:0,lastPrimaryWorldMaxDifference:null,lastPrimaryProjectionMaxDifference:null,lastAuxiliaryWorldMaxDifference:null,lastAuxiliaryProjectionMaxDifference:null});
 let frame=freshFrame();
 function beginPrimaryFrame(camera){if(!camera?.isPerspectiveCamera||disposed)throw Error('PRP1 exact primary review camera required');primaryCamera=camera;frame=freshFrame();lastUsed=false;u.prpValid.value=0;}

 function assertOwned(){if(mesh.geometry!==geom||mesh.material!==(active?mat:source)||mesh.onBeforeRender!==(active?onBefore:oldBeforeRender))throw Error('PRP1 candidate ownership changed');}
 function onBefore(r,s,c,g,m,group){
  oldBeforeRender.call(mesh,r,s,c,g,m,group);
  u.prpValid.value=0;
  // The actual main glass may render before the transparent wet mirror.
  // Recursive mirror callbacks must never overwrite the primary camera audit.
  // Every draw still independently gets the exact pose validity uniform.
  const primary=c===(primaryCamera??cached?.sourceCamera);
  if(primary){frame.primaryDraws++;lastUsed=false;}else frame.auxiliaryDraws++;
  if(!cached||mode!==cached.mode||!retail.audit().enabled)return;
  c.updateWorldMatrix(true,false);
  const dw=matrixDifference(c.matrixWorld,cached.world),dp=matrixDifference(c.projectionMatrix,cached.projection),match=dw<=1e-7&&dp<=1e-7;
  if(primary){frame.lastPrimaryWorldMaxDifference=dw;frame.lastPrimaryProjectionMaxDifference=dp;lastUsed=match;if(match)frame.primaryMatched++;}
  else{frame.lastAuxiliaryWorldMaxDifference=dw;frame.lastAuxiliaryProjectionMaxDifference=dp;if(match)frame.auxiliaryMatched++;}
  if(match)u.prpValid.value=1;
  if(mat.envMap!==source.envMap){mat.envMap=source.envMap;mat.needsUpdate=true;}
 }
 function toggle(on){
  if(disposed)throw Error('PRP1 disposed');assertOwned();on=!!on;if(on&&(!retail.audit().enabled||!cached||cached.mode!==mode||error))throw Error('PRP1 valid native capture/current mood/retail required');
  mesh.material=on?mat:source;mesh.onBeforeRender=on?onBefore:oldBeforeRender;active=on;u.prpValid.value=0;lastUsed=false;frame=freshFrame();primaryCamera=null;return audit();
 }
 function capture(camera,which=mode){
  if(disposed||busy||!modes.has(which)||which!==mode||!retail.audit().enabled)throw Error('PRP1 active source retail and current mood required');assertOwned();
  const prior=cached;let target=null;busy=true;u.prpValid.value=0;
  try{
   if(renderer.getContext?.().isContextLost?.()||renderer.extensions?.has&&!renderer.extensions.has('EXT_color_buffer_float'))throw Error('PRP1 HDR render target unavailable');
   const pair=peaceReflectCamera(camera,N,point),size=renderer.getDrawingBufferSize(new T.Vector2()),scale=maxPixels/Math.max(size.x,size.y),fullW=Math.max(1,Math.round(size.x*scale)),fullH=Math.max(1,Math.round(size.y*scale)),{matrix,w,h,crop,fallback}=cropPeaceReflection(pair,camera,worldPoints,fullW,fullH);
   target=new T.WebGLRenderTarget(w,h,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,depthBuffer:true,stencilBuffer:false,samples:0});
   withPeaceRetailReflectionCapture(renderer,scene,mesh,hidden,()=>captureRender(renderer,scene,pair.camera,target));
   if(renderer.getContext?.().isContextLost?.())throw Error('PRP1 device lost during capture');
   cached={target,sourceCamera:camera,world:camera.matrixWorld.clone(),projection:camera.projectionMatrix.clone(),mode,w,h,fullW,fullH,crop,fallback,distance:pair.distance};target=null;
   u.prpColor.value=cached.target.texture;u.prpMirrorFromView.value.copy(matrix);error=null;captures++;prior?.target.dispose();
   return {ok:true,...audit()};
  }catch(e){target?.dispose();cached=null;prior?.target.dispose();error=String(e);if(active)toggle(false);return {ok:false,error};}finally{busy=false;}
 }
 function setMode(v){if(!modes.has(v)||disposed)throw Error('PRP1 invalid mode');assertOwned();if(v!==mode){if(active)toggle(false);cached?.target.dispose();cached=null;u.prpColor.value=null;mode=v;error=null;}return audit();}
 function audit(){return {active,mode,captures,error,cached:cached?{mode:cached.mode,width:cached.w,height:cached.h,fullWidth:cached.fullW,fullHeight:cached.fullH,viewportCrop:cached.crop,cropFallback:cached.fallback,cameraDistanceM:cached.distance}:null,reflectionUsedLastDraw:lastUsed,primaryFrame:{...frame},retailEnabled:retail.audit().enabled,sourceGeometryUnchanged:mesh.geometry===geom,sourceMaterialRestored:!active&&mesh.material===source,sourcePaneVertexCounts:byBay,planeWorld:point.toArray(),normalWorld:N.toArray(),targetPlaneLocalDepthM:-.56,energy:'original HR2 F and absorption unchanged; only actual reflected linear HDR radiance replaces generic IBL in exact pose; no additive gain',liveExtraPass:false,stalePoseFallback:true};}
 return {capture,setMode,setEnabled:toggle,beginPrimaryFrame,audit,dispose(){if(disposed)return;toggle(false);cached?.target.dispose();cached=null;u.prpColor.value=null;mat.dispose();disposed=true;}};
}
