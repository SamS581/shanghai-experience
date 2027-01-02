"""Combine independently source-pinned C1 convention and RSP1 water into
V97 actual native river scene; no default/main change."""
from pathlib import Path
import argparse,hashlib
BASE='act34-roam-v97-rsp1-river-review';OUT='act34-roam-v98-river-convention-review'
PINS={BASE+'.js':'fe5fba15d3ffc2788b53a5d92d1f65dac84e7d4b9021b02c56403030e7ce851e',BASE+'.html':'2ab33a3184cf371feb8c1e7d85ee617166c0a8419884b5768e2441174d5a8dd5','pudong-preview-v49-convention-c1.js':'37c36f97043fbb50cc80db3ae71913eaa222df7d74bcb2ea2ad5cd4547bd2c58','.slice-components-waterfront-v3/pudong-waterfront-quality-c1.js':'27d31c4988b0a587ad7ce8e651a6e4232ac2be0df608037af6102332e5227520','convention-c1-shaders.js':'f04b79c1ad3713c9a8ad6707d87a87365dff13a07b967c31d47ff214235f25d7'}
def once(s,a,b):
 if s.count(a)!=1:raise ValueError('V98 exact hook mismatch: '+a[:60])
 return s.replace(a,b,1)
def compose(root):
 for n,h in PINS.items():
  if hashlib.sha256((root/n).read_bytes()).hexdigest()!=h:raise ValueError('V98 exact source changed '+n)
 s=(root/(BASE+'.js')).read_text()
 s=once(s,'./pudong-preview-v49-smaa.js','./pudong-preview-v49-convention-c1.js')
 hook="window.act34BootTrace.push('review exposed');window.act34Review={"
 s=once(s,hook,hook+"conventionC1Audit:()=>R.conventionC1Audit(),setConventionC1:s=>R.setConventionC1(s),")
 h=once((root/(BASE+'.html')).read_text(),BASE+'.js',OUT+'.js')
 (root/(OUT+'.js')).write_text(s);(root/(OUT+'.html')).write_text(h)
 print('V98',hashlib.sha256(s.encode()).hexdigest(),hashlib.sha256(h.encode()).hexdigest())
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--root',type=Path,required=True);compose(p.parse_args().root)
