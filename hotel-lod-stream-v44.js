/** Optional bounded V42 hotel asset controller. V44 review only; never edits default scene.
 * A screen error estimate is not a silhouette guarantee; source/view limits remain mandatory.
 */
import * as T from 'three';
import {replaceHotelGeometryFromGLB} from './hotel-lod-replace.js';
import {toWorld} from './bund-frame.js';
const SOURCE='24ead323cb5b20670295e78dcddbd804a00189bd';
const FILES={
 near:{file:'V42-hotel-near-geometry-meshopt.glb',bytes:12717092,sha:'d6fa66a7629a23284b16058af90e27f0bdc61a481b206529dcdb6190d41fa11f'},
 far:{file:'V42-hotel-far-geometry-meshopt.glb',bytes:10612120,sha:'134610eeb0205e3894fed0bf4af98e1b50c5170e45249d0435700455ae7f65cf'}
};
const hex=buf=>[...new Uint8Array(buf)].map(x=>x.toString(16).padStart(2,'0')).join('');
export async function fetchHotelLOD(loader,mode,assetRoot='hotel-lod-v42-assets/'){
 const p=FILES[mode];if(!p)throw Error('invalid hotel LOD file mode');const url=new URL(assetRoot+p.file,location.href);if(url.origin!==location.origin)throw Error('hotel LOD requires same origin');const response=await fetch(url);if(!response.ok)throw Error('hotel LOD HTTP '+response.status);const bytes=await response.arrayBuffer();if(bytes.byteLength!==p.bytes||hex(await crypto.subtle.digest('SHA-256',bytes))!==p.sha)throw Error('hotel LOD artifact SHA/size mismatch');return await loader.parseAsync(bytes,new URL('.',url).href);
}
export function cameraForPose({e,s,h,bearing,pitch,fov,width,height},mirrorY=null){
 const c=new T.PerspectiveCamera(fov,width/height,.05,5000),ar=bearing*Math.PI/180,pr=pitch*Math.PI/180;
 c.position.set(...toWorld(e,s,h));const d=new T.Vector3(-Math.sin(ar)*Math.cos(pr),Math.sin(pr),Math.cos(ar)*Math.cos(pr));
 if(mirrorY!==null){c.position.y=2*mirrorY-c.position.y;d.y*=-1;c.up.set(0,-1,0);}c.lookAt(c.position.clone().add(d));c.updateMatrixWorld(true);return c;
}
export function projectedHotelError(camera,boxes,{screenHeight,errorM=.10}={}){
 if(!(screenHeight>0))throw Error('hotel LOD viewport unavailable');const pv=new T.Matrix4().multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse),frustum=new T.Frustum().setFromProjectionMatrix(pv);const focal=screenHeight/(2*Math.tan(camera.fov*Math.PI/360));let maxPx=0,visible=0,minDepth=Infinity;
 for(const box of boxes){if(!frustum.intersectsBox(box))continue;visible++;let near=Infinity,maxX=0,maxY=0;
 for(let x of [box.min.x,box.max.x])for(let y of [box.min.y,box.max.y])for(let z of [box.min.z,box.max.z]){const v=new T.Vector3(x,y,z).applyMatrix4(camera.matrixWorldInverse);near=Math.min(near,-v.z);maxX=Math.max(maxX,Math.abs(v.x));maxY=Math.max(maxY,Math.abs(v.y));}
 minDepth=Math.min(minDepth,near);if(near<=errorM){maxPx=Infinity;continue;}
 // Conservative first-order perspective displacement bound, including depth
 // variation and off-axis projection. Treat meshopt error as estimate, not Hausdorff certificate.
 const px=focal*errorM/(near-errorM)*Math.hypot(1+maxX/near,1+maxY/near);
 maxPx=Math.max(maxPx,px);
 }
 return {maxPx,visible,minDepth};
}
export function assessHotelPose(pose,boxes,{current='near',enterPixels=1.5,exitPixels=1.8}={}){
 const b=((pose.bearing+180)%360+360)%360-180;
 const sourceQualified=pose.e>=10&&pose.e<=16.5&&pose.s>=-141&&pose.s<=-124&&pose.h>=1.40&&pose.h<=1.90&&b>=-105&&b<=-90&&pose.pitch>=8&&pose.pitch<=12&&pose.fov>=49&&pose.fov<=53;
 // Both calibrated mirror planes, even if a particular pass is disabled.
 const views=[null,-3.63,-.1089999960064888].map(y=>({mirrorY:y,...projectedHotelError(cameraForPose(pose,y),boxes,{screenHeight:pose.height})}));
 const maxPx=Math.max(...views.map(v=>v.maxPx)),anyVisible=views.some(v=>v.visible>0),limit=current==='far'?exitPixels:enterPixels;
 return {sourceQualified,views,maxPx,limit,anyVisible,eligible:sourceQualified&&anyVisible&&Number.isFinite(maxPx)&&maxPx<=limit};
}
function targets(group){const a=group.children.map((o,i)=>[i,o]).filter(([_,o])=>o.isMesh&&o.material.userData.hn1Material);if(a.length!==67)throw Error('hotel LOD target count');return a;}
export async function createHotelLODReview(group,{load,retainOriginal=true}={}){
 if(typeof load!=='function')throw Error('hotel LOD loader required');group.updateMatrixWorld(true);const t=targets(group),original=t.map(([id,o])=>({id,o,material:o.material,geometry:o.geometry,state:o.userData.hotelLOD})),variants={},pending={};let active='original',policy='near',error=null,last=null,swaps=0,failed=false,preparing=false;
 const readCurrent=()=>t.map(([id,o])=>({id,o,material:o.material,geometry:o.geometry,state:o.userData.hotelLOD}));const storeVariant=mode=>variants[mode]=readCurrent();
 // Initial native+decoded digests established before any visual mutation.
 const near=await load('near');await replaceHotelGeometryFromGLB(group,near,{mode:'near',sourcePin:SOURCE,disposeOriginal:false});storeVariant('near');active='near';
 const boxes=original.map(r=>{r.geometry.computeBoundingBox();return r.geometry.boundingBox.clone().applyMatrix4(r.o.matrixWorld);});
 for(const r of original)r.geometry.dispose();
 let baseline=retainOriginal?original:null;
 // Do not keep original geometry references in callbacks in production.
 if(!retainOriginal)for(const r of original){r.geometry=null;r.state=null;}
 const apply=mode=>{if(active===mode)return;const next=mode==='original'?baseline:variants[mode];if(!next)throw Error('hotel LOD unavailable '+mode);const current=active==='original'?baseline:variants[active];for(let i=0;i<t.length;i++){const [,o]=t[i];if(o.geometry!==current[i].geometry||o.material!==current[i].material||o.material!==next[i].material)throw Error('hotel LOD object changed after verification');}for(let i=0;i<t.length;i++){const [,o]=t[i],v=next[i];o.geometry.dispose();o.geometry=v.geometry;if(v.state)o.userData.hotelLOD=v.state;else delete o.userData.hotelLOD;}active=mode;swaps++;};
 const prepareFar=()=>{if(variants.far)return Promise.resolve(true);if(pending.far)return pending.far;pending.far=(async()=>{try{const far=await load('far');preparing=true;const was=active;if(was!=='near')apply('near');const validated=await replaceHotelGeometryFromGLB(group,far,{mode:'far',sourcePin:SOURCE,disposeOriginal:false});storeVariant('far');validated.restore();active='near';if(was!=='near')apply(was);return true;}catch(e){error=String(e);failed=true;return false;}finally{preparing=false;pending.far=null;}})();return pending.far;};
 function update(pose){last=assessHotelPose(pose,boxes,{current:active});if(preparing)return audit();if(policy==='original'){apply('original');return audit();}if(policy==='near'||!last.eligible||failed){apply('near');return audit();}if(variants.far)apply('far');else void prepareFar();return audit();}
 function audit(){return {active,policy,last,swaps,error,preparing,farReady:!!variants.far,originalRetained:retainOriginal,drawIdentityUnchanged:t.every(([_,o],i)=>o.material===variants.near[i].material),activeTriangles:t.reduce((n,[_,o])=>n+(o.geometry.index?.count??o.geometry.attributes.position.count)/3,0)};}
 function setPolicy(mode){if(!['original','near','auto'].includes(mode)||mode==='original'&&!baseline)throw Error('hotel LOD policy invalid');policy=mode;if(!preparing&&mode!=='auto')apply(mode);return audit();}
 function forceNearForProbe(){if(preparing)return ()=>{};const was=active;if(was==='far')apply('near');return()=>{if(was==='far'&&policy==='auto'&&last?.eligible)apply('far');};}
 function releaseFar(){if(preparing||pending.far)return false;if(active==='far')apply('near');if(variants.far){for(const r of variants.far)r.geometry.dispose();delete variants.far;}return true;}
 return {update,audit,setPolicy,prepareFar,forceNearForProbe,releaseFar};
}
