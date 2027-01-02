"""Generate optional PLR1/PLG1 review from exact V93 physical lab. No default changes."""
from pathlib import Path
import argparse,hashlib
ap=argparse.ArgumentParser();ap.add_argument("base",type=Path);ap.add_argument("output",type=Path);a=ap.parse_args()
p=a.base/"act34-roam-v93-physical-lab.js";raw=p.read_bytes()
assert hashlib.sha256(raw).hexdigest()=="87c5e8167479fff2029776e35fbc38ba2b75858e54a989ffa4320a6d6b4c638d"
h=(a.base/"act34-roam-v93-physical-lab.html").read_bytes()
assert hashlib.sha256(h).hexdigest()=="09dec1c932e6f1f75597bdbe4faab2a871df97cb4fe239b21cc725b7ee1c4a61"
s=raw.decode()
def replace(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new,1)
s="""import {preparePeaceLowerReliefV1} from './peace-lower-relief-v1.js';
import {preparePeaceLowerGraniteV1,loadPeaceLowerGraniteV1} from './peace-lower-granite-v1.js';
let peaceLowerRelief=null,peaceLowerGranite=null,peaceLowerGraniteTexture=null,peaceLowerReliefError=null;
"""+s
replace('function stoneKeep(){\n const localRoots=[wgroup,peaceRetail?.group,','function stoneKeep(){\n const localRoots=[wgroup,peaceRetail?.group,peaceLowerRelief?.group,')
replace("window.act34BootTrace.push('review exposed');window.act34Review={", """async function preparePeaceLowerReliefReview(){
 if(query.get('peaceLowerRelief')!=='review')throw Error('Explicit PLR1/PLG1 source review required');
 if(peacePlanar||streetCanyon||sourceDepth||query.get('peaceVestibule')==='review')throw Error('PLR1 exclusive exact native facade ownership');
 if(stoneScope)throw Error('Prepare PLR1 before setting west-local scope');
 if(peaceLowerRelief)return peaceLowerReliefAudit();
 try{
  peaceLowerGraniteTexture=await loadPeaceLowerGraniteV1('./peace-lower-relief-v1-assets/peace-granite-relative.rgba8');
  peaceLowerRelief=preparePeaceLowerReliefV1({heritageGroup:wgroup,parent:scene,worldEN,enabled:false});
  peaceLowerGranite=preparePeaceLowerGraniteV1({heritageGroup:wgroup,texture:peaceLowerGraniteTexture,enabled:false});
  window.addEventListener('beforeunload',()=>{peaceLowerGranite?.dispose();peaceLowerRelief?.dispose();peaceLowerGraniteTexture?.dispose();},{once:true});
  peaceLowerReliefError=null;return peaceLowerReliefAudit();
 }catch(e){peaceLowerGranite?.dispose();peaceLowerRelief?.dispose();peaceLowerGraniteTexture?.dispose();peaceLowerRelief=peaceLowerGranite=peaceLowerGraniteTexture=null;peaceLowerReliefError=String(e);throw e;}
}
function peaceLowerReliefAudit(){return {requested:query.get('peaceLowerRelief')==='review',error:peaceLowerReliefError,relief:peaceLowerRelief?.audit()??null,granite:peaceLowerGranite?.audit()??null};}
function setPeaceLowerReliefReview(relief,granite){if(!peaceLowerRelief||!peaceLowerGranite||peacePlanar||streetCanyon||sourceDepth)throw Error('PLR1 exact source controls unavailable');const prior=peaceLowerRelief.audit().active,priorGranite=peaceLowerGranite.audit().active;try{peaceLowerRelief.setEnabled(relief);peaceLowerGranite.setEnabled(granite);exactRangeCull?.reset();return peaceLowerReliefAudit();}catch(e){peaceLowerRelief.setEnabled(prior);peaceLowerGranite.setEnabled(priorGranite);throw e;}}
window.act34BootTrace.push('review exposed');window.act34Review={preparePeaceLowerReliefReview,peaceLowerReliefAudit,setPeaceLowerReliefReview,""")
a.output.mkdir(exist_ok=True,parents=True)
(a.output/"act34-roam-v94b-peace-relief.js").write_text(s)
(a.output/"act34-roam-v94b-peace-relief.html").write_bytes(h.replace(b"act34-roam-v93-physical-lab.js",b"act34-roam-v94b-peace-relief.js"))
print("source derivative",hashlib.sha256(s.encode()).hexdigest())
