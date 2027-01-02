/** Optional actual-scene HDR lower-storefront reflection candidate.
 * Exact original HR2 glass source geometry/material retained when OFF.
 * One explicit native cube+PMREM capture per selected mood, no live extra pass.
 * Only actual scene light and geometry. No projected image or generic probe.
 */
import * as T from 'three';
import evidence from './reference/nanjing-hotel-approach-hn1.json' with {type:'json'};
import {hotelFacadePlan} from './nanjing-hotel-approach-v42.js';
const up=new T.Vector3(0,1,0),V=a=>new T.Vector3(...a);
const modes=['day','dusk','night'];
function frame(worldEN,grade){
 const e=evidence.peace,A=worldEN(...e.fromEN),B=worldEN(...e.toEN),U=B.clone().sub(A).normalize(),N=U.clone().cross(up),L=A.distanceTo(B);
 const [first,last]=e.planFrontPx,center=(e.planEntranceCenterPx[1]-first)/(last-first)*L;
 return {A,U,N,L,grade,center};
}
function coords(p,f){const d=p.clone().sub(f.A);return [d.dot(f.U),p.y-f.grade,d.dot(f.N)];}
function regionSpec(f,region){if(region==='all')return {role:'exact factory central portal',anchorX:f.center,minX:-.05};if(region!=='eastRetail')throw Error('Unknown Peace lower probe region');const plan=hotelFacadePlan('peace',f.L),bay=plan.bays.find(x=>x.x>110&&x.x<115);if(!bay||Math.abs(bay.x-112.51392821555)>.005)throw Error('Exact east retail source bay pin mismatch');const west=plan.bays.filter(x=>x.x<98).at(-1),east=plan.bays.find(x=>x.x>98);if(!west||!east||west.x+west.w/2>=98||east.x-east.w/2<=98)throw Error('East probe x98m boundary not inside source masonry pier');return {role:'exact source east retail bay center',anchorX:bay.x,minX:98};}
export function peaceLowerProbeAnchor(worldEN,grade,region='eastRetail'){const f=frame(worldEN,grade),r=regionSpec(f,region);return f.A.clone().addScaledVector(f.U,r.anchorX).addScaledVector(up,grade+2.15).addScaledVector(f.N,.39);}
function validateSourceAnchor(anchor,f,r){
 if(!anchor?.isVector3||!anchor.toArray().every(Number.isFinite))throw Error('Missing exact native Peace portal probe anchor');
 const local=coords(anchor,f);if(Math.abs(local[0]-r.anchorX)>.005||Math.abs(local[1]-2.15)>.005||Math.abs(local[2]-.39)>.005)throw Error('Peace probe anchor does not match exact source plan '+JSON.stringify(local));
 return local;
}
function geometryView(src,indices,groups=[]){
 const g=new T.BufferGeometry();g.name=src.name+' | optional source index view';
 for(const [k,a] of Object.entries(src.attributes))g.setAttribute(k,a);
 const index=src.attributes.position.count<=65535?Uint16Array.from(indices):Uint32Array.from(indices);
 g.setIndex(new T.BufferAttribute(index,1));for(const q of groups)g.addGroup(q.start,q.count,q.materialIndex);
 // Same complete source bound, retaining original transparent object sort.
 if(src.boundingBox)g.boundingBox=src.boundingBox.clone();else g.computeBoundingBox();if(src.boundingSphere)g.boundingSphere=src.boundingSphere.clone();else g.computeBoundingSphere();return g;
}
function disposeView(g){for(const k of Object.keys(g.attributes))g.deleteAttribute(k);g.dispose();}
export function preparePeaceLowerPartition(group,{worldEN,anchor,grade,region='all'}={}){
 if(!group?.isObject3D||typeof worldEN!=='function'||!Number.isFinite(grade))throw Error('Native Peace group/world frame/grade required');
 group.updateMatrixWorld(true);const f=frame(worldEN,grade),regionInfo=regionSpec(f,region),anchorLocal=validateSourceAnchor(anchor,f,regionInfo),found=[];
 group.traverse(o=>{if(o.isMesh&&!Array.isArray(o.material)&&o.material?.userData?.hr2Glass)found.push(o);});
 if(found.length!==1)throw Error('Expected exactly one merged native HR2 glass source mesh; found '+found.length);
 const mesh=found[0],sourceGeometry=mesh.geometry,sourceMaterial=mesh.material,p=sourceGeometry.attributes.position;
 if(sourceGeometry.index||sourceGeometry.groups.length||sourceGeometry.drawRange.start!==0||sourceGeometry.drawRange.count!==Infinity||Object.keys(sourceGeometry.morphAttributes).length||!p||p.count%3||sourceMaterial.userData.heritageMaterial!=='peaceGlassHR2'||!sourceMaterial.transparent||sourceMaterial.depthWrite!==false||sourceMaterial.customProgramCacheKey()!=='hr2b-explicit-reflect-transmit')throw Error('Unexpected native HR2 geometry/material contract');
 const lower=[],upper=[],runs=[],v=new T.Vector3();let lowMin=Infinity,lowMax=-Infinity,upperMin=Infinity,prev=-1,originalUpper=0,untargetedLower=0;
 for(let i=0;i<p.count;i+=3){const q=[];for(let j=0;j<3;j++){v.fromBufferAttribute(p,i+j).applyMatrix4(mesh.matrixWorld);q.push(coords(v,f));}
 const min=Math.min(...q.map(x=>x[1])),max=Math.max(...q.map(x=>x[1]));let part;
 if(max<=6.78&&min>=-.04){
  if(q.some(x=>x[0]<-.05||x[0]>f.L+.05||x[2]<-1.6||x[2]>.25))throw Error('Lower HR2 glass outside exact straight facade scope');
  const minX=Math.min(...q.map(x=>x[0])),maxX=Math.max(...q.map(x=>x[0]));
  if(region==='eastRetail'&&minX<regionInfo.minX&&maxX>=regionInfo.minX)throw Error('Source lower triangle straddles regional masonry boundary');
  if(minX>=regionInfo.minX){part=1;lower.push(i,i+1,i+2);lowMin=Math.min(lowMin,min);lowMax=Math.max(lowMax,max);}
  else{part=0;upper.push(i,i+1,i+2);untargetedLower++;}
 }else if(min>=7.0){part=0;upper.push(i,i+1,i+2);upperMin=Math.min(upperMin,min);originalUpper++;}
 else throw Error('Cross-tier/unclassified source triangle; native source retained');
 if(part!==prev){runs.push({start:i,count:3,materialIndex:part});prev=part;}else runs.at(-1).count+=3;
 }
 if(!lower.length||!upper.length||runs.length>4)throw Error('Unexpected lower/upper source partition size or draw topology');
 const indices=Array.from({length:p.count},(_,i)=>i),candidateGeometry=geometryView(sourceGeometry,indices,runs),upperOnly=geometryView(sourceGeometry,upper);
 const candidateLower=sourceMaterial.clone();
 // Three.Material.clone does not retain these own functions. Exact source
 // shader and cache-key reinstalled, only envMap replacement differs ON.
 candidateLower.onBeforeCompile=sourceMaterial.onBeforeCompile;candidateLower.customProgramCacheKey=sourceMaterial.customProgramCacheKey;
 candidateLower.name=(sourceMaterial.name||'Peace HR2 glass')+' | optional actual local HDR probe';
 const nativeMaterialArray=[sourceMaterial,candidateLower];let disposed=false;
 const baseline=()=>{mesh.geometry=sourceGeometry;mesh.material=sourceMaterial;};
 return {mesh,sourceGeometry,sourceMaterial,candidateGeometry,upperOnly,candidateLower,nativeMaterialArray,anchor:anchor.clone(),frame:f,lower,upper,runs,baseline,
   activate(texture){if(disposed||!texture?.isTexture)throw Error('Actual captured PMREM required');if(candidateLower.envMap!==texture){candidateLower.envMap=texture;candidateLower.needsUpdate=true;}mesh.geometry=candidateGeometry;mesh.material=nativeMaterialArray;},
   audit:()=>({sourceTriangles:p.count/3,lowerTriangles:lower.length/3,retainedTriangles:upper.length/3,upperTriangles:originalUpper,untargetedLowerTriangles:untargetedLower,region,anchorRole:regionInfo.role,targetLowerMinLocalXM:regionInfo.minX,lowerLocalYRangeM:[lowMin,lowMax],upperLocalYMinM:upperMin,sourceRuns:runs,anchorWorld:anchor.toArray(),anchorLocal,sourceGeometryUnchanged:true,sourceVertexAttributeCount:Object.keys(sourceGeometry.attributes).length,additionalIndexBytes:candidateGeometry.index.array.byteLength+upperOnly.index.array.byteLength,exactSourceOrder:true,upperUsesOriginalMaterial:true,sourceMeshIdentityPreserved:true}),
   dispose(){if(disposed)return;baseline();candidateLower.dispose();disposeView(candidateGeometry);disposeView(upperOnly);disposed=true;}
 };
}
// Synchronous restore of exactly the state used for a one-off native capture.
// Explicitly hides only supplied recursive reflectors/transient actors, plus
// target lower geometry (upper original material retained). No scene proxy.
export function withPeaceCaptureState(renderer,partition,hidden,action){
 if(!renderer?.isWebGLRenderer||typeof action!=='function')throw Error('Native WebGL renderer required');
 const {mesh}=partition,old={geometry:mesh.geometry,material:mesh.material,visible:mesh.visible,target:renderer.getRenderTarget(),face:renderer.getActiveCubeFace(),mip:renderer.getActiveMipmapLevel(),viewport:renderer.getViewport(new T.Vector4()),scissor:renderer.getScissor(new T.Vector4()),scissorTest:renderer.getScissorTest(),autoClear:renderer.autoClear,toneMapping:renderer.toneMapping,toneMappingExposure:renderer.toneMappingExposure,clearColor:renderer.getClearColor(new T.Color()),clearAlpha:renderer.getClearAlpha(),xr:renderer.xr.enabled,shadowAuto:renderer.shadowMap?.autoUpdate,shadowNeeds:renderer.shadowMap?.needsUpdate};
 const ancestors=new Set();for(let x=mesh;x;x=x.parent)ancestors.add(x);const visibility=new Map();for(const o of hidden.filter(Boolean)){if(!o.isObject3D||o.isScene||ancestors.has(o))throw Error('Invalid capture hidden object');if(!visibility.has(o))visibility.set(o,o.visible);}
 try{
  for(const o of visibility.keys())o.visible=false;
  mesh.geometry=partition.upperOnly;mesh.material=partition.sourceMaterial;
  renderer.xr.enabled=false;renderer.autoClear=true;renderer.toneMapping=T.NoToneMapping;renderer.toneMappingExposure=1;renderer.setScissorTest(false);
  if(renderer.shadowMap)renderer.shadowMap.autoUpdate=false;
  return action();
 }finally{
  mesh.geometry=old.geometry;mesh.material=old.material;mesh.visible=old.visible;for(const [o,v] of visibility)o.visible=v;
  renderer.setRenderTarget(old.target,old.face,old.mip);renderer.setViewport(old.viewport);renderer.setScissor(old.scissor);renderer.setScissorTest(old.scissorTest);
  renderer.autoClear=old.autoClear;renderer.toneMapping=old.toneMapping;renderer.toneMappingExposure=old.toneMappingExposure;renderer.setClearColor(old.clearColor,old.clearAlpha);renderer.xr.enabled=old.xr;
  if(renderer.shadowMap){renderer.shadowMap.autoUpdate=old.shadowAuto;renderer.shadowMap.needsUpdate=old.shadowNeeds;}
 }
}
function captureActualCube(renderer,scene,anchor,size,far){
 if(renderer.getRenderTarget()!==null)throw Error('Actual probe capture requires idle default framebuffer');
 if(renderer.getContext?.().isContextLost?.())throw Error('WebGL context lost');
 if(renderer.extensions?.has&&!renderer.extensions.has('EXT_color_buffer_float'))throw Error('HDR floating-point render target unsupported');
 const target=new T.WebGLCubeRenderTarget(size,{type:T.HalfFloatType,colorSpace:T.LinearSRGBColorSpace,generateMipmaps:true,minFilter:T.LinearMipmapLinearFilter,magFilter:T.LinearFilter,depthBuffer:true});
 const pmrem=new T.PMREMGenerator(renderer);let filtered=null;
 try{
  const c=new T.CubeCamera(.08,far,target);c.position.copy(anchor);c.update(renderer,scene);
  filtered=pmrem.fromCubemap(target.texture);if(!filtered?.texture?.isTexture)throw Error('PMREM generation failed');
  return filtered;
 }catch(e){filtered?.dispose();throw e;}finally{target.dispose();pmrem.dispose();}
}
export function createPeaceLowerProbe({renderer,scene,group,worldEN,anchor,grade,region='all',hidden=[],size=128,far=220,captureCube=captureActualCube}={}){
 if(!renderer?.isWebGLRenderer||!scene?.isScene||size!==128||far<80||far>400)throw Error('Invalid bounded native reflection configuration');
 const part=preparePeaceLowerPartition(group,{worldEN,anchor,grade,region});let requested=false,mode='dusk',cached=null,capturedMode=null,error=null,captures=0,busy=false,disposed=false;
 function apply(){if(requested&&!error&&cached&&capturedMode===mode){part.activate(cached.texture);return true;}part.baseline();return false;}
 function setMode(name){if(!modes.includes(name))throw Error('Unknown appearance mode');if(name===mode)return part.mesh.geometry===part.candidateGeometry;mode=name;return apply();}
 function setEnabled(on){requested=!!on;return apply();}
 function capture(name=mode){
  if(disposed||busy||!modes.includes(name)||name!==mode)throw Error('Capture requires selected scene mood and idle candidate');
  if(cached&&capturedMode===name&&!error){apply();return {success:true,cached:true,mode:name};}
  busy=true;let fresh=null;
  try{
   for(let x=part.mesh;x;x=x.parent)if(!x.visible)throw Error('Actual source Peace frontage not visible for capture');
   const cover=new Set(hidden.filter(Boolean));function covered(o){for(let x=o;x;x=x.parent)if(cover.has(x))return true;return false;}
   scene.traverseVisible(o=>{if((o.isWater||o.isReflector||o.isRefractor)&&!covered(o))throw Error('Unhidden active recursive reflector '+(o.name||o.type));});
   fresh=withPeaceCaptureState(renderer,part,hidden,()=>captureCube(renderer,scene,part.anchor,size,far));
   if(!fresh?.texture?.isTexture)throw Error('Native capture did not produce PMREM texture');
   const prior=cached;cached=fresh;fresh=null;capturedMode=name;error=null;captures++;apply();prior?.dispose();return {success:true,cached:false,mode:name};
  }catch(e){fresh?.dispose?.();error=String(e);requested=false;part.baseline();return {success:false,error};}finally{busy=false;}
 }
 return {capture,setMode,setEnabled,audit:()=>({...part.audit(),requested,active:part.mesh.geometry===part.candidateGeometry,mode,capturedMode,captures,error,cubeFaceSize:size,farM:far,oneMoodCache:true,liveExtraPass:false}),dispose(){if(disposed)return;requested=false;part.baseline();cached?.dispose();cached=null;part.dispose();disposed=true;}};
}
