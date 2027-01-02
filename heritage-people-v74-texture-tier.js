import * as T from 'three';
import tierPins from './v74-texture-tier-pins.json' with {type:'json'};
import {nativePins} from './heritage-people-v74-native.js';
// Fixed candidate modes; default remains exact source. No source body/skin
// mutation or silent automatic downgrade. Far-only variants preserve the
// 10 potentially close source stationary rigs at original texture resolution.
export function v74TexturePin(spec,mode='source'){
 if(!['source','far512','far256','distal512','distal256','all512','all256'].includes(mode))throw Error('Unsupported V74 texture tier '+mode);
 const original=nativePins.models[spec.source],tier=mode==='source'||(mode.startsWith('far')&&spec.loop<0)||(mode.startsWith('distal')&&spec.loop<2)?null:mode.endsWith('512')?'512':'256';
 if(!tier)return {...original,tier:'source',sourceSHA256:original.sha256};
 const p=tierPins.tiers[tier]?.[spec.source];
 if(!p||p.sourceSHA256!==original.sha256||p.triangles!==original.triangles)throw Error('V74 texture tier mismatch '+spec.source);
 return {...p,tier};
}
// Conservative actual-camera projected screen-height bound of a rectangle
// enclosed by the independently validated source body envelope. 8 corners
// use perspective depth (not merely radial distance); do not infer quality
// solely from distance. Behind/near-plane corners return Infinity (retain
// full-quality recommendation). FOV in degrees, physical viewport pixels.
export function v74ProjectedHeightPx(root,camera,{radius=.85,height=2.1}={}){
 const {position,bearing,elevation,verticalFOV,viewportHeight}=camera??{};
 if(!position?.isVector3||![bearing,elevation,verticalFOV,viewportHeight].every(Number.isFinite)||viewportHeight<=0||verticalFOV<=0||verticalFOV>=170)return Infinity;
 const b=bearing*Math.PI/180,e=elevation*Math.PI/180,forward=new T.Vector3(-Math.sin(b)*Math.cos(e),Math.sin(e),Math.cos(b)*Math.cos(e)),right=new T.Vector3(Math.cos(b),0,Math.sin(b)),up=new T.Vector3().crossVectors(forward,right).normalize(),f=viewportHeight/(2*Math.tan(verticalFOV*Math.PI/360));
 let lo=Infinity,hi=-Infinity;const p=new T.Vector3();
 for(const x of [-radius,radius])for(const y of [0,height])for(const z of [-radius,radius]){p.copy(root).add(new T.Vector3(x,y,z)).sub(position);const depth=p.dot(forward);if(depth<=.05)return Infinity;const q=f*p.dot(up)/depth;lo=Math.min(lo,q);hi=Math.max(hi,q);}
 return hi-lo;
}
export function v74RecommendedTextureTier(heightPx){
 // Conservative review targets not a proof of equal screen-space quality.
 // 512 only below 128px body height, 256 only below 64px. Source atlas UV
 // islands/hair can still require higher resolution; compare actual renders.
 if(!Number.isFinite(heightPx)||heightPx>128)return 'source';
 return heightPx>64?'512':'256';
}
export function v74TierNeedsUpgrade(tier,projectedHeight){return tier!=='source'&&(tier==='256'?projectedHeight>64:projectedHeight>128);}
