#!/usr/bin/env python3
"""Add five exact environment-quality adapters to the optional V90 lab.
Do not enable all automatically: exclusive shader or review-scope owners
fail closed. Independent actual A/B then joint quality proof required.
"""
import argparse,hashlib
from pathlib import Path
from compose_act34_v90_environment_lab import once,between,API
PINS={
 'act34-roam-v90-environment-lab.js':'86145cc05573076782cea7e71346c0c831ebcbcc0d25941a393ceb4e72a9620c',
 'act34-roam-v90-environment-lab.html':'3e35fe8ccdd874400006e3f7e6653b81bef9e3709bae347e4b23044c542d702b',
 'act34-roam-v89-nanjing-stone-v56.js':'829fd0ec2ca6f975ec420c9fcb4c0d8ce6a72d17a51152acacdb467a5f78256f',
 'act34-roam-v91-bank-foliage.js':'e0b4e4eb62c3bf70c0e73a1f749e8250c8e75c74f16507222f2262fc47890f99',
 'act34-roam-v89-map-mirror.js':'f9196d39bd5963a4ae0a75fd863daa192e772747ae5dda58fa950f587d13bbe5',
 'act34-roam-v89-ceramic-fascia.js':'1c2f0bb0e3d03db5093ca4d0f1266b5da9824fd49c5dfc4e0301de2db2fa9d94',
 'act34-roam-v92-ferry-physical.js':'342938e3c961d7ec8a9edfdaa66e92d6d4d85df1b0226ec6f40ab01b343ff3d6',
}
OUT='act34-roam-v93-physical-lab'
def pinned(root,name):
 b=(root/name).read_bytes()
 if hashlib.sha256(b).hexdigest()!=PINS[name]:raise ValueError('Exact adapter pin changed: '+name)
 return b.decode()
def add_before(s,src,left,right):
 return once(s,right,left+between(src,left,right)+right)
