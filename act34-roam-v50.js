import {installPavementClip} from './nanjing-reflection-clip-v49.js';
import {streetWalkers} from './nanjing-walkers-v50.js';
const params=new URLSearchParams(location.search);
const manual=params.has('bootonly');
// Hold the native entry's first render until the clip correction is in place.
if(!manual){params.set('bootonly','1');history.replaceState(null,'','?'+params)}
await import('./act34-roam-v48.js');
if(!manual){params.delete('bootonly');history.replaceState(null,'','?'+params)}
const A=window.act34Review,R=window.pudongReview;
const clip=installPavementClip(R.scene,R.scene.getObjectByName('wet-ground-actual-mirrored-view'));
clip.setEnabled(true);
A.setWetFilm47(true);
let walkers,loading;
A.prepareWalkers=()=>loading??=streetWalkers(R.scene,A.nanjingReflection35Audit().nativeFloorRange[0]).then(w=>{
 walkers=w;
 const before=R.scene.onBeforeRender;
 R.scene.onBeforeRender=function(renderer,scene,camera,target){
  before.apply(this,arguments);
  walkers.update(R.water.material.uniforms.time.value);
 };
 return true;
}).catch(e=>{loading=null;throw e});
A.walkers=()=>walkers;
A.clip49=clip;
if(!manual){
 A.select('streetApproach','dusk');
 requestAnimationFrame(()=>requestAnimationFrame(async()=>{
  await A.prepareSurfaces();
  if(params.get('walkers')!=='off')await A.prepareWalkers();
 }));
}
