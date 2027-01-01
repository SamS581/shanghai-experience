// Wrap exact skyline texture staging, preserving the original material/Source path.
// A context loss anywhere up to retirement keeps proxy available for later retry.
export function guardSkylineAtlasPrepare(prepare){
 if(typeof prepare!=='function')throw Error('Missing native staging prepare');
 return async options=>{
  const renderer=options.renderer;
  const alive=()=>{if(renderer?.getContext?.()?.isContextLost?.())throw Error('Skyline renderer context lost')};
  alive();
  // Only initTexture and capabilities are consumed by the exact stage function. 
  // Do not proxy the renderer's private WebGL methods or mutate the source renderer.
  const guardedRenderer={capabilities:renderer.capabilities,initTexture(t){alive();renderer.initTexture(t);alive()}};
  let swap;
  try{swap=await prepare({...options,renderer:guardedRenderer});alive()}
  catch(e){swap?.rollback();throw e;}
  return {...swap,commit(){alive();swap.commit()},retireProxy(opts){alive();swap.retireProxy(opts)}};
 };
}
