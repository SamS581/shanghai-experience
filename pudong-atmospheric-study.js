// Optional appearance studies. Sky fit from angular LDR observations, not HDRI.
// Water: a physically timed directional slope spectrum with footprint filtering;
// the actual scene is reflected through the original planar reflection camera.
import * as T from 'three';
import skyFit from './reference/pudong-night-sky-fit.json';
export function applyObservedSky(sky){
 const u=sky.material.uniforms;
 u.skyStudy={value:0};u.skyFitCoeff={value:skyFit.coeff.map(row=>new T.Vector3(...row))};
 u.skyFitOffset={value:new T.Vector3(...skyFit.source3ExposureOffset)};u.skyCloudAmp={value:skyFit.cloudAmplitude};
 sky.material.fragmentShader=sky.material.fragmentShader
 .replace('uniform float day;','uniform float day,skyStudy,skyCloudAmp;uniform vec3 skyFitCoeff[7],skyFitOffset;')
 .replace('void main(){','float cloudHash(vec2 q){return fract(sin(dot(q,vec2(102.1,317.7)))*43758.5453);}float cloudNoise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(cloudHash(i),cloudHash(i+vec2(1.,0.)),f.x),mix(cloudHash(i+vec2(0.,1.)),cloudHash(i+1.),f.x),f.y);}\nvoid main(){')
 .replace('gl_FragColor=vec4(c,1.);',`
 if(skyStudy>.0){
   float a=atan(-d.x,-d.z),h=clamp(asin(max(0.,d.y)),.04,.77);
   vec3 base=skyFitCoeff[0]+skyFitCoeff[1]*h+skyFitCoeff[2]*h*h+skyFitCoeff[3]*sin(a)+skyFitCoeff[4]*cos(a)+skyFitCoeff[5]*h*sin(a)+skyFitCoeff[6]*h*cos(a)+skyFitOffset;
   // Cloud field lives on a planar layer, not a camera-space photo or sprite.
   // Source #3 residual amplitude sets appearance contrast, not exact cloud locations.
   vec2 xy=d.xz/max(.13,d.y)*.66;
   float n=cloudNoise(xy)*.58+cloudNoise(xy*2.13+vec2(7.,4.))*.29+cloudNoise(xy*4.29+vec2(11.,-2.))*.13;
   float cloud=(smoothstep(.26,.76,n)-.5)*skyCloudAmp*2.1;
   float cloudFade=smoothstep(.04,.25,d.y);
   vec3 observed=clamp(base+cloud*cloudFade*vec3(1.,1.02,1.08),vec3(.009),vec3(.35));
   c=mix(c,observed,skyStudy);
 }
 gl_FragColor=vec4(c,1.);`);
}
export function applyDirectionalWater(water){
 const mat=water.material;mat.uniforms.riverOvercast={value:0};
 mat.fragmentShader=mat.fragmentShader
 .replace('uniform float alpha;','uniform float alpha,riverOvercast;')
 .replace('void main() {',`vec2 waveSlope(vec2 p,vec2 direction,float wavelength,float steepness,float phase){
   vec2 dir=normalize(direction);float k=6.28318530718/wavelength;
   float a=k*dot(p,dir)-sqrt(9.81*k)*time+phase;
   float foot=max(abs(dFdx(a)),abs(dFdy(a)));
   // Derivative footprint filtering preserves continuous distant reflection
   // streaks; avoid aliasing into checkerboards or caustic-like noise.
   float footprintWeight=exp(-.10*foot*foot);
   return dir*(steepness*cos(a)*footprintWeight);
 }
 vec2 riverSlope(vec2 p){
   vec2 q=vec2(0.);
   q+=waveSlope(p,vec2(.98,.16),5.40,.035,3.2);
   q+=waveSlope(p,vec2(.91,-.41),3.70,.052,1.9);
   q+=waveSlope(p,vec2(1.,.20),2.40,.082,.37);
   q+=waveSlope(p,vec2(.92,-.38),1.25,.056,3.8);
   q+=waveSlope(p,vec2(1.,.05),.72,.048,1.1);
   q+=waveSlope(p,vec2(.85,.51),.48,.036,4.7);
   q+=waveSlope(p,vec2(.93,-.33),.30,.025,2.1);
   q+=waveSlope(p,vec2(.45,.89),.19,.018,5.1);
   q+=waveSlope(p,vec2(.99,-.13),.105,.014,2.9);
   q+=waveSlope(p,vec2(-.2,.98),.10,.009,1.7);
   return q*2.35;
 }
 void main(){`)
 .replace('vec3 surfaceNormal = normalize( noise.xzy * vec3( 1.5, 1.0, 1.5 ) );',`vec2 slope=riverSlope(worldPosition.xz);vec3 surfaceNormal=normalize(vec3(-slope.x,1.,-slope.y));`)
 .replace('vec2 distortion = - normalTilt * ( 0.001 + invDistance ) * distortionScale;',`vec2 distortion = -normalTilt * ( .018 + invDistance*.42 ) * vec2(.86,1.7)*distortionScale;`)
 .replace('vec3 reflectionSample=texture2D(mirrorSampler,refUV).rgb*.40;',`vec2 lobe=vec2(.0049,.024);
vec3 reflectionSample=texture2D(mirrorSampler,refUV).rgb*.21;
reflectionSample+=.13*(texture2D(mirrorSampler,refUV+vec2(lobe.x,0.)).rgb+texture2D(mirrorSampler,refUV-vec2(lobe.x,0.)).rgb);
reflectionSample+=.14*(texture2D(mirrorSampler,refUV+vec2(0.,lobe.y*.45)).rgb+texture2D(mirrorSampler,refUV-vec2(0.,lobe.y*.45)).rgb);
reflectionSample+=.08*(texture2D(mirrorSampler,refUV+lobe*vec2(.65,1.)).rgb+texture2D(mirrorSampler,refUV-lobe*vec2(.65,1.)).rgb);`)
 .replace('reflectionSample+=.15*(texture2D(mirrorSampler,refUV+vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV-vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV+vec2(0.,.0028)).rgb+texture2D(mirrorSampler,refUV-vec2(0.,.0028)).rgb);','reflectionSample+=.09*texture2D(mirrorSampler,refUV+vec2(0.,.032)).rgb;')
 .replace('reflectionSample=mix(reflectionSample,waterColor,.09);',`reflectionSample=mix(reflectionSample,waterColor,mix(.075,.48,riverOvercast));`);
}
