// Night-only appearance candidate: the actual previous planar reflection
// underrepresents broad city radiance and produces overly parallel ripples.
// Preserve real scene geometry and original day/dusk. No photographic
// texture on water, no fabricated city light map or recovered HDR claim.
export function applyRiverReflV4(water,{gain=2.7}={}){
 const m=water.material;m.uniforms.riverV4Phase={value:0};m.uniforms.riverV4Gain={value:gain};
 m.fragmentShader=m.fragmentShader
 .replace('uniform float alpha,riverOvercast;','uniform float alpha,riverOvercast,riverV4Phase,riverV4Gain;')
 .replace('sqrt(9.81*k)*time','sqrt(9.81*k+7.3e-5*k*k*k*riverV4Phase)*time')
 .replace('return z*2.3*envelope;',`
  if(riverV4Phase>.5){
   // A broader spreading directional capillary/gravity spectrum; slope
   // waves retain physical phase and world position. Add short cross-current
   // components to break long repetitive horizontal crests.
   vec2 crossZ=vec2(0.);
   crossZ+=waveSlope(q,vec2(.13,.99),1.63,.042,3.8);
   crossZ+=waveSlope(q,vec2(.43,-.90),1.03,.044,2.1);
   crossZ+=waveSlope(q,vec2(-.37,.93),.76,.040,5.6);
   crossZ+=waveSlope(q,vec2(.22,-.98),.53,.036,4.0);
   crossZ+=waveSlope(q,vec2(.67,.74),.38,.034,1.5);
   crossZ+=waveSlope(q,vec2(.09,.99),.27,.030,.7);
   crossZ+=waveSlope(q,vec2(-.61,.79),.19,.023,4.9);
   crossZ+=waveSlope(q,vec2(.15,-.99),.12,.017,2.3);
   z=z*.84+crossZ*1.05;
  }
  return z*2.3*envelope;`)
 .replace('vec2 distortion = -normalTilt * (.024+invDistance*.36)*vec2(1.05,1.47)*distortionScale;',`
  vec2 distortion = -normalTilt*(.024+invDistance*.36)*mix(vec2(1.05,1.47),vec2(1.38,1.38),riverV4Phase)*distortionScale;`)
 .replace('reflectionSample=mix(reflectionSample,waterColor,mix(.10,.36,riverOvercast));',`
  reflectionSample=mix(reflectionSample,waterColor,mix(.10,.36,riverOvercast));
  // Existing city's additive light and mirrored environment are too dark
  // relative to the 2026 source; compensate the true reflection buffer,
  // not a screen overlay. Keep weak glints, compress extreme bright streaks.
  if(riverV4Phase>.5){
    float Y=dot(reflectionSample,vec3(.2126,.7152,.0722));
    float g=riverV4Gain/(1.+.65*max(0.,Y-.30));
    reflectionSample*=g;
  }`);
 if(!m.fragmentShader.includes('riverV4Gain')||!m.fragmentShader.includes('crossZ'))throw Error('River V4 requires chop/atmosphere water baseline');
 return {setMode(mode){m.uniforms.riverV4Phase.value=mode==='night'?1:0;},audit(){return {phase:m.uniforms.riverV4Phase.value,gain:m.uniforms.riverV4Gain.value,scope:'Modeled reflection energy compensation and directional short-wave spreading, not surveyed wave or absolute light intensity.'}}};
}
