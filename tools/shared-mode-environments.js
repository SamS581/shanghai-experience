// Physical-lighting consumers borrow exact PMREM targets prepared by the
// scene's mode resource owner. No ownership transfer, fallback or relighting
// with a stale mode when readiness is missing.
export function createLightingEnvironmentBinding({shared=null,loadOwned=null}={}){
 if(shared&&loadOwned)throw Error('Specify one environment owner');
 if(shared===null&&typeof loadOwned!=='function')throw Error('Environment owner required');
 let envs=shared,closed=false,initializing=null,owned=shared===null;
 async function initialize(){
  if(closed)throw Error('Lighting environment binding disposed');
  if(envs)return envs;
  if(initializing)return initializing;
  initializing=Promise.resolve().then(loadOwned).then(next=>{
   if(!next||!Object.keys(next).length)throw Error('Empty owned environment set');
   if(closed){for(const t of new Set(Object.values(next)))t?.dispose?.();throw Error('Binding disposed during initialization');}
   envs=next;return envs;
  }).finally(()=>initializing=null);
  return initializing;
 }
 function requireMode(mode){
  if(closed||!envs?.[mode]?.texture)throw Error('Exact lighting environment not ready: '+mode);
  return envs[mode];
 }
 function dispose(){if(closed)return;closed=true;if(owned&&envs)for(const t of new Set(Object.values(envs)))t?.dispose?.();envs=null;}
 return {initialize,requireMode,dispose,audit:()=>({owner:owned?'rig':'shared-scene',loaded:Object.keys(envs??{}),closed})};
}
