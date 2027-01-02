import * as T from 'three'
import {HDRLoader} from 'three/addons/loaders/HDRLoader.js'
import sources from './assets/skies.json' with {type:'json'}

// Rotate all probes to a common world azimuth before filtering. The compact
// solar core is supplied separately by the shadowed light, not counted twice.
export async function atmosphere(renderer,scene){
 const hdr=new HDRLoader().setDataType(T.FloatType)
 const order=[0,2,1,3].map(index=>sources[index])
 const maps=await Promise.all(order.map(s=>hdr.loadAsync('./assets/hdri/'+s.name+'.hdr')))
 const pm=new T.PMREMGenerator(renderer)
 const zenith=[1.25,.40,.46,.32]
 const balance=[[1,1,1],[1.18,.82,.66],[.76,.81,1],[.22,.48,1.25]]
 const az=Math.atan2(.56,.83)
 const probes=maps.map((map,i)=>{
  const {width,height,data}=map.image
  const shift=Math.round((order[i].brightPixel?.[0]??512)-width*(.5+az/(2*Math.PI)))
  const texels=new Uint16Array(data.length)
  for(let y=0;y<height;y++)for(let x=0;x<width;x++){
   // Exclude unrelated ground, floodlights and buildings from the night probe.
   const k=4*(Math.min(y,i===3?211:height-1)*width+(x+shift+width)%width)
   const j=4*(y*width+x)
   const scale=zenith[i]*Math.min(1,8/Math.max(.001,data[k],data[k+1],data[k+2]))
   for(let c=0;c<3;c++)texels[j+c]=T.DataUtils.toHalfFloat(data[k+c]*scale*balance[i][c]*(i===3&&y>=256 ? .18 : 1))
   texels[j+3]=T.DataUtils.toHalfFloat(1)
  }
  map.image.data=texels;map.type=T.HalfFloatType;map.mapping=T.EquirectangularReflectionMapping
  map.wrapS=T.RepeatWrapping;map.needsUpdate=true
  return pm.fromEquirectangular(map)
 })
 pm.dispose()
 const secondary={value:probes[1].texture}
 scene.environment=probes[0].texture
 const make=()=>({a:{value:null},b:{value:null},f:{value:0}})
 const sky=make()
 const read='uniform sampler2D a,b; uniform float f; vec3 radiance(vec2 uv){return mix(texture2D(a,uv).rgb,texture2D(b,uv).rgb,f);}'
 const horizon=scene.fog.color,urban={value:0},urbanZenith={value:new T.Color(0x3e3732)}
 const dome=new T.Mesh(new T.SphereGeometry(1,48,24),new T.ShaderMaterial({
  side:T.BackSide,depthWrite:false,uniforms:{...sky,horizon:{value:horizon},urban,urbanZenith},
  vertexShader:'varying vec3 d; void main(){d=position;gl_Position=(projectionMatrix*vec4(mat3(viewMatrix)*d,1.)).xyww;}',
  fragmentShader:read+` varying vec3 d; uniform vec3 horizon,urbanZenith; uniform float urban;
  void main(){vec3 r=normalize(d);vec2 uv=vec2(atan(r.z,r.x)*0.15915494+.5,asin(max(r.y,0.))*0.31830989+.5);
  vec3 skyRGB=radiance(uv);
  if(urban>0.0001){
   // Urban winter night sky: retain low-frequency clouds from CC0 HDRI,
   // suppress isolated stars and desaturate city-light scattering. The
   // observed warm-gray photo patches are qualitative color references,
   // not pixel textures or calibrated absolute radiance measurements.
   vec3 low=skyRGB*.2;
   low+=(radiance(uv+vec2(.012,0.))+radiance(uv-vec2(.012,0.))+radiance(uv+vec2(0.,.012))+radiance(uv-vec2(0.,.012)))*.2;
   float cloud=clamp(dot(low,vec3(.2126,.7152,.0722)),0.,.22);
   float gradient=mix(1.15,.62,pow(max(r.y,0.),.65));
   vec3 polluted=urbanZenith*gradient*(.80+.35*cloud/.22);
   skyRGB=mix(skyRGB,polluted,urban);
  }
  gl_FragColor=vec4(mix(horizon,skyRGB,smoothstep(-.015,.10,r.y)),1.);}`
 }))
 dome.raycast=()=>{};dome.frustumCulled=false;dome.renderOrder=-500;scene.add(dome)
 let last=-1
 return {
  patch(shader){
   shader.uniforms.skySecondary=secondary
   shader.uniforms.skyMix=sky.f
   const chunk=T.ShaderChunk.envmap_physical_pars_fragment.replaceAll('textureLod( envMap,','sampleHorizon(')
   shader.fragmentShader=shader.fragmentShader.replace('#include <envmap_physical_pars_fragment>',`
    #ifdef ENVMAP_TYPE_PMREM
    uniform samplerCube skySecondary;
    uniform float skyMix;
    vec4 sampleHorizon(vec3 dir,float level){
     return mix(textureLod(envMap,dir,level),textureLod(skySecondary,dir,level),skyMix);
    }
    #endif
    ${chunk}`)
  },
  update(light,metricUrban=false){
   urban.value=metricUrban?T.MathUtils.smoothstep(light,2.4,4):0;
   const k=Math.min(3,light<=2?light:2+(light-2)*.5)
   if(last===k)return
   const i=Math.floor(k),j=Math.min(i+1,3)
   sky.a.value=maps[i];sky.b.value=maps[j]
   scene.environment=probes[i].texture;secondary.value=probes[j].texture
   sky.f.value=k-i
   last=k
  },
  dispose(){
   scene.remove(dome);scene.environment=null
   for(const r of [...maps,...probes,dome.geometry,dome.material])r.dispose()
  }
 }
}
