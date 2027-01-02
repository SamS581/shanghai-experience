"""Generate optional PRF1 diagnostic entry from exact V89 source. No source modifications."""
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
pinned(root/'nanjing-hotel-approach-v42.js','8915be8b1d7b182989a4a89e84096a2014bb29f0e8fba367e4a4215b1d87b355')
pinned(root/'reference/nanjing-hotel-approach-hn1.json','ce64e9277fabfd6096bb0c83fe55884bc00fc3b17ca75fea05467627c8909d9a')
s=pinned(base,'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd')
h=pinned(html,'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59')
def once(old,new):
 global s
 if s.count(old)!=1:raise ValueError(f'Unique source hook changed: {old[:90]}')
 s=s.replace(old,new,1)
s="import {prepareStreetFacadePRF1} from './street-facade-reflection-prf1.js';\nlet streetFacadePRF1=null,streetFacadePRF1Error=null,streetFacadePRF1Scope=null;\n"+s
once('function drawWithProbe(...args){streetCanyon?.setMode(args[5]);','function drawWithProbe(...args){streetFacadePRF1?.setMode(args[5]);streetCanyon?.setMode(args[5]);')
once('let out=R.drawPose(...args);','applyStreetFacadePRF1Scope();streetFacadePRF1?.beginPrimaryFrame(R.camera);let out=R.drawPose(...args);')
before="window.act34BootTrace.push('review exposed');window.act34Review={"
scope_module=r'''
// Optional exact source west-local scene: full native heritage/Palace,
// west context plus selected near structures, actual ground/street and wet
// mirror. No invented proxy, no hidden opposing Palace. East skyline,
// ferry/river and transient actors remain outside this bounded comparison.
const streetFacadePRF1Requested=query.get('streetFacadePRF1')==='review';
function streetFacadePRF1Keep(){
 const localRoots=[wgroup,peaceRetail?.group,ground,nanjing?.group,context.group,planting?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,no61Retail?.group,terminusContext?.group,rail,mirror,continuationLamps?.group].filter(Boolean);
 const keep=new Set();for(let x of localRoots){while(x.parent&&x.parent!==scene)x=x.parent;if(x.parent===scene)keep.add(x);}
 for(const o of scene.children)if(o.isLight||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture))keep.add(o);
 return keep;
}
function applyStreetFacadePRF1Scope(){
 if(!streetFacadePRF1Scope)return;
 for(const o of scene.children)if(!streetFacadePRF1Scope.keep.has(o)){if(!streetFacadePRF1Scope.snapshot.has(o))streetFacadePRF1Scope.snapshot.set(o,o.visible);o.visible=false;}
}
function setStreetFacadePRF1Scope(on){
 if(!streetFacadePRF1Requested)throw Error('PRF1 review not requested');
 if(streetFacadePRF1)throw Error('Dispose PRF1 before changing source visibility scope');
 if(on&&!streetFacadePRF1Scope){const keep=streetFacadePRF1Keep();if(![wgroup,ground,nanjing.group,context.group,peaceRetail.group].every(o=>{let x=o;while(x.parent&&x.parent!==scene)x=x.parent;return keep.has(x);}))throw Error('PRF1 exact west source missing');streetFacadePRF1Scope={keep,snapshot:new Map(scene.children.map(o=>[o,o.visible]))};applyStreetFacadePRF1Scope();}
 else if(!on&&streetFacadePRF1Scope){for(const [o,v] of streetFacadePRF1Scope.snapshot)o.visible=v;streetFacadePRF1Scope=null;}
 return streetFacadePRF1ScopeAudit();
}
function streetFacadePRF1ScopeAudit(){return {active:!!streetFacadePRF1Scope,westSourcePresent:!!(wgroup.visible&&ground.visible&&nanjing.group.visible&&context.group.visible),heritage:!!wgroup.visible,actualPaving:!!ground.visible,oppositePalaceGeometry:!!wgroup.visible&&wgroup.userData.nanjingHotelAudit.targetFaces.some(f=>f.kind==='palace'),sceneRoots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:streetFacadePRF1Scope?.keep.has(o)??null}))};}
function prepareStreetFacadePRF1Review(){
 if(!streetFacadePRF1Requested)throw Error('PRF1 review not requested');
 if(!peaceRetail?.audit().enabled||streetCanyon||query.get('peaceLowerProbe')==='review'||query.get('peaceVestibule')==='review'||query.get('sourceDepth')==='review')throw Error('PRF1 exact enabled PRV86 and exclusive material ownership required');
 try{
  streetFacadePRF1?.dispose();streetFacadePRF1=prepareStreetFacadePRF1({heritage:wgroup,worldEN,retail:peaceRetail,renderer:R.renderer,scene,hidden:[R.water,mirror,traffic.group,people.group,streetLife?.group,distinctPeople?.group,ferryPassengers?.group,riverTraffic?.group,modernWake?.group,ribbon,ferry?.vessel]});streetFacadePRF1.setMode(lastSelection.mode);streetFacadePRF1Error=null;return streetFacadePRF1.audit();
 }catch(e){streetFacadePRF1=null;streetFacadePRF1Error=String(e);throw e;}
}
function captureStreetFacadePRF1(face){if(!streetFacadePRF1||!peaceRetail?.audit().enabled)throw Error('PRF1 exact source selected first');if(!['nanjingMid','nanjingStart'].includes(lastSelection.name))throw Error('PRF1 source review station not supported');return streetFacadePRF1.capture(face,R.camera);}
'''
once(before,scope_module+before+"streetFacadePRF1Audit:()=>({requested:streetFacadePRF1Requested,error:streetFacadePRF1Error,review:streetFacadePRF1?.audit()??null}),prepareStreetFacadePRF1:prepareStreetFacadePRF1Review,captureStreetFacadePRF1,setStreetFacadePRF1:(face,on)=>{if(!streetFacadePRF1)throw Error('PRF1 unavailable');return streetFacadePRF1.setEnabled(face,on);},setStreetFacadePRF1Scope,streetFacadePRF1ScopeAudit,disposeStreetFacadePRF1:()=>{streetFacadePRF1?.dispose();streetFacadePRF1=null;},")
once("setPeaceRetail:on=>{if(!peaceRetail)throw Error('PRV86 unavailable');","setPeaceRetail:on=>{if(streetFacadePRF1)throw Error('Dispose PRF1 before changing source geometry ownership');if(!peaceRetail)throw Error('PRV86 unavailable');")
# root UCF1 competes with source glazing hooks
once("function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(!streetCanyonRequested)","function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(streetFacadePRF1)throw Error('Dispose PRF1 before UCF1');if(!streetCanyonRequested)")
entry=root/'act34-roam-v89-prf1.html';out=root/'act34-roam-v89-prf1.js'
if h.count('staged-dist/act34-roam-v89-ferry-cabin.js')!=1:raise ValueError('HTML entry source changed')
out.write_text(s);entry.write_text(h.replace('staged-dist/act34-roam-v89-ferry-cabin.js','staged-dist/act34-roam-v89-prf1.js'))
print(f'{out.name} {hashlib.sha256(out.read_bytes()).hexdigest()}')
print(f'{entry.name} {hashlib.sha256(entry.read_bytes()).hexdigest()}')
