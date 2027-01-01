// Source-observed distribution only. Analytic irradiance on masonry, in the fixed EN frame.
export function bankWash(group){
 const strength={value:0}
 for(const mesh of group.children){
  const mat=mesh.material,tag=mat.userData.heritageMaterial
  if(!['hsbcStone','hsbcRecess','customsStone','customsFrieze'].includes(tag))continue
  const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  const k=tag==='hsbcRecess'?.39:1
  mat.onBeforeCompile=function(s){
   prior.call(this,s)
   s.uniforms.bank12Intensity=strength
   s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 bank12XYZ;')
    .replace('#include <project_vertex>','#include <project_vertex>\nbank12XYZ=(modelMatrix*vec4(transformed,1.)).xyz;')
   s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 bank12XYZ;uniform float bank12Intensity;')
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
    vec3 n12=normalize(inverseTransformDirection(normal,viewMatrix));
    float south=-452.59435-bank12XYZ.z;
    float east=12.550708-bank12XYZ.x;
    float along=(south-184.24475)*.99225+(east+55.24353)*.12423;
    float isBank=smoothstep(146.4,149.1,south);
    float y12=bank12XYZ.y+3.805*isBank;
    float bounded=smoothstep(98.,104.,south)*(1.-smoothstep(234.,238.,south));
    float front=max(0.,dot(n12,normalize(vec3(-.92,-.65,.12))));
    float side=max(0.,dot(n12,normalize(vec3(-.72,-.72,-.44))));
    float facing=.125+.84*front+.17*side;
    float podium=.52+.63*exp(-abs(y12-9.)*.106)+.32*exp(-abs(y12-23.3)*.53);
    float upper=.48+.57*exp(-abs(y12-34.)*.21)+.48*exp(-abs(y12-40.)*.49);
    float profile=mix(podium,upper,smoothstep(28.,30.,y12));
    float flank=.52+.48*exp(-pow(abs(abs(along)-21.)/11.,2.));
    float cadence=1.+.14*cos(along*1.7)*exp(-abs(y12-10.)*.23);
    float beam=mix(1.,flank*cadence,1.-smoothstep(27.,31.,y12));
    float portico=(1.-smoothstep(8.,10.2,abs(along)))*smoothstep(8.,10.,y12)*(1.-smoothstep(21.,23.,y12));
    beam+=portico*.84;
    float clock12=.60+.50*exp(-abs(y12-10.)*.096)+.63*exp(-abs(y12-34.)*.29)+.41*smoothstep(40.,48.,y12);
    float result12=mix(clock12,profile*beam,isBank);
    reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.62,.285)*(bank12Intensity*bounded*facing*result12*RECIPROCAL_PI*${k.toFixed(2)});
    `)
  }
  mat.customProgramCacheKey=()=>key+'-bankwash-'+tag
  mat.needsUpdate=true
 }
 return mode=>{strength.value=mode==='day'?0:mode==='dusk'?2.14:4.05}
}
