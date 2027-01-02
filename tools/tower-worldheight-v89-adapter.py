#!/usr/bin/env python3
"""Source-pinned optional native Shanghai Tower T1 diagnostic, no root source mutation."""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v89-ferry-cabin';OUT='act34-roam-v89-tower-t1'
PINS={BASE+'.js':'657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd',BASE+'.html':'80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59','pudong-preview-v31-skyline.js':'823dc2393cd47e7d9d88fa56f368540494fd899acc2c5829f25c05aaa2554131','pudong-architectural-glazing.js':'24d4e2f70af3168fd89474293bf1e75e15cd6366e42e2403c9d6683ff0617d2d','pudong-blueglass-v2.js':'a9403f4bf348664b5efc2a8b3ead7f79d4e5fbae27234ec05a86d5af7e87ba76'}
def once(s,old,new):
 if s.count(old)!=1:raise ValueError('unique exact V89 hook missing '+old[:60])
 return s.replace(old,new,1)
p=argparse.ArgumentParser();p.add_argument('--root',required=True,type=Path);r=p.parse_args().root.resolve()
for n,k in PINS.items():
 if hashlib.sha256((r/n).read_bytes()).hexdigest()!=k:raise ValueError('Exact V89 source changed '+n)
s="import {prepareTowerT1} from './shanghai-tower-worldheight-v89.js';\n"+(r/(BASE+'.js')).read_text()
s=once(s,"function drawWithProbe(...args){streetCanyon?.setMode(args[5]);","let towerT1=null,towerT1Mode=null,towerT1Scope=null;\nfunction drawWithProbe(...args){if(towerT1&&towerT1Mode!==args[5]){towerT1Mode=args[5];towerT1.setMode(towerT1Mode);}streetCanyon?.setMode(args[5]);")
s=once(s,'let out=R.drawPose(...args);','applyTowerT1Scope();let out=R.drawPose(...args);')
hook="window.act34BootTrace.push('review exposed');window.act34Review={"
s=once(s,hook,"""
const towerT1KeepNames=new Set(['Bund_•_eastern_skyline','Prior-bank planting appearance trial','Source-supported Pudong context architecture candidate','Distant bank activity and candidate recessed lighting','Source-bounded Convention Centre and MAP V3','MAP second sign tower (source-fitted ventilation housing)','Source conditioned Super Brand Mall V5','Source-observed MAP adjacent pale podium','Pudong Shangri-La original River Wing source-conditioned reconstruction','infinite world-direction sky background']);
const keepTowerT1=o=>towerT1KeepNames.has(o.name)||o.isLight||!!(o.isMesh&&o.material?.uniforms?.pureSkyTexture);
function applyTowerT1Scope(){if(!towerT1Scope)return;for(const o of scene.children)if(!keepTowerT1(o)){if(!towerT1Scope.has(o))towerT1Scope.set(o,o.visible);o.visible=false;}}
function setTowerT1Scope(on){if(query.get('towerT1')!=='review')throw Error('Explicit T1 review required');if(on&&!towerT1Scope){for(const name of ['Bund_•_eastern_skyline','Source-bounded Convention Centre and MAP V3'])if(scene.children.filter(o=>o.name===name).length!==1)throw Error('Missing source east root '+name);towerT1Scope=new Map(scene.children.map(o=>[o,o.visible]));applyTowerT1Scope();}else if(!on&&towerT1Scope){for(const [o,v] of towerT1Scope)o.visible=v;towerT1Scope=null;}return towerT1ScopeAudit();}
function towerT1ScopeAudit(){return {active:!!towerT1Scope,scope:'Native east assets and sky only; omit river/west/rail/ferry/actors. No reflection claim.',roots:scene.children.map(o=>({name:o.name,keep:keepTowerT1(o),visible:o.visible}))};}
async function prepareTowerT1Review(){if(query.get('towerT1')!=='review')throw Error('Explicit T1 review required');if(towerT1)return towerT1.audit();towerT1=await prepareTowerT1(scene,pudongReview.stagedSkylineBoot?.sha256);return towerT1.audit();}
"""+hook+"prepareTowerT1Review,setTowerT1:on=>{if(!towerT1)throw Error('T1 not prepared');return towerT1.setEnabled(on);},towerT1Audit:()=>towerT1?.audit()??null,setTowerT1Scope,towerT1ScopeAudit,")
(r/(OUT+'.js')).write_text(s);(r/(OUT+'.html')).write_text(once((r/(BASE+'.html')).read_text(),BASE+'.js',OUT+'.js'))
print(OUT,hashlib.sha256(s.encode()).hexdigest())
