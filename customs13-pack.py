"""Package proofs and private derivative assets only, after running both browser tests."""
import sys,subprocess,json
from pathlib import Path
from zipfile import ZipFile,ZipInfo,ZIP_DEFLATED
p=Path('private')
q=Path('customs13-native.py').read_text().split("q='")[1].split("'")[0].replace('bootonly=1&','')
url='c13-v19.html?'+q+'&bank12=1&view13=1&customs13=1'
notice="""Private Act 3 architectural study. Map data © OpenStreetMap contributors, ODbL
https://www.openstreetmap.org/copyright
Stone material based on Poly Haven granite_tile_04 (CC0). See docs/CUSTOMS13.md
and the heritage source notes for reference provenance and limits.
Serve locally with python -m http.server 8000 --bind 127.0.0.1
Open http://127.0.0.1:8000/"""
def pack(label,root,patterns,info):
 with ZipFile(p/('Bund13-'+label+'.zip'),'w') as z:
  def add(path,b):z.writestr(ZipInfo(str(path)),b,compress_type=ZIP_DEFLATED)
  add('Bund13-'+label+'.txt',info.encode())
  if label!='proof':add('Bund13-'+label+'-THREE.txt',Path('node_modules/three/LICENSE').read_bytes())
  for pattern in patterns:
   files=sorted(root.glob(pattern))
   assert files,pattern
   for f in files:add(f.relative_to(root),f.read_bytes())
pack('review',Path('.'),['customs13.html','dist/customs13.js','private/v4-sources/street-controls.json','private/texture/*.webp','heritage-v10-assets/*.png','bank12-stone/*.webp'],notice+'customs13.html\nKeys 1–6. Compare customs13.html?customs13=0')
pack('V19-overlay',Path(sys.argv[1]),['c13-v19.html','dist/c13-v19.js','bank12-stone/*.webp'],'Restore into a fresh Act34RoamV19 copy.\n'+notice+url+'\nSet customs13=0 for the earlier version.')
for name,folder,stem,n in [('comparison','C13','view',6),('native','C13native','joined',3)]:
 frames=[p/folder/f'{stem}-{i}-{k}.jpg' for i in range(n) for k in (0,1)]
 data=json.loads((p/folder/('pairs.json' if n==6 else 'joined.json')).read_text())
 assert all(len(data[str(k)])==n for k in (0,1))
 subprocess.run(['montage',*frames,'-tile',f'2x{n}','-geometry','700x460+2+2' if n==6 else '+2+2','-background','#151720','-quality','96',p/('Bund13-'+name+'.jpg')],check=True)
pack('proof',p,['C13/view-*.jpg','C13/pairs.json','C13native/joined-*.jpg','C13native/joined.json','customs-tests-final.log'],'0 = prior HSBC. 1 = Customs and No.14 enabled. Eye height 1.65 m. Compare within pairs only.')
