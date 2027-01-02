// Optional native r188 static submission trim. No geometry/index rebuild,
// occluder substitution, camera alteration, or persistent source draw change.
// Primary depth certificate uses ONLY opaque default-shader triangles already
// submitted to the current depth attachment; mirrors get clip-only trimming.
import * as T from 'three';
import shaderPin from './source-depth-range-shaders-v1.json' with {type:'json'};
const EPS=2**-23, DEPTH_MARGIN=.00015, MAX_COORD=1e10;
const normalHooks=o=>o.onBeforeRender===T.Object3D.prototype.onBeforeRender&&o.onAfterRender===T.Object3D.prototype.onAfterRender;
const materialHooks=m=>m.onBeforeCompile===T.Material.prototype.onBeforeCompile&&m.customProgramCacheKey===T.Material.prototype.customProgramCacheKey&&m.onBeforeRender===T.Material.prototype.onBeforeRender;
const defaultDepth=m=>m.depthTest===true&&[T.LessDepth,T.LessEqualDepth].includes(m.depthFunc);
function eligibleMaterial(m,occluder=false){
 if(!m||Array.isArray(m)||!(m.isMeshStandardMaterial||m.isMeshPhysicalMaterial)||!materialHooks(m)||!defaultDepth(m)||!m.visible||m.precision&&m.precision!=='highp'||m.transparent||m.opacity!==1||m.transmission>0||m.wireframe||m.displacementMap||m.clippingPlanes?.length||m.stencilWrite||m.polygonOffset||m.blending!==T.NormalBlending||![T.FrontSide,T.BackSide,T.DoubleSide].includes(m.side)||!m.colorWrite)return false;
 return !occluder||(m.depthWrite&&!m.alphaTest&&!m.alphaHash&&!m.alphaToCoverage);
}
function baseEligible(o,occluder=false){
 const g=o.geometry,p=g?.attributes?.position;
 return o.isMesh&&!o.isInstancedMesh&&!o.isSkinnedMesh&&!o.isBatchedMesh&&!o.isLine&&!o.children.length&&normalHooks(o)&&
   !!p&&p.isBufferAttribute&&!p.isInterleavedBufferAttribute&&!p.normalized&&p.gpuType===T.FloatType&&p.itemSize===3&&p.array instanceof Float32Array&&
   !g.groups.length&&!Object.keys(g.morphAttributes??{}).length&&(!g.index||g.index.isBufferAttribute&&!g.index.normalized&&g.index.itemSize===1)&&
   g.drawRange.start===0&&g.drawRange.count===Infinity&&eligibleMaterial(o.material,occluder);
}
export function shaderGraphText(){
 const known=[];const visit=(name,src)=>{if(known.some(x=>x[0]===name))return;if(typeof src!=='string')throw Error('Missing native shader '+name);known.push([name,src]);for(const [,inc] of src.matchAll(/#include <([^>]+)>/g))visit(inc,T.ShaderChunk[inc]);};
 visit('standard.vertex',T.ShaderLib.standard.vertexShader);visit('standard.fragment',T.ShaderLib.standard.fragmentShader);return JSON.stringify(known.sort((a,b)=>a[0]<b[0]?-1:a[0]>b[0]?1:0));
}
export async function nativeShaderIdentity(){
 const hash=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(shaderGraphText()));return Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join('')===shaderPin.sha256&&T.REVISION==='188';
}
function record(mesh){
 const g=mesh.geometry,p=g.attributes.position,index=g.index,n=index?.count??p.count;
 if(n%3||n<3||n>16777216)throw Error('Invalid original triangle stream');
 return {mesh,g,p,index,n,pv:p.version,iv:index?.version,material:mesh.material};
}
function live(r,{occluder=false,allowRange=false}={}){
 const {mesh:o,g,p,index}=r;
 if(o.geometry!==g||g.attributes.position!==p||g.index!==index||p.version!==r.pv||index?.version!==r.iv||o.material!==r.material||!normalHooks(o)||!eligibleMaterial(o.material,occluder)||!o.matrixWorld.elements.every(Number.isFinite)||o.matrixWorld.determinant()<=0||
 g.groups.length||Object.keys(g.morphAttributes??{}).length)return false;
 const d=g.drawRange;
 return allowRange?Number.isInteger(d.start)&&d.start>=0&&d.start%3===0&&(d.count===Infinity||Number.isInteger(d.count)&&d.count>=0&&d.count%3===0):d.start===0&&d.count===Infinity;
}
const p0=new T.Vector3(),p1=new T.Vector3(),p2=new T.Vector3(),edgeA=new T.Vector3(),edgeB=new T.Vector3();
function vertex(r,k,v){const i=r.index?r.index.getX(k):k;if(!Number.isInteger(i)||i<0||i>=r.p.count)throw Error('Bad source index');v.fromBufferAttribute(r.p,i);if(!v.toArray().every(x=>Number.isFinite(x)&&Math.abs(x)<MAX_COORD))throw Error('Invalid source position');return v;}
export function buildDepthOccluder(mesh,{minAreaM2=2}={}){
 if(!baseEligible(mesh,true))return null;
 const r=record(mesh),tris=[];
 for(let k=0;k<r.n;k+=3){vertex(r,k,p0);vertex(r,k+1,p1);vertex(r,k+2,p2);const area=edgeA.subVectors(p1,p0).cross(edgeB.subVectors(p2,p0)).length()*.5;if(area<minAreaM2)continue;tris.push([k,...p0.toArray(),...p1.toArray(),...p2.toArray()]);}
 if(!tris.length)return null;
 return {...r,triangles:new Float32Array(tris.flat()),triangleCount:tris.length};
}
export function buildDepthTarget(mesh,{blockTriangles=128,minTriangles=384}={}){
 if(!baseEligible(mesh)||!Number.isInteger(blockTriangles)||blockTriangles<1||!Number.isInteger(minTriangles)||minTriangles<1)return null;
 const r=record(mesh);if(r.n/3<minTriangles)return null;
 const blocks=[],whole=new T.Box3();
 for(let s=0;s<r.n;s+=3*blockTriangles){const end=Math.min(r.n,s+3*blockTriangles),b=new T.Box3();for(let i=s;i<end;i++)b.expandByPoint(vertex(r,i,p0));
 // Box is a source-position enclosure, not inferred geometry/LOD. A fixed
 // extra local margin helps even extreme source coordinate cancellations.
 b.expandByScalar(.03);whole.union(b);blocks.push({start:s,end,box:b});}
 return {...r,blocks,whole};
}
function roundedMatrix(m){return m.elements.map(Math.fround);}
export function cameraTransform(camera,mesh){
 if(!camera?.isCamera||camera.isArrayCamera||camera.coordinateSystem!==T.WebGLCoordinateSystem||camera.reversedDepth===true)return null;
 const mv=new T.Matrix4().multiplyMatrices(camera.matrixWorldInverse,mesh.matrixWorld);
 const modelView=roundedMatrix(mv),projection=roundedMatrix(camera.projectionMatrix);
 if(![...modelView,...projection].every(x=>Number.isFinite(x)&&Math.abs(x)<MAX_COORD))return null;
 const clip=[],error=[];const gamma=16*EPS;
 for(let j=0;j<4;j++)for(let i=0;i<4;i++){let s=0,a=0;for(let k=0;k<4;k++){const mul=projection[4*k+i]*modelView[4*j+k];s+=mul;a+=Math.abs(mul);}
 // Separate native GPU modelView and projection float32 stages, each <=
 // gamma multiplicative accumulation error. Combined ideal center is exact
 // enough in double; positive coefficient enclosure propagates both errors.
 clip.push(s);error.push((2*gamma+gamma*gamma)*a);}
 return {modelView,projection,clip,error};
}
function xyzDot(a,i,x,y,z,w=1){return a[i]*x+a[i+4]*y+a[i+8]*z+a[i+12]*w;}
export function clipVertex(transform,xyz){
 const [x,y,z]=xyz,m=transform.clip,e=transform.error;
 const v=[0,1,2,3].map(i=>xyzDot(m,i,x,y,z)),errs=[0,1,2,3].map(i=>xyzDot(e,i,Math.abs(x),Math.abs(y),Math.abs(z))+1e-10);
 return v.every((x,i)=>Number.isFinite(x+errs[i])&&Math.abs(x)+errs[i]<MAX_COORD)?{v,e:errs}:null;
}
function divideInterval(v,e,w,we){if(w-we<=.01)return null;const p=[(v-e)/(w-we),(v-e)/(w+we),(v+e)/(w-we),(v+e)/(w+we)];return [Math.min(...p)-2e-7,Math.max(...p)+2e-7];}
function ndc(c,errors=c.e){const w=c.v[3],we=errors[3];if(w-we<=.01)return null;return [0,1,2].map(i=>divideInterval(c.v[i],errors[i],w,we));}
function intervalSub(a,b){return [a[0]-b[1],a[1]-b[0]];}
function intervalMul(a,b){const v=[a[0]*b[0],a[0]*b[1],a[1]*b[0],a[1]*b[1]];return [Math.min(...v),Math.max(...v)];}
function edge(a,b,p){return intervalSub(intervalMul(intervalSub(b[0],a[0]),intervalSub(p[1],a[1])),intervalMul(intervalSub(b[1],a[1]),intervalSub(p[0],a[0])));}
function robustFront(a,side){const orient=edge(a[0],a[1],a[2]);if(orient[0]>1e-10&&side!==T.BackSide)return a;if(orient[1]<-1e-10&&side!==T.FrontSide)return [a[0],a[2],a[1]];return null;}
export function createDepthGrid({width=128,height=82,pixelWidth=480,pixelHeight=308,subpixelBits=4}={}){
 if(![width,height,pixelWidth,pixelHeight,subpixelBits].every(Number.isInteger)||width<1||height<1||width*height>20000||pixelWidth<64||pixelHeight<64||subpixelBits<4)return null;
 const guardX=2*(.5+2**-Math.min(16,subpixelBits))/pixelWidth+.00015,guardY=2*(.5+2**-Math.min(16,subpixelBits))/pixelHeight+.00015;
 return {width,height,guardX,guardY,z:new Float64Array(width*height).fill(Infinity),covered:0,triangles:0};
}
function tileBounds(grid,a){
 const minX=Math.min(...a.map(t=>t[0][0])),maxX=Math.max(...a.map(t=>t[0][1])),minY=Math.min(...a.map(t=>t[1][0])),maxY=Math.max(...a.map(t=>t[1][1]));
 const {width:w,height:h}=grid;return {x0:Math.max(0,Math.floor((minX+1)*w/2)),x1:Math.min(w-1,Math.floor((maxX+1)*w/2)),y0:Math.max(0,Math.floor((minY+1)*h/2)),y1:Math.min(h-1,Math.floor((maxY+1)*h/2))};
}
export function rasterOccluderTriangle(grid,t,side){
 if(!t||t.some(c=>!c))return false;
 let a=t.map(c=>ndc(c));
 // No reliance on generated near/far clipping vertices; reject straddling.
 if(a.some(x=>!x||x[2][0]<=-1+DEPTH_MARGIN||x[2][1]>=1-DEPTH_MARGIN))return false;
 a=robustFront(a,side);if(!a)return false;
 const {x0,x1,y0,y1}=tileBounds(grid,a),{width:w,height:h,guardX:gx,guardY:gy,z}=grid;
 if(x0>x1||y0>y1)return false;
 const far=Math.max(...a.map(t=>t[2][1]))+DEPTH_MARGIN;
 // Only fully covered expanded tiles count; interval edge determinants
 // account for independent projected-vertex rounding. No partial tile claim.
 for(let iy=y0;iy<=y1;iy++)for(let ix=x0;ix<=x1;ix++){
  const p=[[2*ix/w-1-gx,2*(ix+1)/w-1+gx],[2*iy/h-1-gy,2*(iy+1)/h-1+gy]];
  if(a.some((u,j)=>edge(u,a[(j+1)%3],p)[0]<=1e-9))continue;
  const k=iy*w+ix;if(z[k]===Infinity)grid.covered++;z[k]=Math.min(z[k],far);
 }
 grid.triangles++;return true;
}
export function certifySubmittedOccluder(grid,rec,camera,drawRange=rec.g.drawRange){
 if(!grid||!live(rec,{occluder:true,allowRange:true}))return false;
 const transform=cameraTransform(camera,rec.mesh);if(!transform)return false;
 const a=rec.triangles,s=drawRange.start,end=Math.min(rec.n,s+drawRange.count),side=rec.material.side;
 for(let i=0;i<a.length;i+=10){const start=a[i];if(start<s||start+3>end)continue;
  const t=[1,4,7].map(k=>clipVertex(transform,[a[i+k],a[i+k+1],a[i+k+2]]));
  rasterOccluderTriangle(grid,t,side);
 }
 return true;
}
export function classifyDepthBox(box,transform,grid=null){
 const c=box.getCenter(new T.Vector3()),half=box.getSize(new T.Vector3()).multiplyScalar(.5),m=transform.clip,e=transform.error;
 const E=[0,1,2,3].map(i=>xyzDot(e,i,Math.abs(c.x)+half.x,Math.abs(c.y)+half.y,Math.abs(c.z)+half.z)+1e-10);
 if(!E.every(Number.isFinite))return 'keep';
 for(let i=0;i<3;i++)for(const sign of [-1,1]){
  const X=sign*m[i]-m[3],Y=sign*m[i+4]-m[7],Z=sign*m[i+8]-m[11],W=sign*m[i+12]-m[15];
  const low=X*c.x+Y*c.y+Z*c.z+W-Math.abs(X)*half.x-Math.abs(Y)*half.y-Math.abs(Z)*half.z;
  if(low>E[i]+E[3]+1e-7)return 'clip';
 }
 if(!grid)return 'keep';
 const corners=[];for(const x of [box.min.x,box.max.x])for(const y of [box.min.y,box.max.y])for(const z of [box.min.z,box.max.z])corners.push(clipVertex(transform,[x,y,z]));if(corners.some(c=>!c))return 'keep';
 const a=corners.map(c=>ndc(c,E));if(a.some(c=>!c))return 'keep';
 const {x0,x1,y0,y1}=tileBounds(grid,a);if(x0>x1||y0>y1)return 'keep';
 const near=Math.min(...a.map(t=>t[2][0]))-DEPTH_MARGIN;
 for(let iy=y0;iy<=y1;iy++)for(let ix=x0;ix<=x1;ix++)if(grid.z[iy*grid.width+ix]>=near)return 'keep';
 return 'hidden';
}
export function visibleDepthRange(rec,camera,grid=null,{allowRange=false}={}){
 const d=rec.g.drawRange,baseStart=d.start,baseEnd=Math.min(rec.n,d.start+d.count);
 if(!live(rec,{allowRange})||baseStart>baseEnd)return {start:0,count:rec.n,baseline:rec.n,clip:0,occluded:0,fallback:true};
 const baseline=baseEnd-baseStart,transform=cameraTransform(camera,rec.mesh);if(!transform)return {start:baseStart,count:baseline,baseline,clip:0,occluded:0,fallback:true};
 const whole=classifyDepthBox(rec.whole,transform,grid);
 if(whole!=='keep')return {start:baseStart,count:0,baseline,clip:whole==='clip'?baseline:0,occluded:whole==='hidden'?baseline:0,kept:0,fallback:false};
 let s=baseEnd,end=0,clip=0,occluded=0,kept=0;
 for(const b of rec.blocks){const start=Math.max(baseStart,b.start),stop=Math.min(baseEnd,b.end);if(start>=stop)continue;const category=classifyDepthBox(b.box,transform,grid),count=stop-start;if(category==='keep'){s=Math.min(s,start);end=Math.max(end,stop);kept+=count;}else if(category==='clip')clip+=count;else occluded+=count;}
 return {start:end?s:baseStart,count:end?end-s:0,baseline,clip,occluded,kept,fallback:false};
}
function rendererContract(renderer,scene,camera,knownTarget){
 const cap=renderer.capabilities??{},gl=renderer.getContext?.();
 if(T.REVISION!=='188'||!renderer.isWebGLRenderer||cap.precision!=='highp'||renderer.xr?.enabled||cap.logarithmicDepthBuffer||cap.reversedDepthBuffer||renderer.localClippingEnabled||renderer.clippingPlanes?.length||scene.overrideMaterial||camera?.isArrayCamera||camera?.coordinateSystem!==T.WebGLCoordinateSystem||camera.reversedDepth||!gl||gl.isContextLost?.()||renderer.getRenderTarget()!==knownTarget||renderer.getScissorTest?.()||knownTarget?.scissorTest||knownTarget&&knownTarget.depthBuffer!==true)return null;
 const precision=gl.getShaderPrecisionFormat(gl.VERTEX_SHADER,gl.HIGH_FLOAT)?.precision;
 const subpixelBits=gl.getParameter(gl.SUBPIXEL_BITS),depthBits=gl.getParameter(gl.DEPTH_BITS);
 const viewport=renderer.getCurrentViewport(new T.Vector4());
 if(!Number.isFinite(precision)||precision<23||!Number.isInteger(subpixelBits)||subpixelBits<4||!Number.isFinite(depthBits)||depthBits<16||!gl.getParameter(gl.DEPTH_RANGE)?.every((x,i)=>x===i)||!viewport.toArray().every(Number.isFinite))return null;
 return {pixelWidth:Math.round(viewport.z),pixelHeight:Math.round(viewport.w),subpixelBits,viewport:viewport.toArray(),face:renderer.getActiveCubeFace?.()??0,mip:renderer.getActiveMipmapLevel?.()??0};
}
function actualOccluderState(renderer,material){
 const gl=renderer.getContext();
 if(typeof gl.isEnabled!=='function'||gl.isContextLost?.()||!gl.isEnabled(gl.DEPTH_TEST)||gl.getParameter(gl.DEPTH_WRITEMASK)!==true||!([gl.LESS,gl.LEQUAL].includes(gl.getParameter(gl.DEPTH_FUNC)))||!gl.getParameter(gl.DEPTH_RANGE)?.every((x,i)=>x===i))return false;
 for(const cap of [gl.STENCIL_TEST,gl.SCISSOR_TEST,gl.SAMPLE_COVERAGE,gl.SAMPLE_ALPHA_TO_COVERAGE,gl.RASTERIZER_DISCARD,gl.POLYGON_OFFSET_FILL])if(cap!==undefined&&gl.isEnabled(cap))return false;
 if(gl.isEnabled(gl.CULL_FACE)!==(material.side!==T.DoubleSide))return false;
 return gl.getParameter(gl.FRONT_FACE)===(material.side===T.BackSide?gl.CW:gl.CCW);
}
export async function installSourceDepthRange(renderer,scene,mainCamera,{occluderRoots=[],targetRoots=[],enabled=false,reviewedNativeDefaultDepthPass=false,blockTriangles=2048,minTriangles=384,minAreaM2=256,width=80,height=52}={}){
 if(!reviewedNativeDefaultDepthPass||!renderer?.isWebGLRenderer||!await nativeShaderIdentity())throw Error('Native shader/depth-pass contract required');
 const occluders=new Map(),targets=new Map();for(const root of occluderRoots.filter(Boolean))root.traverse(o=>{if(occluders.has(o))return;const rec=buildDepthOccluder(o,{minAreaM2});if(rec)occluders.set(o,rec);});
 for(const root of targetRoots.filter(Boolean))root.traverse(o=>{if(targets.has(o))return;const rec=buildDepthTarget(o,{blockTriangles,minTriangles});if(rec)targets.set(o,rec);});
 const nativeRender=renderer.render,nativeDraw=renderer.renderBufferDirect,nativeClear=renderer.clear;
 let active=!!enabled,disposed=false,stack=[],totals={},reason={};
 function reset(){totals={};reason={};}
 function invalidate(frame,key){if(frame?.grid){frame.grid=null;frame.invalidated=true;}reason[key]=(reason[key]??0)+1;}
 function render(s,c){
  if(!active)return nativeRender.apply(this,arguments);
  const target=renderer.getRenderTarget(),frame={s,c,target,depthTexture:target?.depthTexture??null,main:s===scene&&c===mainCamera,grid:null,contract:null,checked:false,invalidated:false};
  stack.push(frame);try{return nativeRender.apply(this,arguments);}finally{stack.pop();}
 }
 function clear(color=true,depth=true,stencil=true){const f=stack.at(-1);if(depth&&f?.main&&renderer.getRenderTarget()===f.target&&f.grid){f.grid.z.fill(Infinity);f.grid.covered=0;}return nativeClear.apply(this,arguments);}
 function draw(c,s,g,m,o,group){
  const f=stack.at(-1);
  if(!active||!f||f.s!==scene||s!==scene||f.c!==c||renderer.getRenderTarget()!==f.target)return nativeDraw.apply(this,arguments);
  if(!f.checked){f.checked=true;f.contract=rendererContract(renderer,s,c,f.target);if(f.contract&&f.main)f.grid=createDepthGrid({width,height,...f.contract});}
  if(!f.contract||(f.target?.depthTexture??null)!==f.depthTexture||renderer.getScissorTest?.()||renderer.localClippingEnabled||renderer.clippingPlanes?.length||s.overrideMaterial||f.target?.scissorTest||renderer.getCurrentViewport(new T.Vector4()).toArray().some((x,i)=>x!==f.contract.viewport[i])||(renderer.getActiveCubeFace?.()??0)!==f.contract.face||(renderer.getActiveMipmapLevel?.()??0)!==f.contract.mip){invalidate(f,'unqualified-pass');return nativeDraw.apply(this,arguments);}
  if(m?.depthWrite&&!defaultDepth(m))invalidate(f,'nonmonotone-depth-write');
  const rec=targets.get(o),occ=occluders.get(o);
  if(rec&&rec.g===g&&rec.material===m&&group==null&&live(rec,{allowRange:true})){
   let r=visibleDepthRange(rec,c,f.main?f.grid:null,{allowRange:true});if(r.occluded&&f.grid&&!renderer.getContext().getParameter(renderer.getContext().DEPTH_RANGE)?.every((x,i)=>x===i)){invalidate(f,'nonstandard-depth-range');r=visibleDepthRange(rec,c,null,{allowRange:true});}
   const key=f.main?'direct':'nested clip only',a=totals[key]??={calls:0,sourceTriangles:0,selectedTriangles:0,empty:0,proofClipTriangles:0,proofOccludedTriangles:0,fallbacks:0};
   a.calls++;a.sourceTriangles+=r.baseline/3;a.selectedTriangles+=r.count/3;a.proofClipTriangles+=r.clip/3;a.proofOccludedTriangles+=r.occluded/3;if(r.fallback)a.fallbacks++;
   if(!r.count){a.empty++;return;}
   if(r.count!==r.baseline){const d=g.drawRange,start=d.start,count=d.count;g.setDrawRange(r.start,r.count);try{const result=nativeDraw.apply(this,arguments);if(f.main&&f.grid&&occ&&occ.g===g&&occ.material===m&&actualOccluderState(renderer,m))certifySubmittedOccluder(f.grid,occ,c);return result;}finally{g.setDrawRange(start,count);}}
  }
  // Raster only after actual native draw returns, from its actual active
  // source drawRange. Install inside any other range wrapper.
  const result=nativeDraw.apply(this,arguments);
  if(f.main&&f.grid&&occ&&occ.g===g&&occ.material===m&&group==null&&live(occ,{occluder:true,allowRange:true})&&actualOccluderState(renderer,m))certifySubmittedOccluder(f.grid,occ,c);
  return result;
 }
 renderer.render=render;renderer.renderBufferDirect=draw;renderer.clear=clear;
 return {setEnabled(v){active=!!v&&!disposed;reset();return active;},reset,
 audit(){return {enabled:active,sourceOccluders:occluders.size,sourceOccluderTriangles:[...occluders.values()].reduce((s,r)=>s+r.triangleCount,0),sourceOccluderLabels:[...occluders.values()].map(r=>({name:r.mesh.name,material:r.material.userData?.heritageMaterial||r.material.name||r.material.type,sourceTriangles:r.n/3,eligibleTriangles:r.triangleCount})),targetMeshes:targets.size,targetTriangles:[...targets.values()].reduce((s,r)=>s+r.n/3,0),totals,reasons:reason,additionalGeometryBufferBytes:0,scope:'Native per-draw contiguous source range; primary certified already-written depth; nested actual camera clip only; no reflection omission.'};},
 dispose(){if(renderer.render!==render||renderer.renderBufferDirect!==draw||renderer.clear!==clear)throw Error('Uninstall renderer wrappers in reverse order');renderer.render=nativeRender;renderer.renderBufferDirect=nativeDraw;renderer.clear=nativeClear;active=false;disposed=true;occluders.clear();targets.clear();stack=[];}};
}
