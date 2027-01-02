/** Synthetic engineering gate ONLY; never presented as Shanghai or realism.
 * Runs on the same r188 capture path before expensive full-city probe. */
import * as T from 'three';
import {captureNativeProbe} from './native-storefront-probe-r188.js';
import {nativeFaceDirection,unpackWitnessMillimetres} from './native-storefront-probe-depth-r188.js';
const renderer=new T.WebGLRenderer({antialias:false,preserveDrawingBuffer:true});renderer.setSize(64,64);document.body.appendChild(renderer.domElement);
const scene=new T.Scene();scene.background=new T.Color(.02,.025,.04);
const walls=[
 {center:[3,0,0],normal:[-1,0,0],color:[2,.2,.1]},
 {center:[-4,0,0],normal:[1,0,0],color:[.15,1.8,.2]},
 {center:[0,5,0],normal:[0,-1,0],color:[.4,.15,1.9]},
 {center:[0,-2,0],normal:[0,1,0],color:[1.6,.9,.15]},
 {center:[0,0,6],normal:[0,0,-1],color:[.12,.8,1.5]},
 {center:[0,0,-7],normal:[0,0,1],color:[1.2,.3,.85]}
];
for(const w of walls){
 const p=new T.Mesh(new T.PlaneGeometry(25,25),new T.MeshBasicMaterial({color:new T.Color(...w.color),side:T.DoubleSide}));
 p.position.fromArray(w.center);p.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),new T.Vector3(...w.normal));scene.add(p);
}
// Deliberately non-symmetric near-depth and radiance landmarks on walls.
for(const [center,rot,color] of [[[2.9,.45,-1.1],[0,Math.PI/2,0],[.1,1.7,1.2]],[[.8,1.1,5.9],[0,0,0],[1.7,.1,.7]],[[-1.2,-1.9,.5],[-Math.PI/2,0,0],[.7,1.2,.1]]]){
 const m=new T.Mesh(new T.PlaneGeometry(.8,1.1),new T.MeshBasicMaterial({color:new T.Color(...color),side:T.DoubleSide}));m.position.fromArray(center);m.rotation.set(...rot);scene.add(m);
}
window.nativeProbeMicrocheck=()=>{
 const size=256,n=size*size*4;scene.updateMatrixWorld(true);
 const c=captureNativeProbe({renderer,scene,anchor:[0,0,0],size,exclude:()=>false});
 if(!c.depth)return {passed:false,audit:c.audit,reason:'Missing depth attachment or extraction'};
 const ray=new T.Raycaster(),checks=[];let max=0;
 for(let f=0;f<6;f++)for(let y of [26,77,128,179,230])for(let x of [26,77,128,179,230]){
  const dir=nativeFaceDirection(f,2*(x+.5)/size-1,2*(y+.5)/size-1);ray.set(new T.Vector3(),dir);ray.near=.08;ray.far=160;const h=ray.intersectObjects(scene.children,false)[0];
  const i=f*n+(y*size+x)*4,d=unpackWitnessMillimetres(...c.depth.bytes.subarray(i,i+4)),e=h?Math.abs(d-h.distance):Infinity;max=Math.max(max,e);checks.push({f,x,y,expected:h?.distance??null,actual:d,error:Number.isFinite(e)?e:null});
 }
 return {passed:max<=.02&&c.audit.rawOrientation?.gate===true,depthChecks:checks.length,maxDepthErrorM:max,audit:c.audit,checks,limits:'Synthetic color/depth engineering gate only, no Shanghai appearance or PMREM parity.'};
};
