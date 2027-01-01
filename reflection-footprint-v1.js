// Source-pinned exact planar receiver footprint culling, opt-in review only.
// No changes to raster projection, materials, geometry, receiver textures or scene visibility.
import * as T from 'three';
import pins from './reflection-shader-pins-v1.json' with {type:'json'};
import {buildStaticRange,staticVisibleRange} from './tools/act34-static-range-cull.js';
const eps=1e-6, finiteMat=m=>m?.elements?.length===16&&m.elements.every(Number.isFinite);
const finiteBox=b=>b?.min?.toArray().every(Number.isFinite)&&b.max.toArray().every(Number.isFinite)&&!b.isEmpty();
const digest=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const clamp=x=>Math.max(0,Math.min(1,x));
const baseMaterialHooks=m=>m?.onBeforeCompile===T.Material.prototype.onBeforeCompile&&m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey;
const rigid=m=>{if(!finiteMat(m))return false;const e=m.elements,x=new T.Vector3(e[0],e[1],e[2]),y=new T.Vector3(e[4],e[5],e[6]),z=new T.Vector3(e[8],e[9],e[10]);return [x.lengthSq(),y.lengthSq(),z.lengthSq()].every(l=>Math.abs(l-1)<1e-5)&&Math.max(Math.abs(x.dot(y)),Math.abs(x.dot(z)),Math.abs(y.dot(z)))<1e-5;};
function clipPoly(poly,plane){
 const out=[];if(!poly.length)return out;
 let p=poly.at(-1),dp=plane(p);
 for(const q of poly){const dq=plane(q),insideP=dp>=0,insideQ=dq>=0;
  if(insideP!==insideQ){const d=dp-dq;if(!Number.isFinite(d)||Math.abs(d)<1e-300)return null;const t=dp/d;if(!Number.isFinite(t)||t<0||t>1)return null;out.push(p.map((v,i)=>v+(q[i]-v)*t));}
  if(insideQ)out.push(q);p=q;dp=dq;
 }
 return out;
}
const clipPlanes=[p=>(1+eps)*p[3]+p[0],p=>(1+eps)*p[3]-p[0],p=>(1+eps)*p[3]+p[1],p=>(1+eps)*p[3]-p[1],p=>(1+eps)*p[3]+p[2],p=>(1+eps)*p[3]-p[2]];
// Triangle vertices carry [main clip xyzw, reflection sample xyzw, world xyz].
// Homogeneous clipping interpolates all attributes linearly. With strictly
// positive reflection w, projective UV extrema of each clipped convex polygon
// occur at its vertices. No depth occlusion guess or bounding-sphere heuristic.
export function clipReceiverSampleBounds(receiver,mainCamera,textureMatrix,{space,maxTriangles=30000}={}){
 const fail=reason=>({valid:false,reason});
 if(!receiver?.isMesh||receiver.isSkinnedMesh||receiver.isInstancedMesh||receiver.isBatchedMesh||!['world','local'].includes(space)||
 !mainCamera?.isPerspectiveCamera||mainCamera.isArrayCamera||mainCamera.coordinateSystem!==T.WebGLCoordinateSystem||mainCamera.reversedDepth||
 !rigid(mainCamera.matrixWorld)||!finiteMat(mainCamera.matrixWorldInverse)||!finiteMat(mainCamera.projectionMatrix)||!finiteMat(receiver.matrixWorld)||!finiteMat(textureMatrix))return fail('unsupported receiver/camera transform');
 const g=receiver.geometry,p=g?.attributes?.position,idx=g?.index;
 if(!p||p.itemSize!==3||p.normalized||Object.keys(g.morphAttributes??{}).length)return fail('unsupported receiver positions');
 const n=idx?.count??p.count;if(n%3!==0||n/3>maxTriangles||n<3)return fail('receiver triangle limit');
 const mv=new T.Matrix4().multiplyMatrices(mainCamera.projectionMatrix,mainCamera.matrixWorldInverse).multiply(receiver.matrixWorld);
 const sm=space==='world'?new T.Matrix4().multiplyMatrices(textureMatrix,receiver.matrixWorld):textureMatrix;
 const pos=new T.Vector4(),q=new T.Vector4(),s=new T.Vector4(),w=new T.Vector4(),vertices=[];
 for(let i=0;i<p.count;i++){
  pos.set(p.getX(i),p.getY(i),p.getZ(i),1);q.copy(pos).applyMatrix4(mv);s.copy(pos).applyMatrix4(sm);w.copy(pos).applyMatrix4(receiver.matrixWorld);
  const a=[q.x,q.y,q.z,q.w,s.x,s.y,s.z,s.w,w.x,w.y,w.z];if(!a.every(Number.isFinite))return fail('nonfinite receiver vertex');vertices.push(a);
 }
 const eye=new T.Vector3().setFromMatrixPosition(mainCamera.matrixWorld),box=new T.Box3(),point=new T.Vector3();
 let clippedTriangles=0,clippedVertices=0,minDistance=Infinity,u0=Infinity,v0=Infinity,u1=-Infinity,v1=-Infinity;
 for(let i=0;i<n;i+=3){const j0=idx?idx.getX(i):i,j1=idx?idx.getX(i+1):i+1,j2=idx?idx.getX(i+2):i+2;
  if(![j0,j1,j2].every(j=>Number.isInteger(j)&&j>=0&&j<vertices.length))return fail('bad receiver index');
  let poly=[vertices[j0],vertices[j1],vertices[j2]];
  for(const plane of clipPlanes){poly=clipPoly(poly,plane);if(poly===null)return fail('unstable clip intersection');if(!poly.length)break;}
  if(poly.length<3)continue;
  clippedTriangles++;box.makeEmpty();
  for(const a of poly){if(a[7]<=1e-7||a[3]<=1e-7)return fail('reflection/projective w not strictly positive');
   const u=a[4]/a[7],v=a[5]/a[7];if(!Number.isFinite(u+v))return fail('nonfinite reflection UV');
   u0=Math.min(u0,u);u1=Math.max(u1,u);v0=Math.min(v0,v);v1=Math.max(v1,v);box.expandByPoint(point.set(a[8],a[9],a[10]));clippedVertices++;
  }
  // Polygon AABB is a superset: point-to-box distance never exceeds true
  // eye-to-clipped-surface distance. Extra metric margin protects float paths.
  minDistance=Math.min(minDistance,Math.max(0,box.distanceToPoint(eye)-.01));
 }
 return {valid:true,empty:!clippedTriangles,triangles:n/3,clippedTriangles,clippedVertices,minDistance:clippedTriangles?minDistance:null,uv:clippedTriangles?[u0,v0,u1,v1]:null};
}
// Exact audited shader bounds (unit surfaceNormal, rigid main camera, all
// pinned base/V4/F09/F10 perturbations; no unknown shader configuration).
export function reflectionSampleMargin(profile,minDistance,distortionScale=0){
 if(profile==='wetV35')return {x:.01101,y:.01101}; // base: .0055+.004, N35: .0045+.0065
 if(profile!=='waterV44'||!Number.isFinite(minDistance)||minDistance<=1e-6||!Number.isFinite(distortionScale)||distortionScale<0||distortionScale>4)return null;
 const inv=1/minDistance,base=(.024+.36*inv)*distortionScale*1.00002;
 const alt=(.029+Math.min(inv,.08)*.27)*distortionScale*1.00002;
 // Base lobe maximum .0038/.017*(.8+.65); extra (.0012,.024).
 // F10 lobe unresolved<=.4, far<=1, y uses 2*lobe.y; mix samples union.
 return {x:Math.max(base*1.38+.00551,alt*.88+.0066)+.0001,
         y:Math.max(base*1.47+.02465,alt*1.44+.0784)+.0001};
}
export function expandSampleBounds(uv,margin,width,height){
 if(!uv||uv.length!==4||!uv.every(Number.isFinite)||!margin||!Number.isFinite(margin.x+margin.y)||margin.x<0||margin.y<0||!Number.isSafeInteger(width)||!Number.isSafeInteger(height)||width<2||height<2)return null;
 const mx=margin.x+2/width,my=margin.y+2/height;
 // Clamp-to-edge means even samples outside normalized range read border pixels;
 // keep an additional two actual texels around the clamped footprint.
 const u0=clamp(clamp(uv[0]-mx)-2/width),v0=clamp(clamp(uv[1]-my)-2/height);
 const u1=clamp(clamp(uv[2]+mx)+2/width),v1=clamp(clamp(uv[3]+my)+2/height);
 return u1>u0&&v1>v0?[u0,v0,u1,v1]:null;
}
export function croppedCullCamera(camera,uv){
 if(!camera?.isPerspectiveCamera||camera.isArrayCamera||camera.coordinateSystem!==T.WebGLCoordinateSystem||camera.reversedDepth||!finiteMat(camera.projectionMatrix)||!finiteMat(camera.matrixWorldInverse)||!uv||!uv.every(Number.isFinite))return null;
 const [u0,v0,u1,v1]=uv,sx=u1-u0,sy=v1-v0,dx=u0+u1-1,dy=v0+v1-1;
 if(sx<=1e-8||sy<=1e-8)return null;
 const crop=new T.Matrix4().set(1/sx,0,0,-dx/sx,0,1/sy,0,-dy/sy,0,0,1,0,0,0,0,1);
 return {isCamera:true,isPerspectiveCamera:true,isArrayCamera:false,coordinateSystem:T.WebGLCoordinateSystem,reversedDepth:false,
  projectionMatrix:crop.multiply(camera.projectionMatrix),matrixWorldInverse:camera.matrixWorldInverse};
}
function targetSafe(target,texture){
 if(!target||target.texture!==texture||target.textures?.length!==1||target.samples!==0||target.scissorTest||!texture?.isRenderTargetTexture||
 texture.generateMipmaps||texture.wrapS!==T.ClampToEdgeWrapping||texture.wrapT!==T.ClampToEdgeWrapping||texture.anisotropy!==1||
 ![T.LinearFilter,T.NearestFilter].includes(texture.minFilter)||![T.LinearFilter,T.NearestFilter].includes(texture.magFilter))return false;
 const v=target.viewport;return !!v&&v.x===0&&v.y===0&&v.z===target.width&&v.w===target.height;
}
const defaultStatic=(o,g,m)=>!!(o?.isMesh&&o.geometry===g&&o.frustumCulled&&o.material===m&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&
 !o.isWater&&!o.isReflector&&g?.attributes?.position&&Object.keys(g.morphAttributes??{}).length===0&&
 (m?.isMeshStandardMaterial||m?.isMeshPhysicalMaterial||m?.isMeshBasicMaterial||m?.isMeshLambertMaterial||m?.isMeshPhongMaterial)&&
 !m.transparent&&!m.displacementMap&&!m.wireframe&&!(m.transmission>0)&&baseMaterialHooks(m)&&
 g.drawRange.start===0&&g.drawRange.count===Infinity&&!g.groups.length&&g.attributes.position.itemSize===3&&!g.attributes.position.normalized&&finiteMat(o.matrixWorld));
