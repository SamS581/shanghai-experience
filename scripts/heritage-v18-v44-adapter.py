"""Generate isolated optional V18 diagnostic, exact V44 source pinned.
Never mutate root main or activate default population. Review only.
"""
from pathlib import Path
import argparse,hashlib
ap=argparse.ArgumentParser();ap.add_argument('isolated_copy',type=Path);ap.add_argument('--component',type=Path,default=Path(__file__).parent.parent);a=ap.parse_args();d=a.isolated_copy
for n in ('heritage-people-v17-layout.mjs','heritage-people-v18.js','heritage-people-v18-layout.mjs','heritage-people-v18-spatial.mjs'):(d/n).write_bytes((a.component/n).read_bytes())
s=(d/'act34-roam-v44-stream-cull.js').read_bytes();assert hashlib.sha256(s).hexdigest()=='eb8fb52dd40cc87ecabad9ae6c1c350dfef919882da9aa708656a35fe0abfb39';s=s.decode();s="import {addHeritagePeopleV18} from './heritage-people-v18.js';\n"+s
mark='function drawWithProbe(...args){';assert s.count(mark)==1
s=s.replace(mark,"""let approachCrowd=null;let crowdTime=null;
function drawWithProbe(...args){if(approachCrowd){approachCrowd.update(crowdTime??args[7]??0,{position:new T.Vector3(...toWorld(args[0],args[1],args[2])),bearing:args[3],elevation:args[4],verticalFOV:args[6]??51,aspect:R.camera.aspect,shadowCastActive:R.renderer.shadowMap.enabled});}""")
mark='function mappedMargin(e,s){return Math.min(...footprints.map(x=>signedDistance(e,s,x.ring)));}';assert s.count(mark)==1
s=s.replace(mark,mark+"""
if(query.get('approachPeople')==='v18'){
const codecURLs={};if(query.get('crowdcodec')==='ktx2'){for(const name of ['hannah_casual_shirt','mei_casual','mia_smart','kenji_formal','carlos_casual','andre_casual','olivia_smart','noah_smart','emma_casual','ethan_casual','ryan_smart_formal','priya_casual'])codecURLs[name]='./heritage-v18-ktx2-batch/'+name+'/'+name+'.glb';}
approachCrowd=await addHeritagePeopleV18(scene,nanjing,{enabled:true,groundAt:(e,s)=>groundHit(e,s)?.point.y,toWorld,mappedMargin,path:'./heritage-v18-compact-merged',sourceGroups:query.get('crowdgroups')==='source',spatialCull:query.get('crowdcull')==='cone',nearContact:false,codecURLs,ktx2Loader:Object.keys(codecURLs).length?getStaticLoaders(R.renderer,'./decoders/').ktx2:null});
}
""")
mark='window.act34Review={';assert s.count(mark)==1
s=s.replace(mark,"""window.act34Review={approachCrowdAudit:()=>approachCrowd?.audit()??{enabled:false},setApproachCrowdCull:on=>approachCrowd?.setSpatialCull(on),approachCrowdSnapshot:()=>approachCrowd?.snapshot()??[],approachCrowdMotion:(station,t)=>{const c=landStations[station];approachCrowd?.update(t,{position:new T.Vector3(...toWorld(c[0],c[1],c[2]))});return approachCrowd?.snapshot()??[];},approachCrowdSelect:(station,t,look=null)=>{crowdTime=t;try{return select(station,'dusk',.35,look)}finally{crowdTime=null}},""")
(d/'heritage-v18-v44-preview.js').write_text(s)
html=(d/'act34-roam-v44-stream-cull.html').read_text();assert html.count('staged-dist/act34-roam-v44-stream-cull.js')==1
(d/'heritage-v18-v44-preview.html').write_text(html.replace('staged-dist/act34-roam-v44-stream-cull.js','staged-dist/heritage-v18-v44-preview.js'))
