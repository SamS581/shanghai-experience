// Content-addressed asset/bundle staging. Renderer constructors remain external adapters.
// Assets are immutable shared handles; scene-specific activation is a separate commit.
const abortError=()=>Object.assign(new Error('Cancelled bundle request'),{name:'AbortError'});
export function validateManifest(m){
 const assets=new Map(),bundles=new Map();for(const a of m.assets){if(!/^[a-f0-9]{64}$/.test(a.sha256)||!Number.isSafeInteger(a.bytes)||a.bytes<0||typeof a.path!=='string'||a.path.startsWith('/')||a.path.includes('..')||a.path.includes(':'))throw Error('Invalid asset');if(assets.has(a.sha256)&&assets.get(a.sha256).bytes!==a.bytes)throw Error('Hash size mismatch');if(!assets.has(a.sha256))assets.set(a.sha256,a);}
 for(const b of m.bundles){if(bundles.has(b.id)||!Array.isArray(b.assets)||!Array.isArray(b.depends)||new Set(b.assets).size!==b.assets.length)throw Error('Invalid bundle');for(const h of b.assets)if(!assets.has(h))throw Error('Missing asset hash');bundles.set(b.id,b);}
 function walk(id,stack=new Set(),done=new Set()){if(stack.has(id)||!bundles.has(id))throw Error('Invalid bundle dependencies');if(done.has(id))return done;stack.add(id);for(const d of bundles.get(id).depends)walk(d,stack,done);stack.delete(id);done.add(id);return done;}
 for(const id of bundles.keys())walk(id);
 return {assets,bundles,closure:ids=>{const out=new Set();for(const id of ids)walk(id,new Set(),out);return [...out];}};
}
export function createBundleCoordinator(manifest,{fetchBytes,sha256,decode,disposeAsset,prepareScene,disposeScene,commitVisible,baseRequired=[]}){
 const {assets,bundles,closure}=validateManifest(manifest),states=new Map(),retired=[],failedDisposals=[];let sequence=0,active=null,pending=null,retireChain=Promise.resolve();
 async function disposeOwned(h,a){try{await disposeAsset(h,a);}catch(e){failedDisposals.push({h,a,error:String(e)});}}
 const required=new Set(baseRequired);for(const id of required)if(!bundles.has(id))throw Error('Missing protected base bundle');
 function retain(hash){
  let s=states.get(hash);if(!s){const controller=new AbortController(),a=assets.get(hash);s={refs:0,controller,phase:'fetch',handle:null,promise:null};states.set(hash,s);
   s.promise=(async()=>{try{const bytes=await fetchBytes(a,controller.signal);if(controller.signal.aborted)throw abortError();if(bytes.byteLength!==a.bytes||await sha256(bytes)!==hash)throw Error('Asset checksum/length mismatch: '+a.path);if(controller.signal.aborted)throw abortError();s.phase='decode';const h=await decode(a,bytes,controller.signal);if(controller.signal.aborted){await disposeOwned(h,a);throw abortError();}s.handle=h;s.phase='ready';return h;}catch(e){s.phase='failed';if(states.get(hash)===s&&s.refs===0)states.delete(hash);throw e;}})();s.promise.catch(()=>{});
  }s.refs++;return s;
 }
 async function drop(hash,s){
  if(--s.refs<0)throw Error('Unbalanced asset reference');if(s.refs)return;
  if(states.get(hash)===s)states.delete(hash);s.controller.abort();
  if(s.phase==='ready'){const h=s.handle;s.handle=null;s.phase='disposed';await disposeOwned(h,assets.get(hash));}
  else await s.promise.catch(()=>{});
 }
 function makeLease(ids){const order=closure([...required,...ids]);const hashes=[...new Set(order.flatMap(id=>bundles.get(id).assets))],rows=hashes.map(h=>[h,retain(h)]);let released=false;
  return {order,hashes,async handles(){const hs=await Promise.all(rows.map(async([h,s])=>[h,await s.promise]));return new Map(hs);},async release(){if(released)return;released=true;await Promise.all(rows.map(([h,s])=>drop(h,s)));}};
 }
 async function stopJob(p){p.controller.abort();if(p.phase==='loading')await p.lease.release();await p.finished.catch(()=>{});}
 async function cancelPending(){const p=pending;if(!p)return;pending=null;await stopJob(p);}
 async function transition(ids){
  const token=++sequence,priorPending=pending;
  // Retain next assets BEFORE cancelling old work: shared pending dependencies survive.
  const lease=makeLease(ids),controller=new AbortController();let staged=null;
  const job={token,controller,lease,phase:'loading',finished:null};pending=job;
  job.finished=(async()=>{try{
   if(priorPending)await stopJob(priorPending);
   const handles=await lease.handles();if(controller.signal.aborted||pending!==job)throw abortError();
   job.phase='prepare';staged=await prepareScene({bundles:lease.order,handles,signal:controller.signal});
   if(controller.signal.aborted||pending!==job)throw abortError();
   if(!staged?.ready||staged.ready.decodeUpload!==true||staged.ready.collision!==true||staged.ready.route!==true||staged.ready.visibleContinuity!==true)throw Error('Scene not safe for activation');
   const old=active;
   // Adapter MUST atomically publish a complete prepared scene; if it throws it must leave prior visible scene untouched. No await during commit.
   commitVisible(staged,old?.scene??null);active={scene:staged,lease};staged=null;pending=null;
   job.phase='committed';let retirementError=null;if(old){retired.push(old);try{await retryRetired();}catch(e){retirementError=String(e);}}
   return {committed:true,bundles:lease.order,retirementError};
  }catch(e){if(staged)await disposeScene(staged);await lease.release();if(pending===job)pending=null;throw e;}})();job.finished.catch(()=>{});return job.finished;
 }
 function retryRetired(){const task=retireChain.catch(()=>{}).then(async()=>{for(const old of [...retired]){if(!old.sceneDisposed){await disposeScene(old.scene);old.sceneDisposed=true;}await old.lease.release();retired.splice(retired.indexOf(old),1);}for(const d of [...failedDisposals]){await disposeAsset(d.h,d.a);failedDisposals.splice(failedDisposals.indexOf(d),1);}});retireChain=task;return task;}
 function snapshot(){return {active:active?.lease.order??[],pending:pending?.token??null,retired:retired.length,failedDisposals:failedDisposals.length,assets:[...states].map(([sha,s])=>({sha,refs:s.refs,phase:s.phase}))};}
 async function close(){await cancelPending();if(active){retired.push(active);active=null;}await retryRetired();}
 return {transition,cancelPending,snapshot,close,retryRetired};
}