function materialUsesTexture(material,texture){
 for(const m of [].concat(material??[])){if(!m)continue;for(const value of Object.values(m))if(value===texture)return true;
  for(const u of Object.values(m.uniforms??{})){const value=u?.value;if(value===texture||Array.isArray(value)&&value.includes(texture))return true;}
 }return false;
}
function textureExclusive(scene,receiver,texture){if(scene.environment===texture||scene.background===texture)return false;let yes=true;scene.traverseVisible(o=>{if(o!==receiver&&materialUsesTexture(o.material,texture))yes=false;});return yes;}
// Reviewed CPU bound: same order-preserving source blocks as V44. A proxy
// cull-camera only feeds CPU tests; never passed to actual renderer or materials.
export async function installReflectionFootprintCull(renderer,scene,mainCamera,receivers,{enabled=false,rangeRoots=[],maxReceiverTriangles=30000,blockTriangles=1024,hash=digest}={}){
 if(!renderer?.isWebGLRenderer||typeof renderer.render!=='function'||typeof renderer.renderBufferDirect!=='function')throw Error('Native WebGL renderer required');
 const records=new Map(),receiverRecords=[],boundsCache=new WeakMap(),frustum=new T.Frustum(),matrix=new T.Matrix4();
 let active=!!enabled,disposed=false,summary={passes:[],fallbacks:{},skippedPasses:0,skippedCalls:0,skippedTriangles:0,trimmedTriangles:0};
 const fail=reason=>{summary.fallbacks[reason]=(summary.fallbacks[reason]??0)+1};
 for(const root of rangeRoots.filter(Boolean))root.traverse(o=>{if(!records.has(o)){const r=buildStaticRange(o,{minTriangles:8192,blockTriangles});if(r)records.set(o,r)}});
 for(const requested of receivers.filter(Boolean)){
  const {receiver,profile}=requested,m=receiver?.material,pin=pins[profile];if(!pin||!m?.isShaderMaterial||!baseMaterialHooks(m)){fail('unsupported shader');continue}
  const [fh,vh]=await Promise.all([hash(m.fragmentShader),hash(m.vertexShader)]);if(fh!==pin.fragmentSHA256||vh!==pin.vertexSHA256){fail('shader pin mismatch');continue}
  const original=receiver.onBeforeRender,fragment=m.fragmentShader,vertex=m.vertexShader,space=profile==='waterV44'?'world':'local',uniform=profile==='waterV44'?'mirrorSampler':'tDiffuse';
  const record={receiver,profile,space,m,original,fragment,vertex,uniform};receiverRecords.push(record);
  receiver.onBeforeRender=function(r,world,camera,...args){
   if(!active||disposed||r!==renderer||world!==scene||camera!==mainCamera||receiver.material!==m||m.fragmentShader!==fragment||m.vertexShader!==vertex||!baseMaterialHooks(m))return original.call(this,r,world,camera,...args);
   const originalRender=r.render;let nested=false;
   r.render=function(s,c,...rest){
    if(nested||s!==world||c===camera)return originalRender.call(this,s,c,...rest);
    const target=r.getRenderTarget(),texture=m.uniforms?.[uniform]?.value;
    if(!targetSafe(target,texture)||!textureExclusive(world,receiver,texture)){fail('target/filter/other consumer');return originalRender.call(this,s,c,...rest);}
    const fp=clipReceiverSampleBounds(receiver,camera,m.uniforms?.textureMatrix?.value,{space,maxTriangles:maxReceiverTriangles});
    if(!fp.valid){fail(fp.reason);return originalRender.call(this,s,c,...rest)}
    const pass={profile,receiver:receiver.name,triangleCount:fp.triangles,clippedTriangles:fp.clippedTriangles,clippedVertices:fp.clippedVertices,minDistance:fp.minDistance,uv:fp.uv,skippedCalls:0,skippedTriangles:0,trimmedTriangles:0,rangeCalls:0};
    summary.passes.push(pass);
    // Empty after six conservatively expanded main-camera clip planes:
    // no receiver fragment can sample this target at this frame. Next frame
    // remains original and redraws whenever any receiver triangle is visible.
    if(fp.empty){pass.skippedPass=true;summary.skippedPasses++;return;}
    const phase=m.uniforms?.riverV4Phase?.value;
    if(profile==='waterV44'&&(!Number.isFinite(phase)||phase<0||phase>1)){fail('water phase outside audited range');return originalRender.call(this,s,c,...rest)}
    const margin=reflectionSampleMargin(profile,fp.minDistance,Number(m.uniforms?.distortionScale?.value??0));
    const uv=expandSampleBounds(fp.uv,margin,target.width,target.height),crop=uv?croppedCullCamera(c,uv):null;pass.expandedUV=uv;pass.margin=margin;
    if(!crop){fail('unbounded shader margin/crop');return originalRender.call(this,s,c,...rest)}
    pass.sampledArea=(uv[2]-uv[0])*(uv[3]-uv[1]);
    if(pass.sampledArea>=.9999){fail('full sampled target');return originalRender.call(this,s,c,...rest)}
    const originalDraw=r.renderBufferDirect;
    function draw(cam,sc,g,material,o,group){
     // No mesh visibility flags changed. Keep real callbacks, ordering, light
     // lists, shadows, render targets, and all raster cameras.
     if(cam!==c||sc!==s||group||!defaultStatic(o,g,material))return originalDraw.apply(this,arguments);
     const pos=g.attributes.position,index=g.index,n=index?.count??pos.count;
     if(!Number.isInteger(n)||n%3!==0)return originalDraw.apply(this,arguments);
     let rec=boundsCache.get(g);if(!rec||rec.pos!==pos||rec.version!==pos.version){const box=new T.Box3().setFromBufferAttribute(pos);if(!finiteBox(box))return originalDraw.apply(this,arguments);box.expandByScalar(Math.max(.05,Math.max(...box.min.toArray().map(Math.abs),...box.max.toArray().map(Math.abs))*1e-5));rec={pos,version:pos.version,box};boundsCache.set(g,rec);}
     matrix.multiplyMatrices(crop.projectionMatrix,crop.matrixWorldInverse).multiply(o.matrixWorld);
     if(!finiteMat(matrix))return originalDraw.apply(this,arguments);
     frustum.setFromProjectionMatrix(matrix,T.WebGLCoordinateSystem);
     if(frustum.planes.some(p=>!Number.isFinite(p.constant+p.normal.lengthSq())||p.normal.lengthSq()<.5))return originalDraw.apply(this,arguments);
     // Only side planes: oblique near/far untouched, conservatively retain
     // anything whose local box can intersect a sampled XY camera ray.
     if(frustum.planes.slice(0,4).some(p=>p.distanceToPoint(new T.Vector3(p.normal.x>=0?rec.box.max.x:rec.box.min.x,p.normal.y>=0?rec.box.max.y:rec.box.min.y,p.normal.z>=0?rec.box.max.z:rec.box.min.z))<-.001)){
      pass.skippedCalls++;pass.skippedTriangles+=n/3;summary.skippedCalls++;summary.skippedTriangles+=n/3;return;
     }
     const rr=records.get(o);if(!rr)return originalDraw.apply(this,arguments);
     const range=staticVisibleRange(rr,crop,frustum,matrix);if(range.fallback||range.count===n)return originalDraw.apply(this,arguments);
     pass.rangeCalls++;
     if(!range.count){pass.skippedCalls++;pass.skippedTriangles+=n/3;summary.skippedCalls++;summary.skippedTriangles+=n/3;return;}
     pass.trimmedTriangles+=(n-range.count)/3;summary.trimmedTriangles+=(n-range.count)/3;
     const oldStart=g.drawRange.start,oldCount=g.drawRange.count;g.setDrawRange(range.start,range.count);
     try{return originalDraw.apply(this,arguments)}finally{g.setDrawRange(oldStart,oldCount)}
    }
    nested=true;r.renderBufferDirect=draw;
    try{return originalRender.call(this,s,c,...rest)}finally{r.renderBufferDirect=originalDraw;nested=false;}
   };
   try{return original.call(this,r,world,camera,...args)}finally{r.render=originalRender;}
  };
  record.wrapper=receiver.onBeforeRender;
 }
 return {setEnabled(on){active=!!on&&!disposed;this.reset();},reset(){summary={passes:[],fallbacks:{},skippedPasses:0,skippedCalls:0,skippedTriangles:0,trimmedTriangles:0}},audit(){return {enabled:active,shaderPins:receiverRecords.map(r=>r.profile),rangeSourceMeshes:records.size,...summary,scope:'Conservative CPU reflection sample footprint / exact source range only. No raster camera or shader changes; counts are suppressed source submissions, not hardware timings.'}},dispose(){for(const r of receiverRecords){if(r.receiver.onBeforeRender!==r.wrapper)throw Error('Reflection wrapper ownership changed');r.receiver.onBeforeRender=r.original;}active=false;disposed=true;records.clear();}};
}

