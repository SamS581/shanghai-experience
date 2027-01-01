// Standalone diagnostic of the private, source-derived metric model. Not a tour chapter.
import * as T from 'three'
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js'
import {MeshoptDecoder} from 'three/examples/jsm/libs/meshopt_decoder.module.js'
import {Water} from 'three/examples/jsm/objects/Water.js'
import {bundFrame as b,toWorld} from './bund-frame.js'
import {nightMaterial,nightPalette} from './pudong-night-materials.js'
const params=new URLSearchParams(location.search);const contextVariant=params.has('context')||window.PUDONG_CONTEXT_TRIAL===true;
const r=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});r.setSize(innerWidth,innerHeight);r.setPixelRatio(1);r.toneMapping=T.ACESFilmicToneMapping;r.toneMappingExposure=1.05;document.body.appendChild(r.domElement)
const scene=new T.Scene(),camera=new T.PerspectiveCamera(42,innerWidth/innerHeight,.08,18000)
// Directional gradients sampled from the owner's previously rendered CP1424 sky.
// This is an appearance match to that study, not measured sky radiance.
const sky=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{low:{value:new T.Color()},mid:{value:new T.Color()},zenith:{value:new T.Color()},right:{value:new T.Color()},day:{value:1}},vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;uniform vec3 low,mid,zenith,right;uniform float day;void main(){vec3 d=normalize(v);float e=clamp(asin(max(0.,d.y))/.55,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.42,e));c=mix(c,zenith,smoothstep(.35,1.,e));float az=atan(-d.x,d.z);float k=smoothstep(.55,2.1,az);c=mix(c,right,k*day*.75);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }));scene.add(sky)
const sun=new T.DirectionalLight(0xffe6cf,1.8);scene.add(sun)
const hemi=new T.HemisphereLight(0xc8dfff,0x64605a,2.1);scene.add(hemi)
scene.fog=new T.FogExp2(0x9eb7c9,.00025)
// SwiftShader produced black PBR surfaces from a Sky-derived PMREM. Use lights until a validated envmap is available.
const normalData=new Uint8Array(256*256*4);for(let y=0;y<256;y++)for(let x=0;x<256;x++){const u=x/256*2*Math.PI,v=y/256*2*Math.PI;const dx=.25*Math.sin(11*u+3*v)+.19*Math.sin(19*u-7*v)+.1*Math.cos(23*u+17*v),dy=.16*Math.cos(5*u+13*v)+.2*Math.sin(10*v-7*u);const k=(y*256+x)*4;normalData.set([127+dx*120,127+dy*120,245,255],k)}
const n=new T.DataTexture(normalData,256,256);n.wrapS=n.wrapT=T.RepeatWrapping;n.minFilter=T.LinearFilter;n.magFilter=T.LinearFilter;n.needsUpdate=true
const water=new Water(new T.PlaneGeometry(6500,6500),{textureWidth:1024,textureHeight:512,waterNormals:n,waterColor:0x283a3a,distortionScale:2.1,sunDirection:new T.Vector3(-.2,.3,.9),fog:true});water.position.set(-600,-3.63,-500);water.rotation.x=-Math.PI/2;scene.add(water)
// Spread the specular lobe slightly; damp mirror-perfect city reflections in turbid water.
water.material.fragmentShader=water.material.fragmentShader.replace('vec3 reflectionSample = vec3( texture2D( mirrorSampler, mirrorCoord.xy / mirrorCoord.w + distortion ) );',`vec2 refUV=mirrorCoord.xy/mirrorCoord.w+distortion;
vec3 reflectionSample=texture2D(mirrorSampler,refUV).rgb*.40;
reflectionSample+=.15*(texture2D(mirrorSampler,refUV+vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV-vec2(.0016,0.)).rgb+texture2D(mirrorSampler,refUV+vec2(0.,.0028)).rgb+texture2D(mirrorSampler,refUV-vec2(0.,.0028)).rgb);
reflectionSample=mix(reflectionSample,waterColor,.23);`);
water.material.uniforms.size.value=contextVariant?6.0:2.3;
if(contextVariant){water.material.fragmentShader=water.material.fragmentShader.replace('8907.0','631.0').replace('9803.0','711.0');water.material.uniforms.distortionScale.value=1.15;}
const asset=new URLSearchParams(location.search).has('meshopt')?'pudong-CP1424-web-meshopt.glb':'pudong-CP1424-web-candidate.glb';
const g=await new GLTFLoader().setMeshoptDecoder(MeshoptDecoder).loadAsync(window.PUDONG_PRIVATE_GLB_URL||'./private-assets/'+asset);const group=g.scene;group.rotation.y=Math.PI;group.position.set(b.frame.anchorEN[0],1.97,b.frame.anchorEN[1]-320);scene.add(group)
// Inferred distant context only: make previously flat backup faces legible, with
// restrained floor/bay structure based on metre-space rather than stretched photos.
// This does not claim surveyed fenestration. Source-observed materials stay unchanged.
function contextMaterial(m){
  m.onBeforeCompile=shader=>{
    shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vContextWorld;varying vec3 vContextNormal;').replace('#include <project_vertex>','#include <project_vertex>\nvContextWorld=(modelMatrix*vec4(transformed,1.)).xyz;vContextNormal=normalize(mat3(modelMatrix)*normal);');
    shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vContextWorld;varying vec3 vContextNormal;float chash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }').replace('#include <color_fragment>',`#include <color_fragment>
      vec3 an=abs(normalize(vContextNormal));float h=an.x>an.z?vContextWorld.z:vContextWorld.x;
      vec2 uv=vec2(h/2.5,vContextWorld.y/3.65);vec2 f=fract(uv),q=floor(uv);float rnd=chash(q);
      float wx=smoothstep(.13-fwidth(uv.x),.13+fwidth(uv.x),f.x)*(1.-smoothstep(.88-fwidth(uv.x),.88+fwidth(uv.x),f.x));
      float wy=smoothstep(.17-fwidth(uv.y),.17+fwidth(uv.y),f.y)*(1.-smoothstep(.77-fwidth(uv.y),.77+fwidth(uv.y),f.y));
      float glazing=wx*wy*(1.-smoothstep(.72,.93,an.y));
      float field=chash(floor(vContextWorld.xz/30.));
      vec3 wall=mix(vec3(.085,.102,.107),vec3(.20,.20,.184),field);vec3 glass=mix(vec3(.035,.058,.075),vec3(.10,.145,.17),rnd);
      diffuseColor.rgb=mix(wall,glass,glazing);`);
  };m.customProgramCacheKey=()=> 'inferred-context-grid-v1';m.needsUpdate=true;
}
let citiPanel=null;if(params.has('citiface')||window.PUDONG_CITI_ATLAS_URL){citiPanel=await new T.TextureLoader().loadAsync(window.PUDONG_CITI_ATLAS_URL||'./private-assets/citi-night-panel.jpg');citiPanel.colorSpace=T.SRGBColorSpace;citiPanel.anisotropy=4;}
let mats=[],materialPairs=[];group.traverse(o=>{if(o.isMesh){let m=o.material;if(contextVariant&&m.name==='Distant unobserved bays')contextMaterial(m);if(m.userData.observedTint){m.color.fromArray(m.userData.observedTint);m.emissive.fromArray(m.userData.observedTint);m.emissiveIntensity=.25}mats.push(m);materialPairs.push([o,m,nightMaterial(m,citiPanel)])}})
const rows=b.shoreline.filter(q=>q[0]>-620&&q[0]<650);const lamps=new T.InstancedMesh(new T.SphereGeometry(.22,8,6),new T.MeshBasicMaterial({color:new T.Color().setRGB(2.6,2.0,1.3)}),rows.length*3);let ni=0;const node=new T.Object3D();for(let i=0;i<rows.length-1;i++){const a=rows[i],c=rows[i+1];for(let j=0;j<3;j++){const f=j/3;node.position.set(...toWorld(a[2]+2+(c[2]-a[2])*f,a[0]+(c[0]-a[0])*f,-.5));node.updateMatrix();lamps.setMatrixAt(ni++,node.matrix)}}lamps.count=ni;lamps.visible=false;scene.add(lamps);
const modes={day:{angle:16,azimuth:260,color:0x9eb7c9,density:.00024,light:3,hemi:3,exp:1.1},dusk:{angle:-3,azimuth:265,color:0x687d9f,density:.00029,light:.45,hemi:1.15,exp:1.08},night:{angle:-12,azimuth:265,color:0x493f3b,density:.00020,light:.12,hemi:.46,exp:1.10}}
let lastMode=null
function setMode(mode){if(lastMode===mode)return;lastMode=mode;for(const [o,source,night] of materialPairs)o.material=mode==='night'?night:source;lamps.visible=mode==='night';const m=modes[mode],az=m.azimuth*Math.PI/180,el=m.angle*Math.PI/180;const d=new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el));const u=sky.material.uniforms; if(mode==='day'){u.low.value.setRGB(160/255,180/255,195/255,T.SRGBColorSpace);u.mid.value.setRGB(129/255,152/255,173/255,T.SRGBColorSpace);u.zenith.value.setRGB(92/255,121/255,150/255,T.SRGBColorSpace);u.right.value.setRGB(195/255,207/255,217/255,T.SRGBColorSpace);u.day.value=1;}else if(mode==='night'){u.low.value.setRGB(105/255,94/255,91/255,T.SRGBColorSpace);u.mid.value.setRGB(83/255,71/255,57/255,T.SRGBColorSpace);u.zenith.value.setRGB(48/255,48/255,47/255,T.SRGBColorSpace);u.right.value.copy(u.mid.value);u.day.value=0;}else{u.low.value.setRGB(208/255,203/255,213/255,T.SRGBColorSpace);u.mid.value.setRGB(224/255,210/255,217/255,T.SRGBColorSpace);u.zenith.value.setRGB(193/255,205/255,231/255,T.SRGBColorSpace);u.right.value.copy(u.mid.value);u.day.value=0;}sun.position.copy(d).multiplyScalar(700);sun.intensity=contextVariant?m.light*.76:m.light;hemi.intensity=contextVariant?m.hemi*.78:m.hemi;r.toneMappingExposure=m.exp;scene.fog.color.setHex(m.color);scene.fog.density=m.density;water.material.uniforms.sunDirection.value.copy(d);water.material.uniforms.waterColor.value.setHex(mode==='day'?0x586365:mode==='night'?0x282522:0x465269);water.material.uniforms.sunColor.value.setHex(mode==='day'?0xfff0d7:mode==='night'?0x252326:0x856d69);scene.environment=null;scene.environmentIntensity=0}
const stations={reveal:[...b.stations.reveal,1.65,95,9],south:[...b.stations.south_walk,1.65,89,9],ferry:[...b.stations.ferry_midpoint,3.8,43,9],arrival:[...b.stations.dongchang_terminal,3.5,26,12],native:[52.4,208,1.6462579679,79.131,5.664],citi:[470.0,305.6,3.8,85,13]}
function draw(name='reveal',mode='day',look=null){const [x,z,h,bearing,elevation]=stations[name];setMode(mode);camera.position.set(...toWorld(x,z,h));camera.fov=name==='native'?2*Math.atan(Math.tan(1.2110893726/2)/camera.aspect)*180/Math.PI:42;camera.updateProjectionMatrix();const [a,p]=look||[bearing,elevation],az=a*Math.PI/180,el=p*Math.PI/180;camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));water.material.uniforms.time.value=4.2;r.render(scene,camera);return {triangles:r.info.render.triangles,calls:r.info.render.calls,camera:camera.position.toArray()}}
window.pudongReview={draw,stations,renderer:r,scene,camera,model:group,atPixel(x,y){const ray=new T.Raycaster();ray.setFromCamera(new T.Vector2(x/innerWidth*2-1,1-y/innerHeight*2),camera);const hit=ray.intersectObject(group,true)[0];if(!hit)return null;return {object:hit.object.name,material:hit.object.material.name,uv:hit.uv?.toArray(),position:hit.point.toArray(),face:hit.faceIndex,color:hit.object.material.color.toArray(),map:!!hit.object.material.map,normal:hit.normal?.toArray()}}};draw();
const text=document.querySelector('#hint');text.textContent='Private geographic skyline candidate · diagnostic only';
addEventListener('keydown',e=>{const code={'1':'reveal','2':'south','3':'ferry','4':'arrival'}[e.key];if(code)draw(code,lastMode);if(e.key==='n')draw('reveal',lastMode==='day'?'dusk':lastMode==='dusk'?'night':'day')});
