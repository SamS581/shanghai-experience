"""Generate isolated V21 source lighting review from exact V47/V19 adapter.
Default off. No actual browser launch. Never mutate root.
"""
from pathlib import Path
import argparse,hashlib,shutil
ap=argparse.ArgumentParser()
ap.add_argument('isolated_copy',type=Path)
ap.add_argument('--component',type=Path,default=Path(__file__).parent)
a=ap.parse_args();d=a.isolated_copy.resolve()
old=d/'act34-roam-v47-crowd-v19.js';raw=old.read_bytes();assert hashlib.sha256(raw).hexdigest()=='6ba2408b770fd60f4244dfba3c0fbfbf5a48a2755dc9eb3e00fbc3229e9f5321'
s=raw.decode()
p=d/'heritage-people-v21-lighting.js'
if p.exists() and p.is_symlink():raise RuntimeError('Refuse shared symlink')
shutil.copyfile(a.component/p.name,p)
# Recover the root owner-pinned HDR helper independently; exact identity check.
pin=a.component/'heritage-shared-pinned-hdr-v21.js';hashpin=hashlib.sha256(pin.read_bytes()).hexdigest()
assert hashpin=='f31899e04ca27d47bc5afb781d2c1506ef63e4a2498b929e49822c49e2cb349d',hashpin
if (d/pin.name).is_symlink():raise RuntimeError('Refuse root pinned HDR symlink')
shutil.copyfile(pin,d/pin.name)
s="import {createSourceCrowdLightingV21,SOURCE_CROWD_LIGHTING_V21} from './heritage-people-v21-lighting.js';\nimport {createPinnedHDRLoader,createPinnedModeResources} from './heritage-shared-pinned-hdr-v21.js';\n"+s
mark="palaceHdrResources=createDeferredModeResources({load:async mode=>{"
assert s.count(mark)==1
# Replace only the V21 review's shared HDR branch with hash-verified exact decode.
s=s.replace(mark,"palaceHdrResources=query.get('crowdlighting')==='v21'?createPinnedModeResources({load:createPinnedHDRLoader({renderer:R.renderer})}):createDeferredModeResources({load:async mode=>{")
mark='let approachCrowd19=null,crowdTime19=null,crowdError19=null;'
assert s.count(mark)==1
s=s.replace(mark,mark+"""
let crowdLighting21=null,crowdLighting21Active=false;
function setCrowdLighting21(on,mode='dusk'){
 if(!crowdLighting21)throw Error('V21 review was not prepared');
 if(on){const texture=palaceHdrResources.requireMode(mode).texture;const audit=palaceHdrResources.audit();if(!audit.sourcePins||audit.sourcePins[mode].sha256!==SOURCE_CROWD_LIGHTING_V21[mode].sourceSHA256)throw Error('Shared HDR owner not source-pinned');
 const value=crowdLighting21.setEnabled(true,{mood:mode,texture,sourceSHA256:audit.sourcePins[mode].sha256});crowdLighting21Active=true;return value;}
 const value=crowdLighting21.setEnabled(false);crowdLighting21Active=false;return value;
}
""")
mark="function drawWithProbe(...args){if(approachCrowd19){if(query.get('crowdibl')==='shared')"
assert s.count(mark)==1
s=s.replace(mark,"function drawWithProbe(...args){if(crowdLighting21Active&&crowdLighting21?.audit().mode!==args[5])setCrowdLighting21(true,args[5]);if(approachCrowd19){if(query.get('crowdibl')==='shared')")
mark="}catch(e){crowdError19=String(e);console.warn('Optional V19 crowd disabled: '+crowdError19);}"
assert s.count(mark)==1
s=s.replace(mark,mark+"""
if(query.get('crowdlighting')==='v21'){
 if(query.get('crowdibl')==='shared'||!approachCrowd19||!palaceHdrResources?.audit()?.sourcePins)throw Error('V21 requires exclusive source-pinned HDR owner and V19 crowd');
 crowdLighting21=createSourceCrowdLightingV21(approachCrowd19.group);
 // Retire borrowed material binding before owner normal pagehide handlers
 // release crowd source maps and shared PMREM. BFCache remains live.
 addEventListener('pagehide',e=>{if(!e.persisted){crowdLighting21Active=false;crowdLighting21?.dispose();}},{capture:true});
}
""")
mark="approachCrowd19Dispose:()=>approachCrowd19?.dispose(),"
assert s.count(mark)==1
s=s.replace(mark,"crowdLighting21Audit:()=>crowdLighting21?.audit()??{enabled:false},setCrowdLighting21,approachCrowd19Dispose:()=>{crowdLighting21Active=false;crowdLighting21?.dispose();return approachCrowd19?.dispose();},")
for n in ('act34-roam-v47-crowd-v21.js','act34-roam-v47-crowd-v21.html'):
 if (d/n).is_symlink():raise RuntimeError('Refuse root symlink')
(d/'act34-roam-v47-crowd-v21.js').write_text(s)
html=(d/'act34-roam-v47-crowd-v19.html').read_text();assert html.count('staged-dist/act34-roam-v47-crowd-v19.js')==1
(d/'act34-roam-v47-crowd-v21.html').write_text(html.replace('staged-dist/act34-roam-v47-crowd-v19.js','staged-dist/act34-roam-v47-crowd-v21.js'))
