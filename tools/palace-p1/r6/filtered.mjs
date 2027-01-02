import {LinearMipmapNearestFilter} from 'three'
import {riverTrial} from './current.mjs'
// Install before first render, so WebGL allocates the reflection pyramid.
export function filtered(water,{benchmark=false}={}){
 const m=water.material, mirror=m.uniforms.mirrorSampler.value
 if(mirror.image.width!==1024||mirror.image.height!==512||!mirror.isRenderTargetTexture||mirror.generateMipmaps||!mirror.mipmapsAutoUpdate)throw Error('Unexpected R6 mirror')
 const power=riverTrial(water)
 mirror.generateMipmaps=true
 mirror.minFilter=LinearMipmapNearestFilter
 const pre=m.fragmentShader
 const start=pre.indexOf('// Integrate a small elliptical'),end=pre.indexOf('// Missing directions')
 if(start<0||end<start||!pre.includes('i<23;'))throw Error('Expected pinned R5')
 // Force original lookups to level zero. Only the new directional lobe gets a coarser footprint.
 const linear=s=>s.replaceAll('texture2D(mirrorSampler,','mirrorBase(mirrorSampler,')
 const base='vec4 mirrorBase(sampler2D tex,vec2 uv){return textureLod(tex,uv,0.);}\n'
 const lower=linear(pre.slice(0,start))+
  'vec3 radiance=textureLod(mirrorSampler,uv,2.).rgb;\n'+pre.slice(end)
 m.fragmentShader=base+lower
 m.needsUpdate=true
 if(benchmark){
  const cheap=m.fragmentShader,full=base+linear(pre)
  return {power,cheap,full,select(q){const target=q===1?cheap:full;if(target!==m.fragmentShader){m.fragmentShader=target;m.needsUpdate=true}}}
 }
 return power
}
