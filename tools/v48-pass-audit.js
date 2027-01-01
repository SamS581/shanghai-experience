// Wrap outside the range trimmer. Count the delta after the real draw,
// including zero for culled objects. Render targets have per-frame IDs.
()=>{
 const R=pudongReview.renderer,original=R.renderBufferDirect,rows=new Map(),ids=new Map();
 R.renderBufferDirect=function(camera,scene,geometry,material,object,group){
  const target=R.getRenderTarget();
  if(!ids.has(target))ids.set(target,ids.size);
  const pass=target?ids.get(target)+'@'+target.width+'x'+target.height:'display';
  const label=[object.parent?.name,object.name,material.userData.heritageMaterial||material.name||material.type].filter(Boolean).join('/');
  const key=pass+' '+label;
  const before=R.info.render.triangles,calls=R.info.render.calls;
  const result=original.apply(this,arguments);
  const row=rows.get(key)||{pass,label,calls:0,triangles:0};
  row.triangles+=R.info.render.triangles-before;
  row.calls+=R.info.render.calls-calls;
  rows.set(key,row);
  return result;
 };
 window.endSubmissionTrace=()=>{
  R.renderBufferDirect=original;
  return [...rows.values()].sort((a,b)=>b.triangles-a.triangles);
 };
}
