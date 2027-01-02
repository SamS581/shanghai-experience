/** Draft local r188 PMREM sample hook. Fail closed without separately captured,
 * aligned radial-depth visibility cube. No actual probe asset or material
 * activation shipped. Original source glass Fresnel/transmission retained. */
import * as T from 'three';
import {localReflectionHit} from '../heritage-local-reflection-v46.js';
export function boundedProbeDirection(P,R,source,opposite,anchor,span,lookupDepth,probeDistance){
 const origin=anchor instanceof T.Vector3?anchor:new T.Vector3(...anchor),x=P.clone().sub(new T.Vector3(...source.origin)).dot(new T.Vector3(...source.u));
 if(x<span[0]||x>span[1]||typeof lookupDepth!=='function'||typeof probeDistance!=='function')return null;
 const hit=localReflectionHit(P,R,source,opposite,lookupDepth);if(!hit)return null;
 const d=new T.Vector3(...hit.point).sub(origin),distance=d.length();if(distance<.5||distance>160)return null;
 const direction=d.normalize(),visibleDepth=probeDistance(direction);
 if(!Number.isFinite(visibleDepth)||Math.abs(visibleDepth-distance)>.35)return null;
 return {direction,hit,distance,depthMismatch:Math.abs(visibleDepth-distance)};
}
/** r188 is native samplerCube PMREM. Capture has physical world axes (once
 * parity verified), so no arbitrary global envMapRotation on probe direction.
 * Distance witness texture is native world orientation, nearest linear metres
 * in packed 24-bit millimetres; alpha zero means unknown. Require actual aligned depth at corrected target.
 */
export const storefrontProbeGLSL=`
uniform samplerCube nlProbePMREM,nlProbeDepth;
uniform float nlProbeReady,nlProbeMaxLod;
uniform vec3 nlProbeAnchor;
uniform sampler2D nlOppDepth;
uniform vec3 nlSourceA,nlSourceU,nlSourceN,nlTargetA,nlTargetU,nlTargetN;
uniform vec4 nlSourceBounds,nlTargetBounds; // source x span, grade/ymax; target length,ymin,ymax
vec2 nlProbeUV(vec3 q){return vec2(dot(q-nlTargetA,nlTargetU)/nlTargetBounds.x,(q.y-nlTargetBounds.y)/(nlTargetBounds.z-nlTargetBounds.y));}
bool nlProbeInside(vec2 uv){return all(greaterThanEqual(uv,vec2(0.)))&&all(lessThanEqual(uv,vec2(1.)));}
float nlProbePlaneDepth(vec2 uv){vec2 ij=clamp(floor(uv*vec2(512.,256.)),vec2(0.),vec2(511.,255.));float a=texture2D(nlOppDepth,vec2((ij.x+.5)/512.,(ij.y+4.5)/792.)).a;return a<.5/255.?-100.:clamp((a*255.-1.)/254.,0.,1.)*4.6-1.6;}
vec3 nlProbeRadiance(vec3 original,vec3 worldP,vec3 worldR,float rough){
 if(nlProbeReady<.5)return original;
 vec3 q=worldP-nlSourceA;float x=dot(q,nlSourceU),z=dot(q,nlSourceN);
 if(x<nlSourceBounds.x||x>nlSourceBounds.y||worldP.y<nlSourceBounds.z||worldP.y>nlSourceBounds.w||z< -1.6||z>.20)return original;
 float den=dot(worldR,nlTargetN);if(den>=-.05)return original;
 float t=dot(nlTargetA-worldP,nlTargetN)/den;if(t<.5||t>160.)return original;
 vec2 uv=nlProbeUV(worldP+t*worldR);if(!nlProbeInside(uv))return original;
 float dep=nlProbePlaneDepth(uv);if(dep< -2.)return original;
 t+=dep/den;if(t<.5||t>160.)return original;vec3 H=worldP+t*worldR;uv=nlProbeUV(H);if(!nlProbeInside(uv))return original;
 float dep2=nlProbePlaneDepth(uv);if(dep2< -2.||abs(dep2-dep)>.35)return original;
 vec3 v=H-nlProbeAnchor;float d=length(v);if(d<.5||d>160.)return original;
 vec3 direction=v/d;
 vec4 w=floor(textureLod(nlProbeDepth,direction,0.)*255.+.5);
 float witness=w.a>254.5?dot(w.rgb,vec3(65536.,256.,1.))*.001:0.;
 if(witness<=0.||abs(witness-d)>.35)return original; // captured first-hit visibility
 float edge=min(min(x-nlSourceBounds.x,nlSourceBounds.y-x),min(min(uv.x,1.-uv.x)*nlTargetBounds.x,min(uv.y,1.-uv.y)*(nlTargetBounds.z-nlTargetBounds.y)));
 float lod=nlProbeMaxLod*clamp(rough,0.,1.)*(2.-clamp(rough,0.,1.));
 vec3 radiance=textureLod(nlProbePMREM,direction,lod).rgb;
 return mix(original,radiance,.9*smoothstep(0.,2.,edge));
}
`;
