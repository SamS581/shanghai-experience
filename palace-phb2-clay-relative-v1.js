/** Optional bounded PHB2 clay-only albedo/chromatic source-relative trial.
 * No baked irradiance (the 8spp preview failed transport quality), no new
 * geometry, fixture or exposure, no embedded reference photo pixels.
 * Existing clay map, metric UVs, normal/roughness maps, material and ownership
 * preserved. Never modifies the retained original trim or cream.
 */
import * as T from 'three';
import pcf from './reference/palace-ceramic-fascia-v1-evidence.json' with {type:'json'};
const PINS={position:'6a48a3c70cbfc6cf3cbe52b44cd0dcafd0e92218ba4f787d1a9d4bb961a313f7',normal:'8b355a7b5a4cf7facca83f132e898a805bf977dd1c84d80e2b9a10b3939282af',uv:'56ebb2c72811fae23c30bd03fcef7a1fff11c31b2c23935e0c7130546bdcbec8',uv1:'56ebb2c72811fae23c30bd03fcef7a1fff11c31b2c23935e0c7130546bdcbec8'};
const FACTOR=Object.freeze([.75,.90,1.00]);
async function hash(a){return Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new Uint8Array(a.buffer,a.byteOffset,a.byteLength))),x=>x.toString(16).padStart(2,'0')).join('')}
export async function preparePHB2ClayRelativeV1(phb2){
 if(!phb2||!phb2.audit().newGeometryUnbaked||phb2.audit().parts.clay!==63860||phb2.hero.children.length!==3)throw Error('PCR1 requires exact active-preparable PHB2 native geometry');
 const a=phb2.hero.children.filter(o=>o.name==='PHB2 clay'&&o.isMesh&&!Array.isArray(o.material));
 if(a.length!==1)throw Error('PCR1 exact new clay material owner');
 const target=a[0],g=target.geometry,m=target.material,trim=phb2.selected[1].original.material;
 if(g.index||g.attributes.position.count!==191580||g.attributes.uv2||Object.keys(g.attributes).length!==4||!m.isMeshStandardMaterial||m===trim||m.lightMap||m.aoMap)throw Error('PCR1 exact geometry or unbaked material mismatch');
 for(const [k,p] of Object.entries(PINS))if(!g.attributes[k]||await hash(g.attributes[k].array)!==p)throw Error('PCR1 exact native attribute mismatch '+k);
 const before=m.color.clone(),expected=trim.color.clone().multiply(new T.Color(...pcf.candidateTrimLinearMultiplier));
 if(!before.equals(expected))throw Error('PCR1 native PHB2 clay tint mismatch');
 const other=phb2.hero.children.filter(o=>o!==target).map(o=>({o,m:o.material,g:o.geometry,color:o.material.color.clone()}));
 const maps=[m.map,m.normalMap,m.roughnessMap],normal=m.normalScale.clone(),rough=m.roughness,metal=m.metalness,hook=m.onBeforeCompile,key=m.customProgramCacheKey,attrs=Object.fromEntries(Object.entries(g.attributes));let active=false,disposed=false;
 function check(){
  if(disposed||target.geometry!==g||target.material!==m||m.lightMap||m.aoMap||m.map!==maps[0]||m.normalMap!==maps[1]||m.roughnessMap!==maps[2]||!m.normalScale.equals(normal)||m.roughness!==rough||m.metalness!==metal||m.onBeforeCompile!==hook||m.customProgramCacheKey!==key||!Object.entries(attrs).every(([k,v])=>g.attributes[k]===v)||!other.every(({o,m,g,color})=>o.material===m&&o.geometry===g&&m.color.equals(color)))throw Error('PCR1 source ownership changed');
  if(!m.color.equals(active?before.clone().multiply(new T.Color(...FACTOR)):before))throw Error('PCR1 source color ownership changed');
 }
 function audit(){return {enabled:active,source:'N12 adjacent source material chroma/contrast research, not calibrated albedo or photometry; bounded trial only',triangles:g.attributes.position.count/3,multiplier:[...FACTOR],originalLinearColor:before.toArray(),currentLinearColor:m.color.toArray(),oldMapIdentity:maps[0]===m.map&&maps[1]===m.normalMap&&maps[2]===m.roughnessMap,normalScale:m.normalScale.toArray(),roughness:m.roughness,sourceUnbaked:!m.lightMap&&!m.aoMap,onlyNativeColorChanged:true}}
 function setEnabled(on){check();if(on&&!phb2.audit().enabled)throw Error('PCR1 needs PHB2 enabled');active=!!on;m.color.copy(before);if(active)m.color.multiply(new T.Color(...FACTOR));return audit()}
 function dispose(){if(disposed)return;setEnabled(false);disposed=true;}
 return {setEnabled,audit,dispose};
}
