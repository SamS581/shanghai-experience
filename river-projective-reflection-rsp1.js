/** RSP1: exact V89/V97 F10 water derivative. Optional dusk-only, no geometry,
 * new textures, passes, light sources, or photographic water. Reprojects
 * resolved/mip-unresolved actual world slopes into the existing reflected
 * camera, preserving native F09 wake within its active local footprint.
 */
import * as T from 'three';
export const SOURCE=Object.freeze({fragment:'600609b20d61eb6962d4b9e86aabff2d82482b87dfae356c7f63b4a4bb67a6a6',vertex:'4008bcd3f71a82bfb0bcbe78c267ce23bf954c3d225d79c6ba456bbbdfe31ca3'});
export const IOR=1.333, CALM_FACTOR=.62;
export const TAP_WEIGHTS=Object.freeze([.4,.15,.15,.15,.15]);
export function dielectricFresnel(c,n=IOR){c=Math.min(1,Math.max(0,c));const t=Math.sqrt(1-(1-c*c)/(n*n)),rs=(c-n*t)/(c+n*t),rp=(n*c-t)/(n*c+t);return .5*(rs*rs+rp*rp);}
// CPU mirror of the exact angular projection; no fabricated depth.
export function projectReflection(matrix,eyeDirection,normal,{edge=.0125}={}){const ray=eyeDirection.clone().negate().reflect(normal.clone().normalize());const clip=new T.Vector4(ray.x,ray.y,ray.z,0).applyMatrix4(matrix);if(clip.w<=0||ray.y<=0||eyeDirection.dot(normal)<=0)return {valid:false,ray,clip};const uv=new T.Vector2(clip.x/clip.w,clip.y/clip.w);return {valid:uv.x>=edge&&uv.x<=1-edge&&uv.y>=edge&&uv.y<=1-edge,uv,ray,clip};}
export function slopeTapOffsets(variance){const a=Math.sqrt(Math.max(0,variance)/.6);return [[0,0],[a,0],[-a,0],[0,a],[0,-a]];}
const common=`
uniform float rsp1Projection,rsp1Calm;
uniform mat4 textureMatrix;
float rsp1Fresnel(float c){c=clamp(c,0.,1.);float n=1.333,ct=sqrt(max(0.,1.-(1.-c*c)/(n*n)));float rs=(c-n*ct)/(c+n*ct),rp=(n*c-ct)/(n*c+ct);return .5*(rs*rs+rp*rp);}
// Each unresolved sample has the actual mirrored-view projection. The
// direction at infinity is exact for a flat mirror and distant radiance;
// finite-geometry depth/parallax is not available in the color-only target.
// Rays with missing support are never clamped to a bright border pixel.
void rsp1Tap(vec2 s,float q,vec3 E,inout vec3 L,inout float F,inout float covered,inout float allW){
 vec3 N=normalize(vec3(-s.x,1.,-s.y));float mu=dot(E,N);if(mu<=0.)return;
 float w=q*mu/max(N.y,.04);allW+=w;
 vec3 d=reflect(-E,N);vec4 h=textureMatrix*vec4(d,0.);
 if(d.y<=0.||h.w<=.00001)return;
 vec2 uv=h.xy/h.w;
 float border=min(min(uv.x,1.-uv.x),min(uv.y,1.-uv.y));
 float valid=smoothstep(.0025,.018,border)*smoothstep(0.,.01,d.y);
 if(valid<=.00001)return;
 float f=rsp1Fresnel(mu),cw=valid*w;
 L+=texture2D(mirrorSampler,uv).rgb*(cw*f);F+=cw*f;covered+=cw;
}
`;
const once=(s,a,b)=>{if(s.split(a).length!==2)throw Error('RSP1 exact shader token changed '+a.slice(0,55));return s.replace(a,b);};
const sha=async s=>Array.from(new Uint8Array(await crypto.subtle.digest('SHA-256',new TextEncoder().encode(s))),q=>q.toString(16).padStart(2,'0')).join('');
export async function installRSP1(water){
 const m=water?.material;if(!water?.isWater||!m?.isShaderMaterial||await sha(m.fragmentShader)!==SOURCE.fragment||await sha(m.vertexShader)!==SOURCE.vertex)throw Error('RSP1 requires exact native V89/V97 Water F09/F10 source');
 const u=m.uniforms;if(!u.f10Enabled||!u.f10SlopeGain||!u.f09Enable||!u.textureMatrix?.value?.isMatrix4||!u.mirrorSampler?.value?.isTexture||u.rsp1Projection||u.rsp1Calm)throw Error('RSP1 exact native sampler/ownership missing');
 const original=m.fragmentShader,mirror=u.mirrorSampler.value,texMatrix=u.textureMatrix.value,hook=water.onBeforeRender,geom=water.geometry;
 let s=once(original,'void main()',common+'\nvoid main()');
 s=once(s,'vec3 diffuseLight = vec3(0.0);',`// Preserve F09's *exact* local slope and foam path. Only undisturbed ambient water can change.
 float rsp1Wake=abs(f09Effect.x)+abs(f09Effect.y)+abs(f09Effect.z)+abs(f09Effect.w);
 bool rsp1Clear=f10Enabled>.5&&rsp1Wake<.00001;
 if(rsp1Clear&&rsp1Calm>.5){f10Spec.xy*=.62;f10Spec.z*=.3844;surfaceNormal=normalize(vec3(-f10Spec.x,1.,-f10Spec.y));}
 vec3 diffuseLight = vec3(0.0);`);
 s=once(s,'float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );',`// Resolved ambient slope + five deterministic unresolved slope taps. The
 // quadrature has mean zero and trace equal to the mip-filtered variance.
 // Fade back into source F10 where distant-only projection is unsupported;
 // never extrapolate from a clamped border or replace the local wake.
 float rsp1Blend=0.,rsp1MeanF=0.;vec3 rsp1MeanL=reflectionSample;
 if(rsp1Clear&&rsp1Projection>.5){
  float farField=smoothstep(12.,60.,1./max(invDistance,.000001));
  if(farField>.00001){
   vec2 base=-surfaceNormal.xz/max(surfaceNormal.y,.04);float a=sqrt(clamp(f10Spec.z,0.,.16)/.6);
   vec3 L=vec3(0.);float F=0.,covered=0.,allW=0.;
   rsp1Tap(base,.40,eyeDirection,L,F,covered,allW);
   rsp1Tap(base+vec2(a,0.),.15,eyeDirection,L,F,covered,allW);
   rsp1Tap(base-vec2(a,0.),.15,eyeDirection,L,F,covered,allW);
   rsp1Tap(base+vec2(0.,a),.15,eyeDirection,L,F,covered,allW);
   rsp1Tap(base-vec2(0.,a),.15,eyeDirection,L,F,covered,allW);
   float conf=covered/max(allW,.000001);
   if(covered>.00001&&F>.000001){
    vec3 refl=L/F;float Y=dot(refl,vec3(.2126,.7152,.0722));
    float gain=f10Gain/(1.+.42*max(0.,Y-.32)*max(0.,f10Gain-1.));
    rsp1MeanL=mix(refl*gain,waterColor,f10Scatter);rsp1MeanF=clamp(F/covered,0.,1.);
    // When reflection directions leave the native target we have no reliable
    // radiance estimate. Keep conservative original support; no edge smear.
    rsp1Blend=farField*smoothstep(.45,.86,conf);
   }
  }
 }
 float theta = max( dot( eyeDirection, surfaceNormal ), 0.0 );`);
 s=once(s,'float reflectance = 0.02 + 0.98 * ( oneMinusTheta2 * oneMinusTheta2 * oneMinusTheta );',`float reflectance = 0.02 + 0.98 * ( oneMinusTheta2 * oneMinusTheta2 * oneMinusTheta );
 if(rsp1Blend>.00001){float newF=mix(reflectance,rsp1MeanF,rsp1Blend);reflectionSample=mix(reflectionSample*reflectance,rsp1MeanL*rsp1MeanF,rsp1Blend)/max(newF,.000001);reflectance=newF;}`);
 const a={rsp1Projection:{value:0},rsp1Calm:{value:0}};Object.assign(u,a);m.fragmentShader=s;m.needsUpdate=true;let disposed=false;
 function owns(){if(disposed||m.fragmentShader!==s||water.material!==m||water.geometry!==geom||water.onBeforeRender!==hook||u.mirrorSampler.value!==mirror||u.textureMatrix.value!==texMatrix)throw Error('RSP1 source ownership changed');}
 function set({projection=false,calm=false}={}){owns();a.rsp1Projection.value=projection?1:0;a.rsp1Calm.value=calm?1:0;return audit();}
 function audit(){return {projection:a.rsp1Projection.value===1,calm:a.rsp1Calm.value===1,active:u.f10Enabled.value>.5&&(a.rsp1Projection.value+a.rsp1Calm.value)>0,originalReflectionTarget:u.mirrorSampler.value===mirror,originalGeometry:water.geometry===geom,originalOnBeforeRender:water.onBeforeRender===hook,calmSlopeFactor:CALM_FACTOR,additionalPasses:0,additionalTextures:0,maximumAdditionalReflectionTaps:5,localWakeUntouched:true,scope:'Dusk ambient-only distant angular projection using actual color-only planar reflection; no finite-depth/visibility/multiple-scatter claim.'};}
 function dispose(){owns();m.fragmentShader=original;for(const k of Object.keys(a))delete u[k];m.needsUpdate=true;disposed=true;}
 return {set,audit,dispose};
}
