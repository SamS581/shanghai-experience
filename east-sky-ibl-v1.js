// Optional image-based specular source for selected native Pudong glazing.
// Real CC0 sky HDR is graded by numeric reference colors, not a city photo.
// Per-material PMREM only; no global environment or sky replacement, and no
// geometry/roughness/color/emission modification. Reversible dusk diagnostic.
import * as T from 'three';
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js';
const TARGETS=new Set(['BOCOM steel glass','Pearl recessed glass','Slate roof glass','Aurora curved gold glass','East wing vertical glass study','Mirae curved glass upper trial','Southern bank residential glazing']);
// Deliberately exclude parametric Shanghai Tower/SWFC blueglass shader,
// IFC/source-photo chart surfaces and new mall/Convention materials, which
// have separately fitted appearance and may already include baked lighting.
const NARROW=new Set(['BOCOM steel glass','East wing vertical glass study','Mirae curved glass upper trial','Pearl recessed glass']);
export function selectSkyGlassMaterials(materialPairs,{profile='all'}={}){
 const allowed=profile==='narrow'?NARROW:TARGETS;
 const records=[],seen=new Set();for(const [mesh,source,night] of materialPairs){
  if(!allowed.has(source?.name))continue;
  for(const [role,m] of [['source',source],['night',night]]){
   if(!m?.isMeshStandardMaterial||m.transparent||m.transmission>0||seen.has(m))continue;seen.add(m);
   records.push({mesh,sourceName:source.name,role,material:m,originalMap:m.envMap,originalIntensity:m.envMapIntensity});
  }
 }
 return records;
}
export function makeSkyGlassControl(records,texture,{enabled=false,intensity=.72}={}){
 let active=false,mode=null,selected=!!enabled;
 function apply(){const next=selected&&mode==='dusk';if(next===active)return;for(const x of records){const m=x.material,target=next?texture:x.originalMap;if(m.envMap!==target){m.envMap=target;m.needsUpdate=true;}m.envMapIntensity=next?intensity:x.originalIntensity;}active=next;}
 return {setEnabled(on){selected=!!on;apply();},setMode(x){mode=x;apply();},audit(){return {enabled:selected,active,mode,intensity,materialCount:records.length,targets:[...new Set(records.map(r=>r.sourceName))],scoped:true,scope:'CC0 sky-only relative radiance analogy; dusk only, per native selected materials; no geometry, diffuse color or emission changes; no local city reflections.'}}};
}
export async function buildEastSkyGlassIBL(renderer,materialPairs,{enabled=false,intensity=.72,profile='all',url='./private-assets/east-ibl-v1/east-bluehour-relative-v1.hdr'}={}){
 const records=selectSkyGlassMaterials(materialPairs,{profile});if(!records.length)throw Error('Missing native selected glass materials');
 const source=await new HDRLoader().loadAsync(url);source.mapping=T.EquirectangularReflectionMapping;source.colorSpace=T.LinearSRGBColorSpace;
 const pmrem=new T.PMREMGenerator(renderer);const target=pmrem.fromEquirectangular(source);source.dispose();pmrem.dispose();
 const ctl=makeSkyGlassControl(records,target.texture,{enabled,intensity});return {...ctl,dispose(){ctl.setEnabled(false);target.dispose();}};
}
