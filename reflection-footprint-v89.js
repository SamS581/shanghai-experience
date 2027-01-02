// V89 review-only sampled-reflection receiver optimization and exact per-pass submission audit.
// Never modifies shader/texture values, cameras, object visibility, source buffers, or permanent draw ranges.
import * as T from 'three';
import pins from './reflection-shader-pins-v89.json' with {type:'json'};
import {reflectionSampleMargin,expandSampleBounds,croppedCullCamera} from './reflection-footprint-v1.js';
import {boundedReceiverV89} from './reflection-receiver-bound-v89.js';
import {boundPlanarReceiverHullV89} from './reflection-receiver-hull-v89.js';
import {buildStaticRange,staticVisibleRange} from './tools/act34-static-range-cull.js';
const finiteMat=m=>m?.elements?.length===16&&m.elements.every(Number.isFinite);
const finiteBox=b=>b?.min?.toArray().every(Number.isFinite)&&b.max.toArray().every(Number.isFinite)&&!b.isEmpty();
const defaultHooks=m=>m?.onBeforeCompile===T.Material.prototype.onBeforeCompile&&m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey;
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s)))).map(x=>x.toString(16).padStart(2,'0')).join('');
const clock=()=>globalThis.performance?.now?.()??Date.now();
const modes=new Set(['profile','empty','crop','crop-scissor']);
const targetSpecs={waterV44:[1024,512,'mirrorSampler','world'],wetV35:[512,384,'tDiffuse','local'],wetV56:[512,384,'tDiffuse','local']};
// V56: |warp|<=1.2 nominal texels and |blur|<=3.2 nominal texels, since
// tile finish is a step(8), wet in [0,1] and both coverage/pore are nonnegative.
// Original off-pocket V6 branch remains inside .0095; use .012 both axes.
export function v89SampleMargin(profile,minDistance,distortionScale=0){return profile==='wetV56'?{x:.012,y:.012}:reflectionSampleMargin(profile,minDistance,distortionScale);}
// Margins already include filtering + actual support texels; floor/ceil to
// whole target pixels, then one extra guard pixel for derivative helper lanes.
export function reflectionScissor(uv,w,h){
 if(!uv||uv.length!==4||!uv.every(Number.isFinite)||!Number.isInteger(w)||!Number.isInteger(h)||w<2||h<2||uv.some(x=>x<0||x>1)||uv[2]<=uv[0]||uv[3]<=uv[1])return null;
 const x=Math.max(0,Math.floor(uv[0]*w)-1),y=Math.max(0,Math.floor(uv[1]*h)-1),x1=Math.min(w,Math.ceil(uv[2]*w)+1),y1=Math.min(h,Math.ceil(uv[3]*h)+1);
 return new T.Vector4(x,y,x1-x,y1-y);
}
function targetSafe(target,texture,spec){
 if(!target||target.texture!==texture||target.textures?.length!==1||target.samples!==0||target.depthTexture||target.scissorTest||!texture?.isRenderTargetTexture||texture.generateMipmaps||texture.wrapS!==T.ClampToEdgeWrapping||texture.wrapT!==T.ClampToEdgeWrapping||texture.anisotropy!==1||![T.LinearFilter,T.NearestFilter].includes(texture.minFilter)||![T.LinearFilter,T.NearestFilter].includes(texture.magFilter))return false;
 const v=target.viewport;return !!v&&target.width===spec[0]&&target.height===spec[1]&&v.x===0&&v.y===0&&v.z===target.width&&v.w===target.height;
}
function valueUsesTexture(v,t,seen,depth=0){
 if(v===t)return true;
 if(!v||typeof v!=='object'||v.isTexture||ArrayBuffer.isView(v)||seen.has(v)||depth>5)return false;
 if(Array.isArray(v)){seen.add(v);return v.some(x=>valueUsesTexture(x,t,seen,depth+1));}
 // Only material uniform values of plain dictionaries, not Three's scene graph.
 if(Object.getPrototypeOf(v)!==Object.prototype&&Object.getPrototypeOf(v)!==null)return false;
 seen.add(v);return Object.values(v).some(x=>valueUsesTexture(x,t,seen,depth+1));
}
function textureExclusive(scene,receiver,t){
 if(scene.environment===t||scene.background===t||scene.overrideMaterial)return false;let exclusive=true;
 scene.traverse(o=>{if(o===receiver||!exclusive)return;for(const m of [].concat(o.material??[])){
  if(!m)continue;for(const v of Object.values(m)){if(v===t||Array.isArray(v)&&v.includes(t)){exclusive=false;return;}}
  if(valueUsesTexture(m.uniforms,t,new Set())||valueUsesTexture(m.userData,t,new Set())){exclusive=false;return;}
 }});return exclusive;
}
function staticMesh(o,g,m,group){return !!(o?.isMesh&&o.geometry===g&&o.frustumCulled&&o.material===m&&!group&&!o.isSkinnedMesh&&!o.isInstancedMesh&&!o.isBatchedMesh&&!o.isWater&&!o.isReflector&&g.attributes?.position&&Object.keys(g.morphAttributes??{}).length===0&&(m?.isMeshStandardMaterial||m?.isMeshPhysicalMaterial||m?.isMeshBasicMaterial||m?.isMeshLambertMaterial||m?.isMeshPhongMaterial)&&!m.transparent&&!m.displacementMap&&!m.wireframe&&!(m.transmission>0)&&defaultHooks(m)&&g.drawRange.start===0&&g.drawRange.count===Infinity&&!g.groups.length&&g.attributes.position.itemSize===3&&!g.attributes.position.normalized&&finiteMat(o.matrixWorld));}
const counters=r=>{const x=r.info?.render;return x&&Number.isFinite(x.calls+x.triangles)?{calls:x.calls,triangles:x.triangles}:null;};
// Installs only *after* selected materials (including Finish56) settled. If a
// shader/material or sampler changes afterwards, its exact fingerprint fails closed.
// Parent adapter pins exact V89 mutual hide pair, before installing this wrapper.
export async function installReflectionFootprintV89(renderer,scene,mainCamera,receivers,{mode='profile',rangeRoots=[],maxReceiverTriangles=30000,hash=sha}={}){
 if(!renderer?.isWebGLRenderer||typeof renderer.render!=='function'||typeof renderer.renderBufferDirect!=='function'||!modes.has(mode)||!mainCamera?.isPerspectiveCamera)throw Error('Exact WebGL reflection review arguments required');
 let activeMode=mode,disposed=false,summary,stack=[],reflection=null;const records=[],boundCache=new WeakMap(),receiverHulls=new WeakMap(),ranges=new Map();const f=new T.Frustum(),matrix=new T.Matrix4();
 for(const root of rangeRoots.filter(Boolean))root.traverse(o=>{if(!ranges.has(o)){const r=buildStaticRange(o,{minTriangles:8192,blockTriangles:1024});if(r)ranges.set(o,r);}});
 function reset(){if(stack.length)throw Error('Cannot reset in renderer pass');summary={passes:[],receiverPasses:[],skippedPasses:0,skippedCalls:0,skippedTriangles:0,trimmedTriangles:0,scissoredPixels:0,fallbacks:{}};}
 reset();const fail=k=>summary.fallbacks[k]=(summary.fallbacks[k]??0)+1;
 const originalRender=renderer.render,originalDraw=renderer.renderBufferDirect;
 function profileRender(s,c,...rest){const t=renderer.getRenderTarget?.(), label=reflection??(s===scene?(c===mainCamera?'main':'other-scene-camera'):'postprocess'),pass={kind:label,depth:stack.length,target:t?{width:t.width,height:t.height}:null,calls:0,triangles:0,unmeasuredDraws:0,byCamera:{},softwareWallMs:0};const start=clock();summary.passes.push(pass);stack.push({pass,c});
  try{return originalRender.call(this,s,c,...rest);}finally{stack.pop();pass.softwareWallMs=clock()-start;}}
 function profileDraw(c,s,g,m,o,group){const p=stack.at(-1),before=counters(renderer);try{return originalDraw.apply(this,arguments);}finally{if(p){const after=counters(renderer),d=before&&after?{calls:after.calls-before.calls,triangles:after.triangles-before.triangles}:null;if(!d||d.calls<0||d.triangles<0){p.pass.unmeasuredDraws++;}else{p.pass.calls+=d.calls;p.pass.triangles+=d.triangles;const k=c===p.c?'renderCamera':`aux:${c?.type??'unknown'}`,b=p.pass.byCamera[k]??={calls:0,triangles:0};b.calls+=d.calls;b.triangles+=d.triangles;}}}}
 // These wrappers only record original renderer.info deltas; no GPU timing claim.
 renderer.render=profileRender;renderer.renderBufferDirect=profileDraw;
 for(const receiver of receivers.filter(Boolean)){
  const m=receiver.material;if(!m?.isShaderMaterial||!defaultHooks(m)||(!receiver.isWater&&!receiver.isReflector)){fail('unsupported receiver material');continue;}
  const [fh,vh]=await Promise.all([hash(m.fragmentShader),hash(m.vertexShader)]);
  const profile=Object.keys(targetSpecs).find(k=>pins[k].fragmentSHA256===fh&&pins[k].vertexSHA256===vh&&(receiver.isWater?k==='waterV44':k!=='waterV44'));
  if(!profile){fail('shader pin mismatch');continue;}
  const spec=targetSpecs[profile],record={receiver,m,profile,spec,original:receiver.onBeforeRender,fragment:m.fragmentShader,vertex:m.vertexShader};records.push(record);
  receiver.onBeforeRender=function(r,world,camera,...args){
   if(disposed||r!==renderer||world!==scene||camera!==mainCamera||receiver.material!==m||m.fragmentShader!==record.fragment||m.vertexShader!==record.vertex||!defaultHooks(m)){
    if(!disposed&&r===renderer&&world===scene&&camera===mainCamera)fail('runtime shader or material ownership changed');return record.original.call(this,r,world,camera,...args);
   }
   const callRender=r.render;let nested=false;
   r.render=function(s,c,...rest){
    if(nested||s!==world||c===camera)return callRender.call(this,s,c,...rest);
    const target=r.getRenderTarget(),texture=m.uniforms?.[spec[2]]?.value,pass={profile,receiver:receiver.name,mode:activeMode,skippedCalls:0,skippedTriangles:0,trimmedTriangles:0,scissoredPixels:0};summary.receiverPasses.push(pass);
    const run=()=>{const old=reflection;reflection=profile;nested=true;try{return callRender.call(this,s,c,...rest);}finally{nested=false;reflection=old;}};
    if(!targetSafe(target,texture,spec)||!textureExclusive(world,receiver,texture)){fail('target/filter/other consumer');return run();}
    const tm=m.uniforms?.textureMatrix?.value;let fp=boundPlanarReceiverHullV89(receiver,camera,tm,spec[3],receiverHulls);if(!fp?.valid)fp=boundedReceiverV89(receiver,camera,tm,{space:spec[3],maxTriangles:maxReceiverTriangles});
    if(!fp.valid){fail(fp.reason);return run();}Object.assign(pass,{clippedTriangles:fp.clippedTriangles,receiverTriangles:fp.sourceTriangles??fp.triangles,enclosure:!!fp.enclosure,hullTriangles:fp.hullTriangles??null,uv:fp.uv,minDistance:fp.minDistance,maxClipError:fp.maxClipError,maxSampleError:fp.maxSampleError});
    if(fp.empty){if(activeMode==='profile')return run();pass.skippedPass=true;summary.skippedPasses++;return;}
    if(profile==='waterV44'&&(!Number.isFinite(m.uniforms.riverV4Phase?.value)||m.uniforms.riverV4Phase.value<0||m.uniforms.riverV4Phase.value>1)){fail('water phase outside audited range');return run();}
    if(profile==='wetV56'&&(!Number.isFinite(m.uniforms.n35Wet?.value)||m.uniforms.n35Wet.value<0||m.uniforms.n35Wet.value>1)){fail('wetness outside audited range');return run();}
    const margin=v89SampleMargin(profile,fp.minDistance,Number(m.uniforms?.distortionScale?.value??0)),uv=expandSampleBounds(fp.uv,margin,target.width,target.height),crop=uv?croppedCullCamera(c,uv):null;
    pass.expandedUV=uv;pass.margin=margin;pass.sampledArea=uv?(uv[2]-uv[0])*(uv[3]-uv[1]):null;
    if(!crop){fail('unbounded shader margin/crop');return run();}
    if(activeMode==='profile'||activeMode==='empty'||pass.sampledArea>=.9999)return run();
    const draw=r.renderBufferDirect;
    r.renderBufferDirect=function(cam,sc,g,material,o,group){
     if(cam!==c||sc!==s||!staticMesh(o,g,material,group))return draw.apply(this,arguments);
     const pos=g.attributes.position,index=g.index,n=index?.count??pos.count;if(!Number.isInteger(n)||n%3!==0)return draw.apply(this,arguments);
     let b=boundCache.get(g);if(!b||b.pos!==pos||b.version!==pos.version){const box=new T.Box3().setFromBufferAttribute(pos);if(!finiteBox(box))return draw.apply(this,arguments);box.expandByScalar(Math.max(.05,Math.max(...box.min.toArray().map(Math.abs),...box.max.toArray().map(Math.abs))*1e-5));b={pos,version:pos.version,box};boundCache.set(g,b);}
     matrix.multiplyMatrices(crop.projectionMatrix,crop.matrixWorldInverse).multiply(o.matrixWorld);if(!finiteMat(matrix))return draw.apply(this,arguments);
     f.setFromProjectionMatrix(matrix,T.WebGLCoordinateSystem);if(f.planes.some(p=>!Number.isFinite(p.constant+p.normal.lengthSq())||p.normal.lengthSq()<.5))return draw.apply(this,arguments);
     if(f.planes.slice(0,4).some(p=>p.distanceToPoint(new T.Vector3(p.normal.x>=0?b.box.max.x:b.box.min.x,p.normal.y>=0?b.box.max.y:b.box.min.y,p.normal.z>=0?b.box.max.z:b.box.min.z))<-.001)){pass.skippedCalls++;pass.skippedTriangles+=n/3;summary.skippedCalls++;summary.skippedTriangles+=n/3;return;}
     const rr=ranges.get(o);if(!rr)return draw.apply(this,arguments);
     const range=staticVisibleRange(rr,crop,f,matrix);if(range.fallback||range.count===n)return draw.apply(this,arguments);
     if(!range.count){pass.skippedCalls++;pass.skippedTriangles+=n/3;summary.skippedCalls++;summary.skippedTriangles+=n/3;return;}
     pass.trimmedTriangles+=(n-range.count)/3;summary.trimmedTriangles+=(n-range.count)/3;const oldStart=g.drawRange.start,oldCount=g.drawRange.count;g.setDrawRange(range.start,range.count);
     try{return draw.apply(this,arguments);}finally{g.setDrawRange(oldStart,oldCount);}
    };
    let scissor=null,oldScissor=null;
    try{
     if(activeMode==='crop-scissor'&&target.scissor?.isVector4&&typeof r.setRenderTarget==='function'){
      scissor=reflectionScissor(uv,target.width,target.height);if(scissor){oldScissor=target.scissor.clone();target.scissor.copy(scissor);target.scissorTest=true;r.setRenderTarget(target);pass.scissor= scissor.toArray();pass.scissoredPixels=target.width*target.height-scissor.z*scissor.w;summary.scissoredPixels+=pass.scissoredPixels;}
     }
     return run();
    }finally{if(oldScissor){target.scissor.copy(oldScissor);target.scissorTest=false;if(r.getRenderTarget()===target)r.setRenderTarget(target);}r.renderBufferDirect=draw;}
   };
   try{return record.original.call(this,r,world,camera,...args);}finally{r.render=callRender;}
  };record.wrapper=receiver.onBeforeRender;
 }
 return {setMode(next){if(!modes.has(next)||disposed||stack.length)throw Error('Invalid reflection review mode');activeMode=next;reset();return this.audit();},reset,audit(){return {mode:activeMode,profiles:records.map(x=>x.profile),sourceRangeMeshes:ranges.size,rendererAutoReset:renderer.info?.autoReset??null,...summary,scope:'Native renderer.info direct-draw deltas per pass; conservative primary-frustum/sampled-target geometry, optional target scissor; no GPU timing or production selection.'};},dispose(){if(stack.length||renderer.render!==profileRender||renderer.renderBufferDirect!==profileDraw||records.some(x=>x.receiver.onBeforeRender!==x.wrapper))throw Error('Review wrapper ownership changed');for(const x of records)x.receiver.onBeforeRender=x.original;renderer.render=originalRender;renderer.renderBufferDirect=originalDraw;disposed=true;}};
}
