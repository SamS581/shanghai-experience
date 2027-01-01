"""Private source audit: actual rim fit and sparse corroborated surround.
The original was a capture-era temporary installation, not current surveyed architecture.
"""
from pathlib import Path
import argparse,zipfile,json,hashlib
p=argparse.ArgumentParser();p.add_argument('--archive',type=Path,default=Path('private/old-control/Bund-recovery-587-588-private.zip'));p.add_argument('--out',type=Path,default=Path('private/v6-sources/plaza-controls.json'));a=p.parse_args()
z=zipfile.ZipFile(a.archive)
def read(s):
 n=[x for x in z.namelist() if x.endswith(s)];assert len(n)==1
 return json.loads(z.read(n[0]))
r=read('south-plaza-structure-856/bowl-857-public.json');s=read('south-plaza-structure-856/surround-858-public.json')
assert r['minimumRimSeparationM']>.30
a.out.write_text(json.dumps({'sourceArchive':a.archive.name,'archiveSHA256':hashlib.sha256(a.archive.read_bytes()).hexdigest(),'bowl':r,'surround':s},indent=2))
print(r['topRingCenterWorldM'],r['topRadiusM'],s['corroboratedVoxelCenters'])
