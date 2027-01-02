"""Generate T2 from exact T1, correcting world height in all moods and
testing a bounded source-supported dusk inner-stack radiance adjustment.
Original T1 and V89 remain unchanged. No global scene gain/no copied pixels.
"""
from pathlib import Path
import argparse,hashlib
PINS={'shanghai-tower-worldheight-v89.js':'1771fac0db34953c010b61646a01976236f590aa38dabf71788777862f5cb0b3','act34-roam-v89-tower-t1.js':'71d13a61936722791d807d68543f43a53708395a853c2ce6c526c995c791d8eb','act34-roam-v89-tower-t1.html':'ec4967ccafe4bca1308fa9686498e5288063d6daf139d67e2303e7695b7df3d7'}
def once(s,old,new):
 if s.count(old)!=1:raise ValueError('Exact T1 token changed: '+old[:60])
 return s.replace(old,new,1)
def compose(root):
 for n,h in PINS.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('Exact T1 input changed '+n)
 s=(root/'shanghai-tower-worldheight-v89.js').read_text()
 s=once(s,'at physical world height. No new geometry, textures, live passes or broad\n * scene light changes. Only early dusk; day/night source programs retained.','at physical world height in all moods. Optional T2 dusk core radiance test;\n * no new geometry, textures, live passes or broad scene light changes.')
 s=once(s,'uniform float towerT1Enabled;','uniform float towerT1Enabled;\nuniform float towerTrueWorldHeight;')
 s=once(s,'vec3 core=vec3(.021,.028,.033)','vec3 core=vec3(.036,.047,.056)')
 s=once(s,'export function augmentTowerShaderT1(shader,uniform){','export function augmentTowerShaderT1(shader,uniform,heightUniform){')
 s=once(s,'shader.uniforms.towerT1Enabled=uniform;','shader.uniforms.towerT1Enabled=uniform;shader.uniforms.towerTrueWorldHeight=heightUniform;')
 s=once(s,'float h=(towerT1Enabled>.5)?','float h=(towerTrueWorldHeight>.5)?')
 s=once(s,'uniform={value:0};let enabled=false','uniform={value:0},heightUniform={value:0};let enabled=false')
 s=once(s,'augmentTowerShaderT1(sh,uniform);','augmentTowerShaderT1(sh,uniform,heightUniform);')
 s=once(s,"'-tower-T1-worldheight-v89'","'-tower-T2-worldheight-radiance-v89'")
 s=once(s,"enabled=on;uniform.value=enabled&&mode==='dusk'?1:0;","enabled=on;heightUniform.value=enabled?1:0;uniform.value=enabled&&mode==='dusk'?1:0;")
 s=once(s,'active:uniform.value===1,compiled,','active:uniform.value===1,physicalHeightActive:heightUniform.value===1,compiled,')
 base=(root/'act34-roam-v89-tower-t1.js').read_text()
 base=once(base,"from './shanghai-tower-worldheight-v89.js';","from './shanghai-tower-t2-worldheight-calibration.js';")
 h=once((root/'act34-roam-v89-tower-t1.html').read_text(),'act34-roam-v89-tower-t1.js','act34-roam-v89-tower-t2.js')
 (root/'shanghai-tower-t2-worldheight-calibration.js').write_text(s)
 (root/'act34-roam-v89-tower-t2.js').write_text(base);(root/'act34-roam-v89-tower-t2.html').write_text(h)
 print('T2',hashlib.sha256(s.encode()).hexdigest(),hashlib.sha256(base.encode()).hexdigest(),hashlib.sha256(h.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',required=True,type=Path);compose(p.parse_args().root)
