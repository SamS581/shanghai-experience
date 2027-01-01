// Optional V44 adapter, after all native east geometry remediation,
// source/night pair registration, and staged skyline material closure.
// No writes to root default. Exact source/proxy only, fail closed.
import {installPudongNativeClusterLodV1,loadPudongLodPatchV1} from '../pudong-native-cluster-lod-v1.js';
export const V44_ORIGINAL_CITY_SHA='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef';
export const V44_ATLAS_PROXY_SHA='274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9';
export const V44_EAST_OPT_MODES=Object.freeze(['off','exact','combined','lod','review-exact','review-combined','review-lod']);
function gate(R){
 if(!R?.model?.isObject3D||!R.renderer?.isWebGLRenderer)return {ok:false,reason:'Verified native scene and WebGL renderer required'};
 const b=R.stagedSkylineBoot,rem=R.cityRemediation;
 const original=b?b.kind==='original'&&b.sha256===V44_ORIGINAL_CITY_SHA:rem?.exactOriginal===true;
 const proxy=b?.kind==='proxy'&&b.sha256===V44_ATLAS_PROXY_SHA;
 if(!original&&!proxy)return {ok:false,reason:'Unverified exact native original/proxy source'};
 // Staged proxy is texture-only verified against exact original geometry
 // bytes in CPU test. Actual post-remediation source can differ only within
 // its verified scope; per-hero index/attribute hash checks gate LOD use.
 if(!rem?.ok||!rem.applied||rem.removedFaces?.length!==22||!rem.unchangedAttributes||!rem.unchangedKeptIndices||!rem.unchangedOutsideMeshes||!(original?rem.exactOriginal:rem.exactAtlasProxy))
  return {ok:false,reason:'Expected exact F02B post-remediation gate not supplied'};
 return {ok:true,kind:proxy?'proxy':'original',sourceSHA:proxy?V44_ATLAS_PROXY_SHA:V44_ORIGINAL_CITY_SHA,logicalGeometrySHA:V44_ORIGINAL_CITY_SHA,sourceGate:'exact pinned original or verified texture-only staged proxy, F02B native source surgery complete'};
}
export async function prepareV44EastNativeOptimization(R,{mode='off',patchURL='./private-assets/pudong-native-lod-v1.uint16',loadPatch=loadPudongLodPatchV1}={}){
 if(!V44_EAST_OPT_MODES.includes(mode))throw Error('Unknown V44 east optimization mode');
 let inner=null;const source=mode==='off'?{ok:false,reason:'not requested'}:gate(R);let status='disabled',error=null;
 const audit=()=>({requested:mode,status,error,source,detail:inner?.audit()??null});
 function setEnabled(on){if(!inner)return false;const result=inner.setEnabled(on);status=result?'active':'prepared';return result;}
 const dispose=()=>{inner?.dispose();inner=null;status='disposed';};
 if(mode==='off'||!source.ok)return {audit,setEnabled,dispose};
 try{
  const review=mode.startsWith('review-'),type=mode.replace(/^review-/,'');
  const patches=type==='exact'?null:await loadPatch(patchURL,source.logicalGeometrySHA);
  // Current prepared source geometry, not a reconstruction from raw GLB;
  // source post-remediation meshes retained with their exact ray identity.
  inner=await installPudongNativeClusterLodV1(R.model,{sourceSHA:source.logicalGeometrySHA,patches,cluster:type!=='lod',enabled:false,nativeAudit:false});
  if(type!=='exact'&&inner.audit().lodMeshes.length!==2)throw Error('Qualified LOD source hero attribute/index hashes changed after preparation');
  if(!inner.audit().sourceMeshes)throw Error('No eligible post-remediation native geometry');
  status='prepared';if(!review)setEnabled(true);
 }catch(e){try{inner?.dispose()}catch{}inner=null;status='fallback-original';error=String(e);}
 return {audit,setEnabled,dispose};
}
