import * as T from 'three';
import model from './reference/observed-bluehour-v29.json' with {type:'json'};
// Numeric LDR fit. Not an HDR radiance reconstruction. For the composer,
// invert its exact ACES transform so source-display sky is not tonemapped twice.
export function attachObservedBluehourV29(sky,{composer=true,exposure=1.08}={}){
 const m=sky.material,u=m.uniforms;
 u.observedBluehour29={value:0};u.observedBluehour29Coeff={value:model.coeffRGB.map(c=>new T.Vector3(...c))};u.observedBluehour29Exposure={value:exposure};u.observedBluehour29Composer={value:composer?1:0};
 const declarations=`
 uniform float observedBluehour29,observedBluehour29Exposure,observedBluehour29Composer;
 uniform vec3 observedBluehour29Coeff[16];
 vec3 v29SRGBToLinear(vec3 t){
  return mix(t/12.92,pow((t+.055)/1.055,vec3(2.4)),step(vec3(.04045),t));
 }
 vec3 v29InvertACES(vec3 c){
  const mat3 inM=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));
  const mat3 outM=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602));
  vec3 y=clamp(inverse(outM)*c,vec3(0.),vec3(.975));
  vec3 a=1.-.983729*y,b=.0245786-.4329510*y,z=-.000090537-.238081*y;
  vec3 x=(-b+sqrt(max(vec3(0.),b*b-4.*a*z)))/(2.*a);
  return max(vec3(0.),inverse(inM)*x*.6/observedBluehour29Exposure);
 }
 vec3 v29Sky(vec3 d){
  float az=atan(-d.x,d.z),x=1.-max(d.y,.06975647),p=pow(max(0.,x),2.5);
  vec3 c=observedBluehour29Coeff[0]+x*(observedBluehour29Coeff[1]+x*(observedBluehour29Coeff[2]+x*observedBluehour29Coeff[3]));
  for(int k=1;k<=3;k++){
   float a=float(k)*az; int i=4+2*(k-1);
   c+=x*(cos(a)*observedBluehour29Coeff[i]+sin(a)*observedBluehour29Coeff[i+1]);
   c+=p*(cos(a)*observedBluehour29Coeff[i+6]+sin(a)*observedBluehour29Coeff[i+7]);
  }
  c=v29SRGBToLinear(clamp(c/255.,0.,.985));
  return observedBluehour29Composer>0.5?v29InvertACES(c):c;
 }`;
 const before=m.fragmentShader;
 m.fragmentShader=before.replace('varying vec3 v;','varying vec3 v;'+declarations).replace('gl_FragColor=vec4(c,1.);','if(observedBluehour29>0.5)c=v29Sky(d);gl_FragColor=vec4(c,1.);');
 if(!m.fragmentShader.includes('if(observedBluehour29>0.5)c=v29Sky(d)')||!m.fragmentShader.includes('uniform float observedBluehour29,'))throw Error('Observed sky shader insertion failed');
 m.needsUpdate=true;
 return {setMode(mode,e=exposure){u.observedBluehour29.value=mode==='dusk'?1:0;u.observedBluehour29Exposure.value=e;},audit(){return {active:u.observedBluehour29.value===1,bins:model.fitAngularSamples,composer:u.observedBluehour29Composer.value===1,displayCalibration:true,skyWeather:'clear/partly clear dusk, optional',radiometric:false}}};
}
