"""Optional integrated West physical environment test, not a production default.
Combine exact PCR1/PHB2, source Peace relief, lower Palace and NPM1 daylight.
"""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v89-palace-phb2-clay-relative';OUT='act34-roam-v99-west-physical-review'
PINS={BASE+'.js':'8d298359da5972e0c8de3154478998a508bf1c231ff0f515bf5833f68562a38d',BASE+'.html':'4d54d5a1b7a7a12696d3f57f3012c70b094de3fa17ff20a321145fea1eb544ca','act34-roam-v94b-peace-relief.js':'0619b20a1f5e05aa3e1292f7dc3d84786785bf8abe8ff8c2061fadaf101b7be8','act34-roam-v94-palace-lower.js':'d81912614828e0ba18b2c7f8320fb36e4231b6df783bff60231fee23281ac7b8','act34-roam-v89-paving-physical.js':'421196635fdcb4bbcc431d4835bea104201a7d4472e1be93a6fd5a00d94fee77'}
API="window.act34BootTrace.push('review exposed');window.act34Review={"
def once(s,a,b):
 if s.count(a)!=1:raise ValueError('V99 exact source hook mismatch: '+a[:60])
 return s.replace(a,b,1)
def between(s,a,b):
 if s.count(a)!=1 or s.count(b)!=1:raise ValueError('V99 source boundaries changed '+a[:60])
 x=s.split(a,1)[1];return x.split(b,1)[0]
def compose(root):
 for n,h in PINS.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('V99 exact source changed '+n)
 s=(root/(BASE+'.js')).read_text();plr=(root/'act34-roam-v94b-peace-relief.js').read_text();lower=(root/'act34-roam-v94-palace-lower.js').read_text();npm=(root/'act34-roam-v89-paving-physical.js').read_text()
 # Source-only whole module and exact original lower Palace register.
 s=plr[:plr.index("import {patchNanjingStoneFinishV1}")]+ "const peacePlanar=null;\n"+ "import {preparePalaceLowerV94} from './palace-lower-v94.js';\nlet palaceLowerV94=null,palaceLowerV94Error=null;\n"+s
 s=once(s,"import {patchNanjingFinish56} from './nanjing-paving-v56.js';","import {patchNanjingFinish56} from './nanjing-paving-v56.js';\nimport {loadNPM1Visibility,installNPM1} from './nanjing-physical-paving-v1.js';")
 draw='function drawWithProbe(...args){'
 s=once(s,draw,draw+'palaceLowerV94?.setMode(args[5]);npm1?.setMode(args[5]);')
 s=once(s,'wetStone?.setMode(args[5]);let out=R.drawPose(...args);','wetStone?.setMode(args[5]);applyNPM1Scope();let out=R.drawPose(...args);')
 left='const palaceLowerV94Requested=';right='const palaceGrazingRequested='
 s=once(s,right,left+between(lower,left,right)+right)
 left='const npm1Requested=';right='const inlandLODRequested='
 s=once(s,right,left+between(npm,left,right)+right)
 left='async function preparePeaceLowerReliefReview(){'
 # Use NPM1's exact west scope rather than unrelated NSF1 scope;
 # PRP1 not imported by this composition and is explicitly absent.
 plrfunc=left+between(plr,left,API)
 plrfunc=once(plrfunc,'if(stoneScope)','if(npm1Scope)')
 left='function npm1Keep(){';right="window.act34BootTrace.push('review exposed');"
 scope=left+between(npm,left,right)
 scope=once(scope,'const roots=[wgroup,peaceRetail?.group,','const roots=[wgroup,peaceLowerRelief?.group,palaceLowerV94?.group,peaceRetail?.group,')
 lowerfields=between(lower,API,'ferryUpholsteryAudit:')
 npmfields=between(npm,API,'ferryUpholsteryAudit:')
 plrfields=between(plr,API,'stoneFinishAudit:')
 s=once(s,API,plrfunc+scope+API+lowerfields+npmfields+plrfields+"disposePHB2:()=>{if(phb2Clay)throw Error('Dispose PCR1 before PHB2');phb2?.dispose();phb2=null;exactRangeCull?.reset();},")
 for hook in ("setFinish56:on=>{","setPaving33:on=>{","setNanjingReflection35:on=>{","setInland:on=>{","setNorthFront:on=>{","setSouthFront:on=>{"):
  s=once(s,hook,hook+"if(npm1)throw Error('Dispose NPM1 before changing source paving or massing ownership');")
 s=once(s,'function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){',"function prepareStreetCanyon(gain=1.4,replace=.65,floorAmount=1){if(npm1||peaceLowerRelief)throw Error('Exact source paving and relief ownership guard');")
 for hook in ("setPCF1:on=>{","setPCF1Options:options=>{","setPalaceBrick:on=>{","setPalaceBake:on=>{"):
  s=once(s,hook,hook+"if(phb2)throw Error('Dispose PHB2 before upstream material/bake owner changes');")
 s=once(s,'return phb2.setEnabled(on)','const result=phb2.setEnabled(on);exactRangeCull?.reset();return result')
 h=once((root/(BASE+'.html')).read_text(),BASE+'.js',OUT+'.js')
 (root/(OUT+'.js')).write_text(s);(root/(OUT+'.html')).write_text(h)
 print('V99',hashlib.sha256(s.encode()).hexdigest(),hashlib.sha256(h.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);compose(p.parse_args().root)
