"""Generate independent native single-face V46 diagnostic. No production changes."""
from pathlib import Path
import hashlib,json
p=Path('act34-roam-v46-reversible-seam.js');data=p.read_bytes()
assert hashlib.sha256(data).hexdigest()=='834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7'
plan=json.loads(Path("reference/native-storefront-probe-plan-v1.json").read_text())
selected=next(x for x in plan["sourceProbePlan"] if x["kind"]=="palace")["selected"][0]
s="import {captureNativeProbeFace} from './tools/native-storefront-probe-r188.js';\n"+data.decode()
s+="\nconst pinnedNativeFacePlan="+json.dumps(selected,separators=(",",":"))+";\n"
s+="""
if(query.get('captureNativeFace')==='v1'){
 let stage='boot',busy=false,pose=null;
 const base64=bytes=>{let chunks=[];for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));return btoa(chunks.join(''));};
 const audit=()=>({stage,plan:pinnedNativeFacePlan,pose,source:'V46 b6bed052 native exact materials and geometry; no local reflection'});
 window.nativeFaceStage=async name=>{
  if(busy)throw Error('One stage at a time');busy=true;const start=performance.now();
  try{
   if(name==='resources'&&stage==='boot'){
    if(!useHN1||!useHR2B||!hr2b||!palaceHdrResources)throw Error('Exact source hotel and mode resources required');
    await act34Review.prepareAppearanceMode('dusk');
    if(useStagedSkyline&&!await act34Review.prepareSkyline())throw Error('Exact skyline readiness required');stage='resources';
   }else if(name==='mode'&&stage==='resources'){
    // Same native NanjingMid world position and dusk mode; look
    // toward the source upper facade rather than the expensive broad
    // horizon. The actual probe face gets its own CubeCamera and
    // exact source rendering; no static scene object is hidden here.
    if(!R.composer||wireTexturePool||heritageLight.needsCapture('dusk'))throw Error('Exact state-only probe requires eager pinned textures, composer and no recursive local capture');
    // Run the unmodified source state setters/camera setup, suppress only
    // the final viewer raster. Native capture renders its own CubeCamera.
    // Eager original texture paths are loaded at materialsReady (no lazy
    // wire demand can leave placeholder colors in a first probe face).
    const oldRender=R.composer.render;let skipped=0;R.composer.render=()=>{skipped++;};
    try{pose=act34Review.select('nanjingMid','dusk',.35,[42.091667172446556,43.090039423909396]);}
    finally{R.composer.render=oldRender;}
    if(skipped!==1)throw Error('Unexpected viewer raster count');
    scene.updateMatrixWorld(true);R.camera.updateMatrixWorld(true);
    pose={...pose,viewerRasterSkipped:true,exactSourceTextureEager:true};stage='settled';
   }else throw Error('Invalid stage '+name+' from '+stage);
   return {...audit(),milliseconds:performance.now()-start};
  }finally{busy=false}
 };
 window.captureNativeStorefrontFace=({face,size=512})=>{
  if(stage!=='settled'||busy||![4,0].includes(face)||size!==512)throw Error('First test pinned to Palace +Z/+X dusk 512 only');busy=true;
  const start=performance.now();
  try{
   // Preserve original source geometry. Existing native frustum and
   // exactRangeCull operate using actual cube face camera. No added
   // source object filtering except the prior explicit dynamic/recursive set.
   const excludes=new Set([R.water,mirror,traffic?.group,people?.group,riverTraffic?.group,ferryPassengers?.group].filter(Boolean));
   const c=captureNativeProbeFace({renderer:R.renderer,scene,anchor:pinnedNativeFacePlan.anchor,size,face,exclude:o=>excludes.has(o)});
   return {encoded:base64(c.bytes),depth:c.depth?base64(c.depth):null,raw:base64(new Uint8Array(c.raw.buffer,c.raw.byteOffset,c.raw.byteLength)),audit:{...c.audit,...audit(),milliseconds:performance.now()-start}};
  }finally{busy=false}
 };
}
"""
Path('act34-roam-v46-native-probe-face.js').write_text(s)
html=Path('act34-roam-v46-reversible-seam.html').read_text();assert 'act34-roam-v46-reversible-seam.js' in html
Path('act34-roam-v46-native-probe-face.html').write_text(html.replace('act34-roam-v46-reversible-seam.js','act34-roam-v46-native-probe-face.js'))
