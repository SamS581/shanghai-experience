"""Owner-private F07 standalone candidate, all assets exact and local."""
from pathlib import Path
import hashlib,zipfile,json,argparse
p=argparse.ArgumentParser();p.add_argument('out',type=Path);a=p.parse_args()
files=[Path('ferry-f07-review.html'),Path('dist/ferry-f07-review.js'),Path('private-assets/pudong-architectural-heroes-meshopt.glb')]
files += [Path('heritage-v11-assets')/n for n in ['mei_casual.glb','kenji_formal.glb','emma_casual.glb','ethan_casual.glb','ROCKETBOX-LICENSE.md','THIRD_PARTY_NOTICES.md','avatar-manifest.json']]
m={str(f):{'bytes':f.stat().st_size,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()} for f in files}
pins={'private-assets/pudong-architectural-heroes-meshopt.glb':'71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef','heritage-v11-assets/mei_casual.glb':'c30339ccb9acb7473c34a4a49017f6ff49424a1735bc531294dfc459cf4c0406','heritage-v11-assets/kenji_formal.glb':'31de4df0c6c1635e074c49f6c4bd485ce6185cc4214f82d0f01708b8f93ac4a9','heritage-v11-assets/emma_casual.glb':'919fb4468e3fdecf7b5fbd45cdff289e50d7ff8223c8433562090e066a77e3e8','heritage-v11-assets/ethan_casual.glb':'294bb3ffd472a580333bd64e2f78b2a68071593eb2b9204c6a58979067a5eb5c'}
for k,v in pins.items():assert m[k]['sha256']==v
about='''Shanghai: Dusk to Neon | F07 optional standing passenger candidate
OWNER PRIVATE (includes existing private city asset). Not a final visual release.
Extract F07 and serve locally: python -m http.server 8789
Open http://localhost:8789/ferry-f07-review.html?people=1 to enable 12 animated standing passengers. Omit query for empty F06 cabin. W/A/S/D movement, G guide, Space depart. Actual browser visual proof is pending; native CPU geometry/skin source proof passed.
No seated animation supplied. Authored anonymous examples, not measured passenger count. The F04/F05/F06 vessel/route/source appearance remain exact. All avatar licenses and source notices included in heritage-v11-assets.
'''
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 def write(name,data):
  info=zipfile.ZipInfo('F07/'+name,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,data,compresslevel=5)
 for f in files:write(str(f),f.read_bytes())
 write('README.txt',about.encode());write('manifest.json',json.dumps({'milestone':'F07','files':m},indent=2).encode())
with zipfile.ZipFile(a.out) as z:
 assert not z.testzip()
 for f,v in m.items():assert hashlib.sha256(z.read('F07/'+f)).hexdigest()==v['sha256']
print(a.out,a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest())
