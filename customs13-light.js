// Local analytic facade illumination; full night reference gives placement, not photometry.
export function customsLight(group){
 const intensity={value:0}
 for(const o of group.children){
  const mat=o.material,tag=mat.userData.heritageMaterial
  if(!['C13','C14'].includes(tag))continue
  const prior=mat.onBeforeCompile,key=mat.customProgramCacheKey()
  mat.onBeforeCompile=function(shader){
   prior.call(this,shader)
   shader.uniforms.c13Power=intensity
   shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 c13World;')
    .replace('#include <project_vertex>','#include <project_vertex>\nc13World=(modelMatrix*vec4(transformed,1.)).xyz;')
   shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 c13World;uniform float c13Power;')
    .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
      vec3 norm13=normalize(inverseTransformDirection(normal,viewMatrix));
      float up13=max(0.,dot(norm13,normalize(vec3(-.62,-.91,.18))));
      float fill13=max(0.,dot(norm13,normalize(vec3(-.40,-.61,-.60))));
      float y13=c13World.y;
      float horizontal13=abs((c13World.z+571.83)*.9935+(c13World.x-67.035)*.114);
      float channels13=.65+.35*cos(6.283185*(horizontal13-2.16)/4.31);
      float foot13=exp(-abs(y13-10.)*.19)+1.4*exp(-abs(y13-15.)*.11)*channels13;
      float roof13=.83*exp(-abs(y13-36.)*.38)+.62*exp(-abs(y13-44.)*.48)+1.1*exp(-abs(y13-52.)*.39)+.85*exp(-abs(y13-60.)*.85);
      float bands13=${tag==='C14'?'.32+.88*exp(-abs(y13-5.)*.14)+.33*exp(-abs(y13-21.)*.17)':'.29+1.41*foot13+1.67*roof13'};
      float direct13=(.088+.89*up13+.32*fill13)*bands13;
      reflectedLight.indirectDiffuse+=diffuseColor.rgb*vec3(1.,.594,.27)*(c13Power*direct13*RECIPROCAL_PI);
    `)
  }
  mat.customProgramCacheKey=()=>key+'-river13-'+tag
  mat.needsUpdate=true
 }
 return mode=>{
  intensity.value=mode==='day'?0:mode==='dusk'?2.15:3.32
  group.userData.setCustomsMode?.(mode)
 }
}