def compose(root):
 a,h,n,b,m,p,f=[pinned(root,k) for k in PINS]
 import_rows=[
 ("import {patchNanjingStoneFinishV1} from './nanjing-stone-finish-v1.js';\nlet stoneFinish=null,stoneFinishError=null,stoneScope=null;",n),
 ("import {attachBankFoliageV91,loadBankFoliageV91} from './bank-foliage-v91.js';\nlet bankFoliageV91=null,bankFoliageV91Error=null;",b),
 ("import {prepareMapMirrorV89} from './map-mirror-hall-v89.js';\nimport {captureMapAtlasV89} from './map-mirror-capture-v89.js';",m),
 ("import {preparePalaceCeramicFasciaV1} from './palace-ceramic-fascia-v1.js';",p),
 ("import {prepareFerryCabinPhysical} from './ferry-cabin-physical-v1.js';",f)]
 for block,src in import_rows:
  if src.count(block)!=1 or block in a:raise ValueError('Invalid source imports')
 a='\n'.join(x[0] for x in import_rows)+'\n'+a
 draw='function drawWithProbe(...args){'
 b_update=between(b,draw,'streetCanyon?.setMode(args[5]);')
 m_update=between(m,draw,'streetCanyon?.setMode(args[5]);')
 assert b_update=='bankFoliageV91?.update(new T.Vector3(...toWorld(args[0],args[1],args[2])));'
 assert m_update=='if(mapMirrorReview&&mapMirrorMode!==args[5]){mapMirrorMode=args[5];mapMirrorReview.setMode(mapMirrorMode);}'
 a=once(a,draw,"let mapMirrorReview=null,mapMirrorMode=null;\n"+draw+b_update+m_update)
 fc_mode='ferryCabinLookdev?.setMode(args[5]);'
 assert f.count(fc_mode+'ferryPhysical?.syncMaterials();')==1
 a=once(a,fc_mode,fc_mode+'ferryPhysical?.syncMaterials();')
 # Namespace scopes; only one scoped scene visibility mask active.
 a=once(a,'let out=R.drawPose(...args);','applyStoneScope();let out=R.drawPose(...args);')
 a=add_before(a,n,'const stoneFinishRequested=',API)
 # NSF1 now binds lazily to already-selected native V56, not the
 # earlier V35 callback. Preserve exact ownership in both directions.
 a=once(a,"function prepareStoneFinish(){","function prepareStoneFinish(){if(reflectionV89)throw Error('Dispose R2 before preparing selected V56 NSF1');")
 a=once(a,"setFinish56:on=>{","setFinish56:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing selected V56 source');")
 a=once(a,"setContinuationReflection:on=>{","setContinuationReflection:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing source continuation');")
 a=once(a,'function setStoneScope(on){','function setStoneScope(on){if(on&&peacePlanarScope)throw Error("Restore PRP1 scope before NSF1 scope");')
 a=once(a,'function setPeacePlanarScope(on){','function setPeacePlanarScope(on){if(on&&stoneScope)throw Error("Restore NSF1 scope before PRP1 scope");')
 a=once(a,"setPaving33:on=>{","setPaving33:on=>{if(stoneFinish)throw Error('Dispose NSF1 before changing source paving');")
 a=once(a,"function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){","function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(stoneFinish)throw Error('NSF1 exclusive paving shader guard');")
 # NSF wraps the exact V70 receiver shader; R2 pins old V56 and cannot
 # be qualified in a lab with NSF attached, even if NSF toggle is off.
 a=once(a,"async function prepareReflectionV89(){","async function prepareReflectionV89(){if(stoneFinish)throw Error('NSF1 changes native wet-receiver shader; use separate exact R2 review');")
 # PCF2 needs native V85 material callbacks; DVB1 wraps overlapping trim.
 a=add_before(a,p,'const pcf1Requested=','if(R.physicalLighting30){')
 a=once(a,"if(pcf1Requested){try{","if(pcf1Requested){try{if(duskShaftRequested)throw Error('Use separate DVB1 or PCF1 source ownership review');")
 a=once(a,"setPalaceBrick:on=>{","setPalaceBrick:on=>{if(pcf1?.audit().enabled)throw Error('Disable PCF1 before changing native Brick');")
 # Native bank physical leaf proxy uses exact source root position,
 # source trunks retained and original bank chunks restored on disable.
 bankline="const bankChunks=query.get('bankChunks')==='v1'?createExactBankPlantingChunks(scene.getObjectByName('Prior-bank planting appearance trial'),{treesPerChunk:12,enabled:true}):null;"
 bankhook=between(b,bankline+'\n','const lazyModeGate=')
 a=once(a,bankline,bankline+'\n'+bankhook.rstrip())
 a=once(a,'setBankChunks:on=>bankChunks?.setEnabled(on)',"setBankChunks:on=>{if(bankFoliageV91?.audit().enabled)throw Error('Disable V91 foliage before altering source chunks');return bankChunks?.setEnabled(on)}")
 # MAP M1 static cached scene probes must not contaminate sole R2
 # direct-pass accounting. Native analytic pass has no extra render.
 a=add_before(a,m,'async function prepareMapMirrorReview(){',API)
 a=once(a,'async function captureMapReview(mode){','async function captureMapReview(mode){if(reflectionV89)throw Error("Dispose R2 before explicit MAP probes");')
 # Preserve original FPD1 + FCV1 source sync logic and mode-specific material borrowing.
 a=add_before(a,f,'const ferryPhysicalRequested=','const ferryPassengers=await buildF07Passengers')
 old='return ferryCabinLookdev.capture({renderer:R.renderer,scene:R.scene,deck,size:64,far:1400,hidden:[...hidden].filter(Boolean)});'
 new='ferryPhysical?.syncMaterials();const result=ferryCabinLookdev.capture({renderer:R.renderer,scene:R.scene,deck,size:64,far:1400,hidden:[...hidden].filter(Boolean)});ferryPhysical?.syncMaterials();return result;'
 assert f.count(new)==1
 a=once(a,old,new)
 a=once(a,'return ferryCabinLookdev.setEnabled(on);','const active=ferryCabinLookdev.setEnabled(on);ferryPhysical?.syncMaterials();return active;')
 a=once(a,'ferryCabinLookdev?.dispose();ferryCabinLookdev=null;','ferryCabinLookdev?.dispose();ferryCabinLookdev=null;ferryPhysical?.syncMaterials();')
 # Source-derived review fields, not application defaults.
 fields=[between(n,API,'ferryUpholsteryAudit:'),between(b,API,'ferryUpholsteryAudit:'),between(m,API,'ferryUpholsteryAudit:'),between(p,API,'ferryUpholsteryAudit:'),between(f,API,'ferryCabinLookdevAudit:')]
 a=once(a,API,API+''.join(fields))
 h=once(h,'act34-roam-v90-environment-lab.js',OUT+'.js')
 (root/(OUT+'.js')).write_text(a);(root/(OUT+'.html')).write_text(h)
 print('selected-V56 physical env lab',hashlib.sha256(a.encode()).hexdigest(),len(a.encode()))
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);args=p.parse_args();compose(args.root)
