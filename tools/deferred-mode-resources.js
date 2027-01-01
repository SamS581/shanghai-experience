// Load exactly the requested mode. A mode is usable only when complete.
// Caller owns scene transition; stale completions never activate a mode.
export function createDeferredModeResources({modes=['day','dusk','night'],load,disposeResource=x=>x?.dispose?.()}={}){
 if(typeof load!=='function'||modes.length!==new Set(modes).size)throw Error('Invalid deferred mode configuration');
 const allowed=new Set(modes),ready=Object.create(null),pending=new Map(),errors=new Map();let closed=false;
 function valid(mode){if(!allowed.has(mode))throw Error('Unknown appearance mode '+mode);if(closed)throw Error('Appearance mode resources disposed');}
 function prepare(mode){
  valid(mode);
  if(ready[mode])return Promise.resolve(ready[mode]);
  if(pending.has(mode))return pending.get(mode);
  errors.delete(mode);
  const work=Promise.resolve().then(()=>load(mode)).then(resource=>{
   if(!resource)throw Error('Missing mode resource '+mode);
   if(closed){disposeResource(resource);throw Error('Appearance resources disposed during load');}
   ready[mode]=resource;return resource;
  }).catch(e=>{errors.set(mode,String(e));throw e;}).finally(()=>pending.delete(mode));
  pending.set(mode,work);return work;
 }
 function requireMode(mode){valid(mode);if(!ready[mode])throw Error('Prepare appearance resources before switching to '+mode);return ready[mode];}
 function dispose(){if(closed)return;closed=true;for(const mode of Object.keys(ready)){disposeResource(ready[mode]);delete ready[mode];}}
 return {ready,prepare,requireMode,dispose,audit:()=>({loaded:Object.keys(ready),pending:[...pending.keys()],errors:Object.fromEntries(errors),closed})};
}

// Gate a discrete request by the most recent token. Prepares asynchronously
// while the current mode remains intact. Later completion cannot activate
// a superseded mode; errors leave the current mode untouched.
export function createModeSwitchGate(resources,activate){
 if(typeof activate!=='function')throw Error('Mode activation required');
 let generation=0;
 return {async request(mode,...args){const g=++generation;await resources.prepare(mode);if(g!==generation)return {superseded:true,mode};const resource=resources.requireMode(mode);return {superseded:false,mode,value:activate(mode,resource,...args)};},cancel(){generation++;}};
}
