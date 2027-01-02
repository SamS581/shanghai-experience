"""Exact PHB2 candidate source adapter, separate optional day transport."""
from pathlib import Path
import hashlib,argparse
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
base=a.root/'act34-roam-v89-palace-hero-extension.js';raw=base.read_bytes();assert hashlib.sha256(raw).hexdigest()=='d5466da71c7806fd1b67a18afca8c7e97a0af8d658eed7b8502dedb0351fa31a';s=raw.decode()
def once(old,new):
 global s
 assert s.count(old)==1,old
 s=s.replace(old,new)
once("import {preparePalaceHeroExtensionV2} from './palace-hero-extension-v2.js';","import {preparePalaceHeroExtensionV2} from './palace-hero-extension-v2.js';\nimport {loadFDT1Assets,installFDT1} from './nanjing-facade-daylight-v1.js';")
once('function drawWithProbe(...args){streetCanyon?.setMode(args[5]);','function drawWithProbe(...args){fdt1?.setMode(args[5]);streetCanyon?.setMode(args[5]);')
once('wetStone?.setMode(args[5]);let out=R.drawPose(...args);','wetStone?.setMode(args[5]);applyFDT1Scope();let out=R.drawPose(...args);')
once("window.addEventListener('beforeunload',()=>phb2?.dispose(),{once:true});",'''const fdt1Requested=query.get('facadeDaylight')==='review';let fdt1=null,fdt1Error=null,fdt1Scope=null;
async function prepareFDT1(){
 if(!fdt1Requested)throw Error('FDT1 was not requested');if(fdt1)return fdt1.audit();
 if(!phb2?.audit().enabled||!pcf1?.audit().enabled||peaceRetail?.audit().enabled||streetCanyon||!cornerPC1Core||!hr2b)throw Error('FDT1 exact selected PHB2/PCF native mineral source with base Peace aperture ownership required');
 let tex=null;try{tex=await loadFDT1Assets();fdt1=await installFDT1(wgroup,tex);fdt1Error=null;return fdt1.audit();}catch(e){if(tex){tex.geometry.dispose();tex.transport.dispose();}fdt1Error=String(e);throw e;}
}
function fdt1Keep(){
 const roots=[wgroup,ground,nanjing?.group,context.group,planting?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,no61Retail?.group,terminusContext?.group,rail,mirror,continuationLamps?.group].filter(Boolean);
 const keep=new Set();for(let x of roots){while(x.parent&&x.parent!==scene)x=x.parent;if(x.parent===scene)keep.add(x);}for(const o of scene.children)if(o.isLight||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture))keep.add(o);return keep;
}
function applyFDT1Scope(){if(fdt1Scope)for(const o of scene.children)if(!fdt1Scope.keep.has(o)){if(!fdt1Scope.snapshot.has(o))fdt1Scope.snapshot.set(o,o.visible);o.visible=false;}}
function fdt1ScopeAudit(){return {active:!!fdt1Scope,sourceWest:!!(wgroup.visible&&ground.visible&&nanjing?.group.visible&&context.group.visible),sharedMirrorVisible:!!mirror.visible,roots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:fdt1Scope?.keep.has(o)??null}))};}
function setFDT1Scope(on){if(!fdt1Requested)throw Error('FDT1 not requested');if(on&&!fdt1Scope){const keep=fdt1Keep();if(![wgroup,ground,nanjing.group,context.group,mirror].every(o=>{let x=o;while(x.parent&&x.parent!==scene)x=x.parent;return keep.has(x);}))throw Error('FDT1 west source scope unavailable');fdt1Scope={keep,snapshot:new Map(scene.children.map(o=>[o,o.visible]))};applyFDT1Scope();}else if(!on&&fdt1Scope){for(const [o,v] of fdt1Scope.snapshot)o.visible=v;fdt1Scope=null;}return fdt1ScopeAudit();}
window.addEventListener('beforeunload',()=>{fdt1?.dispose();phb2?.dispose();},{once:true});''')
once("window.act34Review={phb2Audit:","window.act34Review={fdt1Audit:()=>({requested:fdt1Requested,error:fdt1Error,review:fdt1?.audit()??null}),prepareFDT1,setFDT1:o=>{if(!fdt1)throw Error('FDT1 unavailable');return fdt1.setOptions(o);},disposeFDT1:()=>{fdt1?.dispose();fdt1=null;},setFDT1Scope,fdt1ScopeAudit,phb2Audit:")
for pin in ["setPHB2:on=>{","setPCF1:on=>{","setPCF1Options:options=>{","setPalaceBake:on=>{","setPalaceBrick:on=>{","setSurveyCream:on=>{","setSurveyWarm:on=>{","setPeaceBake:on=>{","setPeaceRetail:on=>{","setInland:on=>{","setNorthFront:on=>{","setSouthFront:on=>{"]:
 once(pin,pin+"if(fdt1)throw Error('Dispose FDT1 before changing source geometry/material ownership');")
once('function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){','function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(fdt1)throw Error("FDT1 exclusive source shader guard");')
(a.out/'act34-roam-v89-facade-daylight.js').write_text(s)
html=(a.root/'act34-roam-v89-palace-hero-extension.html').read_text();assert html.count('act34-roam-v89-palace-hero-extension.js')==1;html=html.replace('act34-roam-v89-palace-hero-extension.js','act34-roam-v89-facade-daylight.js');(a.out/'act34-roam-v89-facade-daylight.html').write_text(html)
print('source',hashlib.sha256(s.encode()).hexdigest())
