import * as T from 'three';
import {applyObservedSky} from './pudong-atmospheric-study.js';
import {attachPhotographicSkyV1} from './pudong-photographic-sky.js';
import {attachInfiniteSky} from './sky-infinite-projection.js';
const renderer=new T.WebGLRenderer({antialias:true,preserveDrawingBuffer:true});renderer.setSize(innerWidth,innerHeight);renderer.setPixelRatio(1);document.body.appendChild(renderer.domElement);
const scene=new T.Scene(),camera=new T.PerspectiveCamera(51,innerWidth/innerHeight,.08,18000);
const sky=new T.Mesh(new T.SphereGeometry(9000,48,24),new T.ShaderMaterial({side:T.BackSide,depthWrite:false,toneMapped:false,uniforms:{low:{value:new T.Color()},mid:{value:new T.Color()},zenith:{value:new T.Color()},right:{value:new T.Color()},day:{value:1}},vertexShader:`varying vec3 v;void main(){v=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec3 v;uniform vec3 low,mid,zenith,right;uniform float day;void main(){vec3 d=normalize(v);float e=clamp(asin(max(0.,d.y))/.55,0.,1.);vec3 c=mix(low,mid,smoothstep(0.,.42,e));c=mix(c,zenith,smoothstep(.35,1.,e));float az=atan(-d.x,d.z);float k=smoothstep(.55,2.1,az);c=mix(c,right,k*day*.75);gl_FragColor=vec4(c,1.);
#include <colorspace_fragment>
}` }));scene.add(sky);applyObservedSky(sky);
const pureSky=await attachPhotographicSkyV1(sky,{variant:'overcast'});
pureSky.setMode('dusk');
let option=null;
function draw(enabled,shift=0){
 if(enabled&&!option)option=attachInfiniteSky(sky);else if(!enabled&&option){option.dispose();option=null;}
 camera.position.set(-558.2179886264634+shift,1.52,-1102.9083518257983);
 const az=28.013040519635883*Math.PI/180,el=5*Math.PI/180;
 camera.lookAt(camera.position.clone().add(new T.Vector3(-Math.sin(az)*Math.cos(el),Math.sin(el),Math.cos(az)*Math.cos(el))));
 camera.updateMatrixWorld(true);renderer.render(scene,camera);
 return {enabled,shift,actual:option?.audit()??null,camera:camera.position.toArray(),tris:renderer.info.render.triangles};
}
window.skyReview={draw};draw(false);
