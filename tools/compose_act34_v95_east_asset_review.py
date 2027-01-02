#!/usr/bin/env python3
"""A narrowly scoped actual source asset review, not a full scene rendering.
Uses exact V93 optional lab and hides unrelated west, river, ferry and actor
roots consistently before each native draw. Keeps real east geometry,
source bank foliage, MAP and all native lights/sky. Off restore required."""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v93-physical-lab';OUT='act34-roam-v95-east-asset-review'
JS='87c5e8167479fff2029776e35fbc38ba2b75858e54a989ffa4320a6d6b4c638d'
HTML='09dec1c932e6f1f75597bdbe4faab2a871df97cb4fe239b21cc725b7ee1c4a61'
def check(p,sha):
 b=p.read_bytes()
 if hashlib.sha256(b).hexdigest()!=sha:raise ValueError('Exact V93 review source changed')
 return b.decode()
def once(s,old,new):
 if s.count(old)!=1:raise ValueError('Unique hook missing: '+old[:60])
 return s.replace(old,new,1)
def compose(root):
 s=check(root/(BASE+'.js'),JS);h=check(root/(BASE+'.html'),HTML)
 hook="window.act34BootTrace.push('review exposed');window.act34Review={"
 block="""
let eastAssetScope=null;
const eastAssetNames=new Set(['Bund_•_eastern_skyline','Prior-bank planting appearance trial','V91 fixed source foliage depth slabs','Source-supported Pudong context architecture candidate','Distant bank activity and candidate recessed lighting','Source-bounded Convention Centre and MAP V3','MAP second sign tower (source-fitted ventilation housing)','Source conditioned Super Brand Mall V5','Source-observed MAP adjacent pale podium','Pudong Shangri-La original River Wing source-conditioned reconstruction','infinite world-direction sky background']);
function applyEastAssetScope(){
 if(!eastAssetScope)return;
 for(const o of scene.children)if(!eastAssetNames.has(o.name)&&!o.isLight&&!(o.isMesh&&o.material?.uniforms?.pureSkyTexture)){if(!eastAssetScope.has(o))eastAssetScope.set(o,o.visible);o.visible=false;}
}
function setEastAssetScope(on){
 if(query.get('eastAssetScope')!=='review')throw Error('Explicit eastAssetScope review required');
 if(on&&(stoneScope||peacePlanarScope))throw Error('Restore west-local scope before east asset review');
 if(on&&!eastAssetScope){
  for(const name of ['Bund_•_eastern_skyline','Prior-bank planting appearance trial','V91 fixed source foliage depth slabs','Source-bounded Convention Centre and MAP V3'])if(scene.children.filter(o=>o.name===name).length!==1)throw Error('Missing exact source east root '+name);
  eastAssetScope=new Map(scene.children.map(o=>[o,o.visible]));applyEastAssetScope();
 }else if(!on&&eastAssetScope){for(const [o,v] of eastAssetScope)o.visible=v;eastAssetScope=null;}
 return eastAssetScopeAudit();
}
function eastAssetScopeAudit(){
 return {active:!!eastAssetScope,roots:scene.children.map(o=>({name:o.name,type:o.type,visible:o.visible,keep:eastAssetNames.has(o.name)||o.isLight||!!(o.isMesh&&o.material?.uniforms?.pureSkyTexture)})),scope:'Named actual source east geometry, geometry-dependent lights and sky only; water, west complex, ferry, rail, actors absent. Not a complete city or reflection view.'};
}
"""
 s=once(s,hook,block+hook+"setEastAssetScope,eastAssetScopeAudit,")
 s=once(s,'let out=R.drawPose(...args);','applyEastAssetScope();let out=R.drawPose(...args);')
 s=once(s,'function setStoneScope(on){','function setStoneScope(on){if(on&&eastAssetScope)throw Error("Restore east asset scope before stone scope");')
 s=once(s,'function setPeacePlanarScope(on){','function setPeacePlanarScope(on){if(on&&eastAssetScope)throw Error("Restore east asset scope before PRP1 scope");')
 (root/(OUT+'.js')).write_text(s);(root/(OUT+'.html')).write_text(once(h,BASE+'.js',OUT+'.js'))
 print(hashlib.sha256(s.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);compose(p.parse_args().root)
