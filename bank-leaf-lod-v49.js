// Only detail clusters, never trunks or the 644 crown lobes. Retain the
// native near camera appearance. Use the actual target and view matrix.
export function installLeafLOD(renderer,group){
 const leaves=group.children[2];
 if(!leaves?.isInstancedMesh||leaves.count!==30912||leaves.geometry.attributes.position.count!==60)
  throw Error('Expected V44 planting contract');
 const records=new Map();
 for(const mesh of group.children.slice(3)){
  if(mesh.geometry!==leaves.geometry)continue;
  if(!mesh.boundingBox||mesh.instanceMatrix.array.buffer!==leaves.instanceMatrix.array.buffer)
   throw Error('Expected exact leaf ranges');
  const box=mesh.boundingBox.clone(),a=mesh.instanceMatrix.array;
  let diameter=0;
  for(let i=0;i<a.length;i+=16)for(const j of [i,i+4,i+8])
   diameter=Math.max(diameter,2*Math.hypot(a[j],a[j+1],a[j+2]));
  records.set(mesh,{box,diameter,version:mesh.instanceMatrix.version});
 }
 if(records.size!==8)throw Error('Missing leaf batches');
 const draw=renderer.renderBufferDirect;
 let active=false,skipped=0,triangles=0;
 function submit(camera,scene,g,m,o,batch){
  const r=records.get(o),target=renderer.getRenderTarget();
  if(active&&r&&target&&camera.isPerspectiveCamera&&!camera.isArrayCamera&&
   o.instanceMatrix.version===r.version&&g===leaves.geometry&&m===leaves.material&&!batch){
   const viewBox=r.box.clone().applyMatrix4(o.matrixWorld).applyMatrix4(camera.matrixWorldInverse);
   const z=-viewBox.max.z;
   const focal=Math.max(Math.abs(camera.projectionMatrix.elements[5])*target.height,
    Math.abs(camera.projectionMatrix.elements[0])*target.width)*.5;
   // Conservative off-axis perspective Jacobian upper bound over the box.
   const radial=Math.hypot(Math.max(Math.abs(viewBox.min.x),Math.abs(viewBox.max.x)),
    Math.max(Math.abs(viewBox.min.y),Math.abs(viewBox.max.y)));
   const pixels=focal*r.diameter*o.matrixWorld.getMaxScaleOnAxis()*Math.hypot(1,radial/z)/z;
   if(z>camera.near&&pixels>0&&pixels<1.6){
    skipped++;triangles+=o.count*20;return;
   }
  }
  return draw.apply(this,arguments);
 }
 renderer.renderBufferDirect=submit;
 return {setEnabled(value){active=!!value;skipped=triangles=0},audit:()=>({active,skipped,triangles}),
  dispose(){if(renderer.renderBufferDirect!==submit)throw Error('Unwind later hooks first');renderer.renderBufferDirect=draw}};
}
