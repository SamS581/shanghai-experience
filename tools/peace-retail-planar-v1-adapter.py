"""Generate optional PRP1 diagnostic entry from exact V89 source. No source modifications."""
from pathlib import Path
import hashlib,sys,argparse
ap=argparse.ArgumentParser()
ap.add_argument('--root',type=Path,default=Path('.'))
a=ap.parse_args();root=a.root
base=root/'act34-roam-v89-ferry-cabin.js';html=root/'act34-roam-v89-ferry-cabin.html'
def pinned(p,expected):
 b=p.read_bytes()
 if hashlib.sha256(b).hexdigest()!=expected:raise ValueError(f'Exact root source pin changed: {p}')
 return b.decode()
s=pinned(base,'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd')
h=pinned(html,'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59')
def once(old,new):
 global s
 if s.count(old)!=1:raise ValueError(f'Unique source hook changed: {old[:90]}')
 s=s.replace(old,new,1)
s="import {preparePeaceRetailPlanarV1} from './peace-retail-planar-v1.js';\nlet peacePlanar=null,peacePlanarError=null,peacePlanarScope=null;\n"+s
once('function drawWithProbe(...args){streetCanyon?.setMode(args[5]);','function drawWithProbe(...args){peacePlanar?.setMode(args[5]);streetCanyon?.setMode(args[5]);')
once('let out=R.drawPose(...args);','applyPeacePlanarScope();peacePlanar?.beginPrimaryFrame(R.camera);let out=R.drawPose(...args);')
before="window.act34BootTrace.push('review exposed');window.act34Review={"
scope_module=r'''
// Optional exact source west-local scene: full native heritage/Palace,
// west context plus selected near structures, actual ground/street and wet
// mirror. No invented proxy, no hidden opposing Palace. East skyline,
// ferry/river and transient actors remain outside this bounded comparison.
const peacePlanarRequested=query.get('peacePlanar')==='review';
function peacePlanarKeep(){
 const localRoots=[wgroup,peaceRetail?.group,ground,nanjing?.group,context.group,planting?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,no61Retail?.group,terminusContext?.group,rail,mirror,continuationLamps?.group].filter(Boolean);
 const keep=new Set();for(let x of localRoots){while(x.parent&&x.parent!==scene)x=x.parent;if(x.parent===scene)keep.add(x);}
 for(const o of scene.children)if(o.isLight||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture))keep.add(o);
 return keep;
}
function applyPeacePlanarScope(){
 if(!peacePlanarScope)return;
 for(const o of scene.children)if(!peacePlanarScope.keep.has(o)){if(!peacePlanarScope.snapshot.has(o))peacePlanarScope.snapshot.set(o,o.visible);o.visible=false;}
}
function setPeacePlanarScope(on){
 if(!peacePlanarRequested)throw Error('PRP1 review not requested');
 if(on&&!peacePlanarScope){const keep=peacePlanarKeep();if(![wgroup,ground,nanjing.group,context.group,peaceRetail.group].every(o=>{let x=o;while(x.parent&&x.parent!==scene)x=x.parent;return keep.has(x);}))throw Error('PRP1 exact west source missing');peacePlanarScope={keep,snapshot:new Map(scene.children.map(o=>[o,o.visible]))};applyPeacePlanarScope();}
 else if(!on&&peacePlanarScope){for(const [o,v] of peacePlanarScope.snapshot)o.visible=v;peacePlanarScope=null;}
 return peacePlanarScopeAudit();
}
function peacePlanarScopeAudit(){return {active:!!peacePlanarScope,westSourcePresent:!!(wgroup.visible&&ground.visible&&nanjing.group.visible&&context.group.visible),heritage:!!wgroup.visible,actualPaving:!!ground.visible,oppositePalaceGeometry:!!wgroup.visible&&wgroup.userData.nanjingHotelAudit.targetFaces.some(f=>f.kind==='palace'),sceneRoots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:peacePlanarScope?.keep.has(o)??null}))};}
function preparePeacePlanar(){
 if(!peacePlanarRequested)throw Error('PRP1 review not requested');
 if(!peaceRetail?.audit().enabled||streetCanyon||query.get('peaceLowerProbe')==='review'||query.get('peaceVestibule')==='review'||query.get('sourceDepth')==='review')throw Error('PRP1 exact enabled PRV86 and exclusive material ownership required');
 try{
  peacePlanar?.dispose();peacePlanar=preparePeaceRetailPlanarV1({retail:peaceRetail,renderer:R.renderer,scene,hidden:[R.water,mirror,traffic.group,people.group,streetLife?.group,distinctPeople?.group,ferryPassengers?.group,riverTraffic?.group,modernWake?.group,ribbon,ferry?.vessel]});peacePlanar.setMode(lastSelection.mode);peacePlanarError=null;return peacePlanar.audit();
 }catch(e){peacePlanar=null;peacePlanarError=String(e);throw e;}
}
function capturePeacePlanar(){if(!peacePlanar||!peaceRetail?.audit().enabled)throw Error('PRP1 exact source selected first');if(!['nanjingMid','nanjingStart'].includes(lastSelection.name))throw Error('PRP1 source review station not supported');return peacePlanar.capture(R.camera,lastSelection.mode);}
'''
once(before,scope_module+before+"peacePlanarAudit:()=>({requested:peacePlanarRequested,error:peacePlanarError,review:peacePlanar?.audit()??null}),preparePeacePlanar,capturePeacePlanar,setPeacePlanar:on=>{if(!peacePlanar)throw Error('PRP1 unavailable');return peacePlanar.setEnabled(on);},setPeacePlanarScope,peacePlanarScopeAudit,disposePeacePlanar:()=>{peacePlanar?.dispose();peacePlanar=null;},")
once("setPeaceRetail:on=>{if(!peaceRetail)throw Error('PRV86 unavailable');","setPeaceRetail:on=>{if(peacePlanar)throw Error('Dispose PRP1 before changing source geometry ownership');if(!peaceRetail)throw Error('PRV86 unavailable');")
# root UCF1 competes with source glazing hooks
once("function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(!streetCanyonRequested)","function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(peacePlanar)throw Error('Dispose PRP1 before UCF1');if(!streetCanyonRequested)")
entry=root/'act34-roam-v89-peace-planar.html';out=root/'act34-roam-v89-peace-planar.js'
if h.count('staged-dist/act34-roam-v89-ferry-cabin.js')!=1:raise ValueError('HTML entry source changed')
out.write_text(s);entry.write_text(h.replace('staged-dist/act34-roam-v89-ferry-cabin.js','staged-dist/act34-roam-v89-peace-planar.js'))
print(f'{out.name} {hashlib.sha256(out.read_bytes()).hexdigest()}')
print(f'{entry.name} {hashlib.sha256(entry.read_bytes()).hexdigest()}')
