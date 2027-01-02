"""Exact canonical V89 adapter; optional only, no default mutation."""
from pathlib import Path
import hashlib,argparse
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
base=a.root/'act34-roam-v89-ferry-cabin.js';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd';s=raw.decode()
def once(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
once("import {patchNanjingFinish56} from './nanjing-paving-v56.js';","import {patchNanjingFinish56} from './nanjing-paving-v56.js';\nimport {loadNPM1Visibility,installNPM1} from './nanjing-physical-paving-v1.js';")
once('function drawWithProbe(...args){streetCanyon?.setMode(args[5]);','function drawWithProbe(...args){npm1?.setMode(args[5]);streetCanyon?.setMode(args[5]);')
once("const inlandLODRequested=query.get('inland')==='review'&&query.get('inlandLOD')==='review';",'''const npm1Requested=query.get('physicalPaving')==='review';let npm1=null,npm1Error=null,npm1Scope=null;
async function prepareNPM1(){
 if(!npm1Requested)throw Error('NPM1 was not requested');if(npm1)return npm1.audit();
 if(!finish56?.audit().enabled||!nanjingReflection35?.audit().active||!northFront?.group.visible||!southFront?.group.visible||!inland?.audit().enabled)throw Error('NPM1 requires selected V56/V70 and mapped native west context');
 let texture=null;try{texture=await loadNPM1Visibility();npm1=installNPM1(nanjing.floor,mirror,texture);npm1Error=null;return npm1.audit();}catch(e){texture?.dispose();npm1Error=String(e);throw e;}
}
const inlandLODRequested=query.get('inland')==='review'&&query.get('inlandLOD')==='review';''')
once('wetStone?.setMode(args[5]);let out=R.drawPose(...args);','wetStone?.setMode(args[5]);applyNPM1Scope();let out=R.drawPose(...args);')
once("window.act34BootTrace.push('review exposed');",'''function npm1Keep(){
 const roots=[wgroup,peaceRetail?.group,ground,nanjing?.group,context.group,planting?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,no61Retail?.group,terminusContext?.group,rail,mirror,continuationLamps?.group].filter(Boolean);
 const keep=new Set();for(let x of roots){while(x.parent&&x.parent!==scene)x=x.parent;if(x.parent===scene)keep.add(x);}for(const o of scene.children)if(o.isLight||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture))keep.add(o);return keep;
}
function applyNPM1Scope(){if(npm1Scope)for(const o of scene.children)if(!npm1Scope.keep.has(o)){if(!npm1Scope.snapshot.has(o))npm1Scope.snapshot.set(o,o.visible);o.visible=false;}}
function npm1ScopeAudit(){return {active:!!npm1Scope,sourceWest:!!(wgroup.visible&&ground.visible&&nanjing?.group.visible&&context.group.visible),sharedMirrorVisible:!!mirror.visible,roots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:npm1Scope?.keep.has(o)??null}))};}
function setNPM1Scope(on){if(!npm1Requested)throw Error('NPM1 not requested');if(on&&!npm1Scope){const keep=npm1Keep();if(![wgroup,ground,nanjing.group,context.group,mirror].every(o=>{let x=o;while(x.parent&&x.parent!==scene)x=x.parent;return keep.has(x);}))throw Error('NPM1 west source scope unavailable');npm1Scope={keep,snapshot:new Map(scene.children.map(o=>[o,o.visible]))};applyNPM1Scope();}else if(!on&&npm1Scope){for(const [o,v] of npm1Scope.snapshot)o.visible=v;npm1Scope=null;}return npm1ScopeAudit();}
window.act34BootTrace.push('review exposed');''')
once("window.act34Review={ferryUpholsteryAudit:","window.act34Review={npm1Audit:()=>({requested:npm1Requested,error:npm1Error,review:npm1?.audit()??null}),prepareNPM1,setNPM1Scope,npm1ScopeAudit,setNPM1:o=>{if(!npm1)throw Error('NPM1 unavailable');return npm1.setOptions(o);},disposeNPM1:()=>{npm1?.dispose();npm1=null;},ferryUpholsteryAudit:")
once('function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){','function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(npm1)throw Error(\'NPM1 exclusive paving shader guard\');')
for pin in ["setFinish56:on=>{","setPaving33:on=>{","setNanjingReflection35:on=>{","setInland:on=>{","setNorthFront:on=>{","setSouthFront:on=>{"]:
 once(pin,pin+"if(npm1)throw Error('Dispose NPM1 before changing source paving or massing ownership');")
(a.out/'act34-roam-v89-paving-physical.js').write_text(s)
html=(a.root/'act34-roam-v89-ferry-cabin.html').read_text();assert html.count('act34-roam-v89-ferry-cabin.js')==1;html=html.replace('act34-roam-v89-ferry-cabin.js','act34-roam-v89-paving-physical.js');(a.out/'act34-roam-v89-paving-physical.html').write_text(html)
print('source',hashlib.sha256(s.encode()).hexdigest())
