// The pinned V6 Reflector subtracts .0016 from projection[10]. At depth d
// this admits .0016*d clip units below the mirror, including the floor
// only 3 mm beneath the plane. Remove the offset only for the V35 pass.
// Keep the original camera, sampling matrix, color target and material.
export function installPavementClip(scene,mirror){
 const target=mirror.getRenderTarget(),uniforms=mirror.material.uniforms;
 if(!target||!uniforms.n35On)throw Error('Missing native street reflector');
 const before=scene.onBeforeRender,after=scene.onAfterRender;
 const saved=new WeakMap();
 let active=false,passes=0;
 function enter(renderer,s,camera,destination){
  before.apply(this,arguments);
  if(!active||destination!==target||uniforms.n35On.value!==1||
    !camera.isPerspectiveCamera||camera.reversedDepth||saved.has(camera))return;
  const e=camera.projectionMatrix.elements;
  saved.set(camera,[e[10],camera.projectionMatrixInverse.clone()]);
  e[10]+=.0016;
  camera.projectionMatrixInverse.copy(camera.projectionMatrix).invert();
  passes++;
 }
 function leave(renderer,s,camera){
  try{return after.apply(this,arguments)}finally{
   const state=saved.get(camera);
   if(state){
    camera.projectionMatrix.elements[10]=state[0];
    camera.projectionMatrixInverse.copy(state[1]);
    saved.delete(camera);
   }
  }
 }
 scene.onBeforeRender=enter;scene.onAfterRender=leave;
 return {setEnabled(value){active=!!value},audit:()=>({active,passes}),
  dispose(){if(scene.onBeforeRender!==enter||scene.onAfterRender!==leave)throw Error('Unwind later hooks first');
   scene.onBeforeRender=before;scene.onAfterRender=after}};
}
