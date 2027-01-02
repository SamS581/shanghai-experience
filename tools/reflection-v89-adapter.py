#!/usr/bin/env python3
"""Generate opt-in diagnostic derivative from the exact V89 source; never modify V89 itself."""
from pathlib import Path
import argparse,hashlib
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);a=ap.parse_args();root=a.root.resolve()
BASE='act34-roam-v89-ferry-cabin';OUT='act34-roam-v89-reflection-review'
want={'js':'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd','html':'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59'}
for ext,sha in want.items():
 p=root/(BASE+'.'+ext);assert hashlib.sha256(p.read_bytes()).hexdigest()==sha, f'Exact V89 source {ext} changed; abort'
s=(root/(BASE+'.js')).read_text();assert s.count('if(mirror){const riverBefore=R.water.onBeforeRender,wetBefore=mirror.onBeforeRender;R.water.onBeforeRender=function(...a){const visible=mirror.visible;mirror.visible=false;try{return riverBefore.apply(this,a)}finally{mirror.visible=visible}};mirror.onBeforeRender=function(...a){const visible=R.water.visible;R.water.visible=false;try{return wetBefore.apply(this,a)}finally{R.water.visible=visible}};}')==1, 'Expected original V89 mutual hide pair'
s="import {installReflectionFootprintV89} from './reflection-footprint-v89.js';\n"+s
needle="window.act34BootTrace.push('review exposed');window.act34Review={";assert s.count(needle)==1
s=s.replace(needle,"""let reflectionV89=null;
async function prepareReflectionV89(){
 if(query.get('reflection89')!=='review')throw Error('Explicit reflection89=review required');
 if(reflectionV89)reflectionV89.dispose();reflectionV89=null;
 if(!R.water||!mirror)throw Error('Exact V89 paired native receivers required');
 const api=await installReflectionFootprintV89(R.renderer,scene,R.camera,[R.water,mirror],{mode:'profile',rangeRoots:[wgroup,ground,rail]});
 const proof=api.audit();if(!proof.profiles.includes('waterV44')||!proof.profiles.some(x=>x==='wetV56'||x==='wetV35')){api.dispose();throw Error('Exact reflection shader pair unavailable: '+JSON.stringify(proof));}reflectionV89=api;return proof;
}
window.act34BootTrace.push('review exposed');window.act34Review={prepareReflectionV89,reflectionV89Audit:()=>reflectionV89?.audit()??null,resetReflectionV89:()=>reflectionV89?.reset(),setReflectionV89:mode=>{if(!reflectionV89)throw Error('Prepare source-pinned reflection review after material toggles first');return reflectionV89.setMode(mode);},disposeReflectionV89:()=>{reflectionV89?.dispose();reflectionV89=null;},""")
(root/(OUT+'.js')).write_text(s);html=(root/(BASE+'.html')).read_text().replace(BASE+'.js',OUT+'.js');(root/(OUT+'.html')).write_text(html)
print(OUT,hashlib.sha256(s.encode()).hexdigest())
