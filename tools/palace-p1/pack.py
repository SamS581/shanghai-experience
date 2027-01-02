from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
import hashlib,json,subprocess
p=Path('private')
def archive(title,entries):
 with ZipFile(p/f'PalaceP1-{title}.zip','w') as z:
  for target,path in entries.items():
   z.writestr(ZipInfo(target),Path(path).read_bytes(),compress_type=ZIP_DEFLATED)
def files(names):return {name:p/name for name in names.split()}
credits={'Three-LICENSE.txt':'node_modules/three/LICENSE','Meshoptimizer-LICENSE.txt':'node_modules/meshoptimizer/LICENSE.md','Basis-LICENSE.txt':'/usr/share/common-licenses/Apache-2.0','Liberation.txt':'/usr/share/doc/fonts-liberation/copyright','README.md':'README.md'}
archive('runtime',{**credits,**files('index.html preview.js palace.glb bounce.ktx2 dusk.hdr basis/basis_transcoder.js basis/basis_transcoder.wasm')})
archive('source',{**credits,**files('palace.blend geometry.glb master.glb ao.png bounce.png neutral.png normal.png roughness.png')})
if not (p/'quality.json').exists():raise ValueError('Run gate first')
archive('proof',{**files('eyes.json quality.json anchor.log compress2.log'),**{f.name:f for k in ('control','master','packed') for f in p.glob(k+'?.png')}})
subprocess.run(['montage',*[p/f'{k}{i}.png' for i in range(4) for k in ('control','packed')],'-tile','2x4','-geometry','750x600+2+2','-background','#222428','-quality','96',p/'PalaceP1-pairs.jpg'],check=True)
