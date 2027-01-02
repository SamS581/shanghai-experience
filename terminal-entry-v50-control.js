/** Optional F05 west-only composition for full V50. No default changes. */
import {installF05WestCanopyReview} from './terminal-canopy-appearance-v50-adapter.js';
import {installF05WestEntryReview} from './terminal-entry-native-v2.js';
export async function prepareTerminalEntryV50(term,args){
 let canopy=null,entry=null,state='baseline',disposed=false,mode='dusk';
 try{
  canopy=await installF05WestCanopyReview(term,args);
  entry=await installF05WestEntryReview(term,args);
 }catch(e){try{entry?.dispose();canopy?.dispose()}catch(cleanup){throw new AggregateError([e,cleanup],'F05 adapter installation failed with cleanup error')}throw e;}
 function verifyEntryState(){
  const active=state==='entry'||state==='combined';
  for(let p of entry.parts)if(p.o.geometry!==(active?p.g:p.orig))throw Error('F05 unexpected external geometry identity at '+p.name);
  for(let p of entry.planes)if(p.o.visible!==(active?false:p.visible))throw Error('F05 unexpected external kiosk plane state');
 }
 function apply(next){
  entry.setEnabled(false);
  if(!Object.values(canopy.audit().targets).every(x=>x.geometryIdentity))throw Error('F05 unexpected external canopy geometry mutation');
  canopy.setVariant(next==='canopy'||next==='combined'?'baked':'baseline');
  entry.setEnabled(next==='entry'||next==='combined');
 }
 function audit(){return {state,mode,disposed,canopy:canopy.audit(),entry:entry.audit(),limits:'V50 optional native F05 west composition; root materials/routes untouched outside target geometry, full-scene visual performance unverified.'};}
 function setVariant(next){
  if(disposed)throw Error('F05 full adapter disposed');
  if(!['baseline','canopy','entry','combined'].includes(next))throw Error('Invalid F05 full adapter state');
  verifyEntryState();if(next===state)return audit();
  try{apply(next);state=next;return audit();}
  catch(e){try{apply('baseline');state='baseline';}catch(cleanup){throw new AggregateError([e,cleanup],'F05 transition failed with restoration error')}throw e;}
 }
 function setMode(next){if(disposed)throw Error('F05 full adapter disposed');canopy.setMode(next);mode=next;}
 function dispose(){if(disposed)return;setVariant('baseline');entry.dispose();canopy.dispose();disposed=true;}
 return {setVariant,setMode,audit,dispose};
}
