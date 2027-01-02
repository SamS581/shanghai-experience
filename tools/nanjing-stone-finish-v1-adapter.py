"""Generate a separate exact V89 shader comparison entry; never modify baseline."""
from pathlib import Path
import hashlib,argparse
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,default=Path('.'));a=ap.parse_args();root=a.root
def pinned(rel,sha):
 p=root/rel;b=p.read_bytes()
 if hashlib.sha256(b).hexdigest()!=sha:raise ValueError(f'Exact source pin changed: {rel}')
 return b
s=pinned('act34-roam-v89-ferry-cabin.js','657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd').decode()
h=pinned('act34-roam-v89-ferry-cabin.html','80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59').decode()
for name,sha in [('nanjing-paving-v35.js','038e731752ef7051b94b371a65aee761b1502fbdc5bb8ce9fa01468cebe8793e'),('nanjing-reflection-v70.js','df1f56c63cd8f1d16691ab243d3ea47210c93f3c75f4e391fa6bb744954ece46'),('nanjing-paving-v56.js','bb31af10bd83256e4f7976be2bcb5a37f9a8e66b4193e66bd0558588baa2c5cb'),('nanjing-v33-assets/normal.webp','89fcf7be98bb589b2c018e66b0d0622f19f2ba88e7add6748485d3ffa92ed2c2'),('nanjing-v33-assets/rough.webp','71c3cde6f6d2997c2ac5b3d1c72f69a4041c955195f3c301e194bf13210b3dbe'),('nanjing-v33-assets/stone.webp','f1b3dcced47344c579c7bd40f9f62516791b9550dc12fe437cad3e8ed0b2d69a')]:pinned(name,sha)
def once(old,new):
 global s
 if s.count(old)!=1:raise ValueError(f'Unique source hook changed: {old[:90]}')
 s=s.replace(old,new,1)
s="import {patchNanjingStoneFinishV1} from './nanjing-stone-finish-v1.js';\nlet stoneFinish=null,stoneFinishError=null,stoneScope=null;\n"+s
once('let out=R.drawPose(...args);','applyStoneScope();let out=R.drawPose(...args);')
before="window.act34BootTrace.push('review exposed');window.act34Review={"
scope_module=r'''
const stoneFinishRequested=query.get('stoneFinish')==='review';
function prepareStoneFinish(){
 if(!stoneFinishRequested)throw Error('NSF1 review not requested');
 if(stoneFinish)return stoneFinish.audit();
 try{
  if(query.get('wetfilm47')==='review'||query.get('streetCanyon')==='review'||query.get('sourceDepth')==='review'||!nanjingReflection35||!nanjingPaving33||!finish56?.audit().enabled)throw Error('NSF1 exact selected V56/V70 source required after source controls');
  stoneFinish=patchNanjingStoneFinishV1(nanjing.floor,mirror,{enabled:false,source:'v56'});stoneFinishError=null;return stoneFinish.audit();
 }catch(e){stoneFinishError=String(e);throw e;}
}
function stoneKeep(){
 const localRoots=[wgroup,peaceRetail?.group,ground,nanjing?.group,context.group,planting?.group,inland?.group,northFront?.group,southFront?.group,jialingFacade?.group,no61Retail?.group,terminusContext?.group,rail,mirror,continuationLamps?.group].filter(Boolean);
 const keep=new Set();for(let x of localRoots){while(x.parent&&x.parent!==scene)x=x.parent;if(x.parent===scene)keep.add(x);}
 for(const o of scene.children)if(o.isLight||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture))keep.add(o);
 return keep;
}
function applyStoneScope(){if(stoneScope)for(const o of scene.children)if(!stoneScope.keep.has(o)){if(!stoneScope.snapshot.has(o))stoneScope.snapshot.set(o,o.visible);o.visible=false;}}
function setStoneScope(on){if(!stoneFinishRequested)throw Error('NSF1 review not requested');if(on&&!stoneScope){const keep=stoneKeep();if(![wgroup,ground,nanjing.group,context.group,mirror].every(o=>{let x=o;while(x.parent&&x.parent!==scene)x=x.parent;return keep.has(x);}))throw Error('NSF1 exact source west scene missing');stoneScope={keep,snapshot:new Map(scene.children.map(o=>[o,o.visible]))};applyStoneScope();}else if(!on&&stoneScope){for(const [o,v] of stoneScope.snapshot)o.visible=v;stoneScope=null;}return stoneScopeAudit();}
function stoneScopeAudit(){return {active:!!stoneScope,sourceWest:!!(wgroup.visible&&ground.visible&&nanjing.group.visible&&context.group.visible),sharedMirrorVisible:!!mirror.visible,roots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:stoneScope?.keep.has(o)??null}))};}
'''
once(before,scope_module+before+"stoneFinishAudit:()=>({requested:stoneFinishRequested,error:stoneFinishError,review:stoneFinish?.audit()??null}),prepareStoneFinish,disposeStoneFinish:()=>{stoneFinish?.dispose();stoneFinish=null;},setStoneFinish:on=>{if(!stoneFinish)prepareStoneFinish();return stoneFinish.setEnabled(on);},setStoneScope,stoneScopeAudit,")
once("setPaving33:on=>{if(!paving33","setPaving33:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing source paving');if(!paving33") if "setPaving33:on=>{if(!paving33" in s else once("setPaving33:on=>{if(!nanjingPaving33","setPaving33:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing source paving');if(!nanjingPaving33")
once("setFinish56:on=>{if(!finish56)","setFinish56:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing selected V56 source');if(!finish56)")
once("function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(!streetCanyonRequested)","function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(stoneFinish)throw Error('NSF1 exclusive paving shader guard');if(!streetCanyonRequested)")
if h.count('staged-dist/act34-roam-v89-ferry-cabin.js')!=1:raise ValueError('HTML entry source changed')
js=root/'act34-roam-v89-nanjing-stone.js';html=root/'act34-roam-v89-nanjing-stone.html'
js.write_text(s);html.write_text(h.replace('staged-dist/act34-roam-v89-ferry-cabin.js','staged-dist/act34-roam-v89-nanjing-stone.js'))
for p in (js,html):print(p.name,hashlib.sha256(p.read_bytes()).hexdigest())
