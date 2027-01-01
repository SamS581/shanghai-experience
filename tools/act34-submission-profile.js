// Review-only instrumentation. Uses actual WebGLRenderer counters, not mesh estimates.
export function installSubmissionProfile(renderer, mainScene, mainCamera) {
  if (renderer.info.autoReset) throw Error('Profile requires aggregate renderer.info counters (autoReset=false)');
  const originalDraw=renderer.renderBufferDirect, originalRender=renderer.render;
  const groups=new Map(), passes=new Map(), stack=[];
  const ids=new WeakMap();let nextId=0, anomalies=0;
  function id(o) {
    if(!o || typeof o!=='object')return '-';
    if(!ids.has(o))ids.set(o,++nextId);return ids.get(o);
  }
  function cluster(object) {
    if(!object)return '(unknown)';
    let o=object;
    while(o.parent && o.parent!==mainScene)o=o.parent;
    return o.parent===mainScene ? (o.name||o.type||'unnamed')+'#'+id(o) : '(fullscreen or other scene)';
  }
  function accumulate(map,key,dCalls,dTris) {
    let item=map.get(key);if(!item)map.set(key,item={label:key,calls:0,triangles:0});
    item.calls+=dCalls; item.triangles+=dTris;
  }
  renderer.render=function(scene,camera,...args){
    // Reflection calls nest inside main renderer.render. Target ID distinguishes
    // reflection buffers and post passes; camera identity distinguishes shadow/different views.
    let target=renderer.getRenderTarget?.();
    const phase=(scene===mainScene?'world':'auxiliary')+'/'+(camera===mainCamera?'primary':'secondary')+'/'+(target?'target#'+id(target):'screen');
    stack.push(phase);try{return originalRender.call(this,scene,camera,...args)}finally{stack.pop()}
  };
  renderer.renderBufferDirect=function(camera,scene,geometry,material,object,group){
    const prev=renderer.info.render;const a=prev.calls,b=prev.triangles;
    const result=originalDraw.call(this,camera,scene,geometry,material,object,group);
    const now=renderer.info.render, dc=now.calls-a,dt=now.triangles-b;
    if(dc<0||dt<0||!Number.isFinite(dc+dt))anomalies++;
    else if(dc||dt){
      const pass=(stack.at(-1)||'unclassified')+(camera===mainCamera?' / main eye':' / other camera');
      accumulate(passes,pass,dc,dt);accumulate(groups,pass+' :: '+cluster(object),dc,dt);
    }
    return result;
  }
  const ordered=m=>[...m.values()].sort((a,b)=>b.triangles-a.triangles||b.calls-a.calls);
  return {
    report(){const p=ordered(passes),g=ordered(groups),sum=p.reduce((a,b)=>({calls:a.calls+b.calls,triangles:a.triangles+b.triangles}),{calls:0,triangles:0});return {passes:p,clusters:g,sum,anomalies,renderer:{calls:renderer.info.render.calls,triangles:renderer.info.render.triangles},limitations:'Actual submitted counter deltas, not GPU timings. RenderBufferDirect-only. Compare sum to renderer counters; do not infer omitted passes.'}},
    restore(){renderer.render=originalRender;renderer.renderBufferDirect=originalDraw;}
  };
}
