import {installSkyBloomMaskV29} from './sky-bloom-mask-v29.js';
import * as T from 'three';
import {EffectComposer} from 'three/examples/jsm/postprocessing/EffectComposer.js';
import {RenderPass} from 'three/examples/jsm/postprocessing/RenderPass.js';
import {UnrealBloomPass} from 'three/examples/jsm/postprocessing/UnrealBloomPass.js';
import {OutputPass} from 'three/examples/jsm/postprocessing/OutputPass.js';
import {attachObservedBluehourV29} from './observed-bluehour-v29.js';
import {applyObservedSky} from './pudong-atmospheric-study.js';
import {attachPhotographicSkyV1} from './pudong-photographic-sky.js';
import {attachInfiniteSky} from './sky-infinite-projection.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,18000);
renderer.toneMapping=T.ACESFilmicToneMapping;renderer.toneMappingExposure=1.08;
const composer=new EffectComposer(renderer);composer.addPass(new RenderPass(scene,camera));const bloom=new UnrealBloomPass(new T.Vector2(innerWidth,innerHeight),.32,.68,.52);bloom.strength=.14;composer.addPass(bloom);composer.addPass(new OutputPass());
const sky=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{low:{value:new T.Color()},mid:{value:new T.Color()},zenith:{value:new T.Color()},right:{value:new T.Color()},day:{value:1}},vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;uniform vec3 low,mid,zenith,right;uniform float day;void main(){vec3 d=normalize(v);float e=clamp(asin(max(0.,d.y))/.55,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.42,e));c=mix(c,zenith,smoothstep(.35,1.,e));float az=atan(-d.x,d.z);float k=smoothstep(.55,2.1,az);c=mix(c,right,k*day*.75);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }));scene.add(sky);applyObservedSky(sky);
const pureSky=await attachPhotographicSkyV1(sky,{variant:'overcast'});
pureSky.setMode('dusk');
const mask=installSkyBloomMaskV29(composer,bloom);
const trial=attachObservedBluehourV29(sky,{composer:true,exposure:1.08});const infinite=attachInfiniteSky(sky);
const glow=new T.Mesh(new T.SphereGeometry(.35,24,16),new T.MeshBasicMaterial({color:new T.Color(8,3,1)}));scene.add(glow);glow.visible=false;
function draw(enabled,bearing,elevation,shift=0,withBloom=true,masked=false,object=false){
 trial.setMode(enabled?'dusk':'day');bloom.enabled=withBloom;mask.setEnabled(masked);
 camera.position.set(-558.2179886264634+shift,1.65,-1102.9083518257983);
 const az=bearing*Math.PI/180,el=elevation*Math.PI/180;
 camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));
 camera.updateMatrixWorld(true);glow.visible=object;glow.position.copy(camera.position).add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el)).multiplyScalar(15));composer.render();
 return {enabled,bearing,elevation,shift,actual:trial.audit(),mask:mask.audit(),object,camera:camera.position.toArray(),tris:renderer.info.render.triangles};
}
window.skyReview={draw};draw(false,90,25);
