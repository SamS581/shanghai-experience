"""Reproduce the exact licensed Rocketbox V74 source acquisition. No auth required.
From the repository root, python scripts/v74-acquire-source.py /path/to/cache.
The complete official release ZIP is verified before extracting the listed rigs.
"""
import sys, pathlib, hashlib, subprocess, zipfile,json,os
cache=pathlib.Path(sys.argv[1]);cache.mkdir(parents=True,exist_ok=True)
pins=json.load(open('v74-source-pins.json'));base='https://github.com/ch-bas/rocketbox-threejs/releases/download/v0.3.1/'
urls={'mid.zip':'rocketbox-threejs-mid.zip','anims.zip':'rocketbox-threejs-animations.zip','thumbs.zip':'rocketbox-threejs-thumbs.zip','index.json':'index.json'}
def sha(b):return hashlib.sha256(b).hexdigest()
for name,remote in urls.items():
 p=cache/name
 if not p.exists() or sha(p.read_bytes())!=pins['archives'][name]:
  subprocess.run(['curl','-fL','--retry','2','--max-time','240',base+remote,'-o',str(p)],check=True)
 assert sha(p.read_bytes())==pins['archives'][name],name
out=pathlib.Path('v74-native-assets');out.mkdir(exist_ok=True)
for category,archive in [('models','mid.zip'),('animations','anims.zip')]:
 with zipfile.ZipFile(cache/archive) as z:
  for p in pins[category].values():
   b=z.read(p['file']);assert len(b)==p['bytes'] and sha(b)==p['sha256']
   (out/p['file']).write_bytes(b)
  for n in ['CREDITS.md','LICENSE-ROCKETBOX.md']:(out/n).write_bytes(z.read(n))
  if category=='animations':(out/'animation-index.json').write_bytes(z.read('index.json'))
for url,name in [('https://raw.githubusercontent.com/microsoft/Microsoft-Rocketbox/0943055db6ec570bcef9f2c8b41c9e5467c808f9/LICENSE.md','upstream-license.md'),('https://raw.githubusercontent.com/ch-bas/rocketbox-threejs/f0203b991d1ec3267fd05284efdf3f16c5f256f5/LICENSE','LICENSE-CONVERSION.md')]:
 p=cache/name;subprocess.run(['curl','-fL','--max-time','30',url,'-o',str(p)],check=True)
 if name.startswith('upstream'):assert p.read_text().split()==(out/'LICENSE-ROCKETBOX.md').read_text().split()
 else:(out/name).write_bytes(p.read_bytes())
print('Verified',len(pins['models']),'distinct source bodies and',len(pins['animations']),'source animation packs')
