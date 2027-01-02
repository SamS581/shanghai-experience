import {v74TexturePin,v74ProjectedHeightPx} from './heritage-people-v74-texture-tier.js';
import source from './v79-extra-source-pins.json' with {type:'json'};
import variants from './v79-extra-texture-tier-pins.json' with {type:'json'};
// V79 moves twelve new walkers into actual user-side street lanes. Preserve
// original source texture on every near actor (including walkers). Explicit
// all512/all256 remain review-only. V79 far loops 4/5 are near-context; 6/7
// distal. Eight optional additional source bodies have their own exact pins.
export function v79TexturePin(spec,mode='source'){
 const loop=spec.zone==='near'?-1:spec.loop-4;
 const original=source.models[spec.source];
 if(!original)return v74TexturePin({...spec,loop},mode);
 if(!['source','far512','far256','distal512','distal256','all512','all256'].includes(mode))throw Error('Unsupported V79 texture tier');
 const tier=mode==='source'||(mode.startsWith('far')&&loop<0)||(mode.startsWith('distal')&&loop<2)?null:mode.endsWith('512')?'512':'256';
 if(!tier)return {...original,tier:'source',sourceSHA256:original.sha256};
 const p=variants.tiers[tier]?.[spec.source];if(!p||p.sourceSHA256!==original.sha256||p.triangles!==original.triangles)throw Error('V79 extra tier mismatch '+spec.source);
 return {...p,tier};
}
export {v74ProjectedHeightPx};
