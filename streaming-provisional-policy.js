// Explicit guard for source-backed provisional skyline choices. Invoke before coordinator.transition.
// Separate from already measured ESM graph; integration should rebuild/measure its small extra code.
import {validateManifest} from './streaming-bundle-coordinator.js';
export function createProvisionalStreamingPolicy(manifest,{baseRequired=[]}={}){
 const native=validateManifest(manifest),exclusive=manifest.exclusiveGroups??[];
 for(const g of exclusive)if(!Array.isArray(g)||g.length<2||new Set(g).size!==g.length||g.some(id=>!native.bundles.has(id)))throw Error('Invalid exclusive bundle group');
 for(const b of native.bundles.values())if(b.requiresOneOf!==undefined&&(!Array.isArray(b.requiresOneOf)||!b.requiresOneOf.length||b.requiresOneOf.some(id=>!native.bundles.has(id))))throw Error('Invalid required visible alternative');
 function closure(ids){const order=native.closure([...baseRequired,...ids]),set=new Set(order);
  for(const g of exclusive)if(g.filter(id=>set.has(id)).length>1)throw Error('Mutually exclusive bundles requested');
  for(const id of order){const req=native.bundles.get(id).requiresOneOf;if(req&&!req.some(r=>set.has(r)))throw Error('Required visible alternative bundle missing: '+id);}
  return order;
 }
 function transition(coordinator,ids){return coordinator.transition(closure(ids));}
 return {closure,transition};
}
