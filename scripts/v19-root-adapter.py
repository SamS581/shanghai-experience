"""Generate isolated optional V19 entry from exact immutable V47 source.
No edits to V47 root (destination must be separate). Asset archives stay private.
"""
from pathlib import Path
import argparse,hashlib,shutil
ap=argparse.ArgumentParser()
ap.add_argument('isolated_copy',type=Path)
ap.add_argument('--component',type=Path,default=Path(__file__).parent)
a=ap.parse_args();d=a.isolated_copy.resolve()
s=(d/'act34-roam-v47-wet-film.js').read_bytes()
assert hashlib.sha256(s).hexdigest()=='4d2734731a019af8af6fca92b675368351003d2e4d532df3e73cdb7aec5627ae'
s=s.decode()
for n in ('heritage-people-v17-layout.mjs','heritage-people-v19-layout.mjs','heritage-people-v18-spatial.mjs','heritage-people-v19.js','heritage-v19-source-pins.json'):
    p=d/n
    if p.exists() and p.is_symlink():raise RuntimeError('Refuse to replace shared source symlink '+str(p))
    shutil.copyfile(a.component/n,p)
s="import {addHeritagePeopleV19} from './heritage-people-v19.js';\n"+s
mark='function drawWithProbe(...args){';assert s.count(mark)==1
s=s.replace(mark,"""let approachCrowd19=null,crowdTime19=null,crowdError19=null;
function drawWithProbe(...args){if(approachCrowd19){if(query.get('crowdibl')==='shared')approachCrowd19.setSharedModeEnvironment(palaceHdrResources?.requireMode(args[5])?.texture??null);approachCrowd19.update(crowdTime19??args[7]??0,{position:new T.Vector3(...toWorld(args[0],args[1],args[2])),bearing:args[3],elevation:args[4],verticalFOV:args[6]??51,aspect:R.camera.aspect,shadowCastActive:R.renderer.shadowMap.enabled});}""")
mark='function mappedMargin(e,s){return Math.min(...footprints.map(x=>signedDistance(e,s,x.ring)));}';assert s.count(mark)==1
s=s.replace(mark,mark+"""
if(query.get('approachPeople')==='v19'){
try{
 if(!nanjing?.floor||query.get('lightrow')!=='v40')throw Error('V19 requires the exact V40 source paving and lamp domain');
 const codec=query.get('crowdcodec')??'webp';
 approachCrowd19=await addHeritagePeopleV19(scene,nanjing,{enabled:true,groundAt:(e,s)=>groundHit(e,s,[nanjing.floor])?.point.y,toWorld,mappedMargin,codec,spatialCull:query.get('crowdcull')==='cone',nearContact:false,ktx2Loader:codec==='ktx2'?getStaticLoaders(R.renderer,'./decoders/').ktx2:null});
}catch(e){crowdError19=String(e);console.warn('Optional V19 crowd disabled: '+crowdError19);}
}
""")
mark='window.act34Review={';assert s.count(mark)==1
s=s.replace(mark,"""window.act34Review={approachCrowd19Audit:()=>approachCrowd19?.audit()??{enabled:false,error:crowdError19},setApproachCrowd19Visible:on=>approachCrowd19?.setVisible(on),setApproachCrowd19Cull:on=>approachCrowd19?.setSpatialCull(on),approachCrowd19Snapshot:()=>approachCrowd19?.snapshot()??[],approachCrowd19Motion:t=>{approachCrowd19?.update(t);return approachCrowd19?.snapshot()??[];},approachCrowd19Select:(station,t,look=null,mode='dusk')=>{crowdTime19=t;try{return select(station,mode,.35,look)}finally{crowdTime19=null}},approachCrowd19Dispose:()=>approachCrowd19?.dispose(),""")
(d/'act34-roam-v47-crowd-v19.js').write_text(s)
html=(d/'act34-roam-v47-wet-film.html').read_text();assert html.count('staged-dist/act34-roam-v47-wet-film.js')==1
(d/'act34-roam-v47-crowd-v19.html').write_text(html.replace('staged-dist/act34-roam-v47-wet-film.js','staged-dist/act34-roam-v47-crowd-v19.js'))
