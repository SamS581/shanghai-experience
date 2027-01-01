import * as T from 'three'
import maps from './assets/maps.js'
const loader=new T.TextureLoader()
const loaded={}
export const surfacesReady=Promise.all(Object.entries(maps).map(async([key,url])=>{
 const tex=await loader.loadAsync(url)
 tex.wrapS=tex.wrapT=T.RepeatWrapping
 tex.anisotropy=4
 if(key.endsWith('_Diffuse'))tex.colorSpace=T.SRGBColorSpace
 loaded[key]=tex
}))
// A single instanced unit cube is scaled into differently sized panels.
// Keep upright textures on vertical faces and world-locked seams on the road.
export function surface(name,metres,color,strength,ground=false){
 const m=new T.MeshStandardMaterial({color,map:loaded[name+'_Diffuse'],
  roughnessMap:loaded[name+'_Rough'],normalMap:loaded[name+'_nor_gl'],
  normalScale:new T.Vector2(strength,strength)})
 m.onBeforeCompile=shader=>{
  shader.uniforms.metres={value:metres}
  shader.uniforms.isPaving={value:ground}
  shader.vertexShader='uniform float metres;uniform bool isPaving;\n'+shader.vertexShader.replace('#include <uv_vertex>',`
  #include <uv_vertex>
  vec3 size=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));
  vec3 p=(instanceMatrix*vec4(position,1.)).xyz;
  vec2 panel=abs(normal.x)>.5 ? size.zy : size.xy;
  vec2 metric=(uv-.5)*panel+vec2(dot(instanceMatrix[3].xz,instanceMatrix[0].xz/size.x),instanceMatrix[3].y);
  if(abs(normal.y)>.5)metric=p.xz*vec2(1.,-1.);
  if(isPaving && abs(normal.y)<.5)metric=(uv-.5)*panel;
  vMapUv=metric/metres;
  vNormalMapUv=vMapUv;
  vRoughnessMapUv=vMapUv;
  `)
 }
 return m
}
