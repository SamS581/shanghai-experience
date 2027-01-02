import {createBundleCoordinator} from './streaming-bundle-coordinator.js'

// The current collision/route and low-detail horizon are protected outside
// this manager. Only replaceable native district detail is leased here.
// A district may be empty while its authored assets are under production.
export const POCKETS=['wukang','yuyuan','bund','ferry','lujiazui']
export function pocketWindow(index,direction=1){
 if(!Number.isInteger(index)||index<0||index>=POCKETS.length)throw Error('Invalid pocket')
 const next=index+(direction<0?-1:1)
 return [POCKETS[index],...(next>=0&&next<POCKETS.length?[POCKETS[next]]:[])]
}
export function createPocketStream(manifest,adapters){
 const c=createBundleCoordinator(manifest,{...adapters,baseRequired:['horizon']})
 let requested=null,settled=Promise.resolve(),previous=null,direction=1,opposed=0,closed=false,lastError=null
 function update(index,routeDelta=0){
  if(closed)return settled
  if(previous!==null&&index!==previous){direction=index>previous?1:-1;opposed=0}
  else if(Number.isFinite(routeDelta)&&routeDelta){
   if(Math.sign(routeDelta)===direction)opposed=0
   else if((opposed+=Math.abs(routeDelta))>=.35){direction=-direction;opposed=0}
  }
  previous=index
  const ids=pocketWindow(index,direction),key=ids.join('/')
  if(key===requested)return settled
  requested=key
  const job=c.transition(ids)
  settled=job.then(result=>{if(requested===key)lastError=result.retirementError||null;return result},error=>{
   const current=requested===key
   if(current)lastError=String(error)
   // Stale navigation requests are deliberately cancelled, never allowed
   // to replace the visible current scene. Existing fallback stays visible.
   if(error.name!=='AbortError'&&current)return {committed:false,error:String(error)}
   return {committed:false,cancelled:true}
  })
  return settled
 }
 return {update,retry(){requested=null;return update(previous)},wait:()=>settled,snapshot:()=>({...c.snapshot(),requested,lastError}),async close(){closed=true;await c.close()}}
}
