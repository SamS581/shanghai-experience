"""Generate a separate offline V46 native capture entry, never modify baseline."""
from pathlib import Path
import hashlib,json
p=Path('act34-roam-v46-reversible-seam.js');data=p.read_bytes()
assert hashlib.sha256(data).hexdigest()=='834a1dc0a2941c83288b7beaf1538810552f41c84d186c450b0f905c7f28bea7'
s="import {captureNativeProbe} from './tools/native-storefront-probe-r188.js';\n"+data.decode()
plan=json.loads(Path("reference/native-storefront-probe-plan-v1.json").read_text())
selected=next(x for x in plan["sourceProbePlan"] if x["kind"]=="palace")["selected"][0]
s+="\nconst pinnedNativeProbePlan="+json.dumps(selected,separators=(",",":"))+";\n"
s+="""
// Explicit isolated offline capture entry; no cube update in roaming loop.
// Original glass uses shared source HDR only (no local probe installed).
if(query.get('captureNativeProbe')==='v1'){
 let captureActive=false;
 const asBase64=bytes=>{let chunks=[];for(let i=0;i<bytes.length;i+=32768)chunks.push(String.fromCharCode(...bytes.subarray(i,i+32768)));return btoa(chunks.join(''));};
 window.captureNativeStorefrontProbe=async ({anchor,size=512,mode='dusk',station='nanjingMid',includeRaw=false})=>{
  if(captureActive)throw Error('Only one offline capture at a time');
  if(mode!=='dusk'||anchor.length!==3||!anchor.every((v,i)=>v===pinnedNativeProbePlan.anchor[i]))throw Error('First test is pinned to source Palace x40 dusk only');captureActive=true;
  try{
   if(!useHN1||!useHR2B||!hr2b||!palaceHdrResources)throw Error('Exact source hotel and mode resources required');
   await act34Review.prepareAppearanceMode(mode);
   if(useStagedSkyline&&!await act34Review.prepareSkyline())throw Error('Exact skyline readiness required');
   // Use actual root mode setter, not synthesized light factors. It can render
   // one ordinary prior view; after capture no local cubemap occurs in walk.
   const pose=act34Review.select(station,mode,.35);
   const scopedExcludes=new Set([R.water,mirror,traffic?.group,people?.group,riverTraffic?.group,ferryPassengers?.group].filter(Boolean));
   const c=captureNativeProbe({renderer:R.renderer,scene,anchor,size,exclude:o=>scopedExcludes.has(o)});
   const raw=includeRaw?c.faces.map(f=>asBase64(new Uint8Array(f.buffer,f.byteOffset,f.byteLength))):null;
   return {encoded:asBase64(c.encoded.bytes),depth:c.depth?asBase64(c.depth.bytes):null,raw,audit:{...c.audit,codec:c.encoded.audit,pose,mode,plan:pinnedNativeProbePlan,source:'V46 b6bed052 exact material and geometry, original sky fallback; native capture not source photograph'}};
  }finally{captureActive=false}
 };
}
"""
Path('act34-roam-v46-native-probe-capture.js').write_text(s)
html=Path('act34-roam-v46-reversible-seam.html').read_text();assert 'act34-roam-v46-reversible-seam.js' in html
Path('act34-roam-v46-native-probe-capture.html').write_text(html.replace('act34-roam-v46-reversible-seam.js','act34-roam-v46-native-probe-capture.js'))
