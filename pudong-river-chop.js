// Alternate actual planar-reflection water: irregular directionally mixed
// gravity/capillary wave spectrum with world-space group modulation and
// pixel footprint filtering. No screen-space photo overlay, no noise color
// layer. Candidate informed by actual 2026 river photographs, not a tide
// or measured wave spectrum.
export function applyRiverChop(water){
 const mat=water.material;
 mat.fragmentShader=mat.fragmentShader
 .replace('vec2 riverSlope(vec2 p){',`float chopHash(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
 float chopNoise(vec2 p){
   vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);
   return mix(mix(chopHash(i),chopHash(i+vec2(1.,0.)),f.x),mix(chopHash(i+vec2(0.,1.)),chopHash(i+1.),f.x),f.y);
 }
 vec2 riverSlopePrior(vec2 p){`)
 .replace('return q*2.35;',`return q*2.35;
 }
 vec2 riverSlope(vec2 p){
   // Slowly traveling wave groups locally rotate and change phase. This
   // breaks the artificial almost-parallel, station-wide wave repetition
   // while retaining a real world-space directional wave normal.
   vec2 warp=vec2(chopNoise(p*.061+vec2(time*.013,9.3)),chopNoise(p*.048+vec2(3.2,-time*.017)));
   vec2 q=p+(warp-.5)*2.1;
   float envelope=.61+.73*chopNoise(p*.105+vec2(-time*.021,time*.018));
   vec2 z=vec2(0.);
   z+=waveSlope(q,vec2(.94,.34),7.3,.030,2.1);
   z+=waveSlope(q,vec2(.78,-.62),5.2,.042,4.7);
   z+=waveSlope(q,vec2(.97,-.24),3.7,.046,1.3);
   z+=waveSlope(q,vec2(.55,.83),2.6,.049,4.5);
   z+=waveSlope(q,vec2(.96,.28),1.85,.069,.6);
   z+=waveSlope(q,vec2(.91,-.41),1.22,.058,3.8);
   z+=waveSlope(q,vec2(.54,-.84),.84,.045,2.7);
   z+=waveSlope(q,vec2(.96,.28),.57,.049,1.2);
   z+=waveSlope(q,vec2(.80,.60),.39,.033,4.9);
   z+=waveSlope(q,vec2(.99,-.11),.25,.027,2.4);
   z+=waveSlope(q,vec2(.21,.98),.17,.019,3.4);
   z+=waveSlope(q,vec2(.84,-.54),.105,.013,1.1);
   z+=waveSlope(q,vec2(.63,.77),.068,.010,5.1);
   return z*2.3*envelope;`)
 .replace('vec2 distortion = -normalTilt * ( .018 + invDistance*.42 ) * vec2(.86,1.7)*distortionScale;',`vec2 distortion = -normalTilt * (.024+invDistance*.36)*vec2(1.05,1.47)*distortionScale;`)
 .replace('vec2 lobe=vec2(.0049,.024);',`float groupRough=chopNoise(worldPosition.xz*.19+vec2(time*.031,-time*.022));
vec2 lobe=vec2(.0038,.017)*(0.8+.65*groupRough);`)
 .replace('reflectionSample+=.09*texture2D(mirrorSampler,refUV+vec2(0.,.032)).rgb;',`reflectionSample+=.09*texture2D(mirrorSampler,refUV+vec2(.0012,.024)).rgb;`)
 .replace('reflectionSample=mix(reflectionSample,waterColor,mix(.075,.48,riverOvercast));',`reflectionSample=mix(reflectionSample,waterColor,mix(.10,.36,riverOvercast));`);
 if(!mat.fragmentShader.includes('riverSlopePrior')||!mat.fragmentShader.includes('groupRough'))throw Error('River chop requires directional-water baseline shader');
}
