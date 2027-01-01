"""Deterministic private V11 optional native runtime overlay. MIT notices included."""
from pathlib import Path
import argparse,hashlib,json,zipfile
p=argparse.ArgumentParser();p.add_argument('--runtime',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--source-commit',required=True);p.add_argument('--source-tree',required=True);a=p.parse_args();sha=lambda b:hashlib.sha256(b).hexdigest()
files=['act34-heritage-v11.html','dist/act34-heritage-v11.js']+[str(x.relative_to(a.runtime)) for d in ['heritage-v10-assets','heritage-v11-assets'] for x in sorted((a.runtime/d).iterdir()) if x.is_file()];manifest={'baseRuntime':'Shanghai-Act34-Roam-V8.zip','baseRuntimeSha256':'94f5f8c0a3c126a02ab9c2ed9d08c49997d347f17ba5cf259a4e08400dcdd346','baseCommit':'e141e4c72b758aa2cb089a510ced52a04b19a5a0','heritageBaseV10':'8d6018b63bfaa75c3d391201207d41762f3037a7','sourceCommit':a.source_commit,'sourceTree':a.source_tree,'scope':'Optional V11 animated human geometry and physical motion; diagnostic not final photorealism. Full Microsoft MIT notices accompany copies.','files':{f:{'bytes':(a.runtime/f).stat().st_size,'sha256':sha((a.runtime/f).read_bytes())} for f in files}}
readme='''V11 experimental original textured and skinned Microsoft Rocketbox humans (MIT commercial redistribution).
Extract into SAME parent as exact Shanghai-Act34-Roam-V8.zip, merging Act34RoamV8. V10 sign assets and V11 character assets included. Serve Act34RoamV8 with python -m http.server 8789; open http://localhost:8789/act34-heritage-v11.html?frontage=v11 . Use ?frontage=v10 or &people=0 to disable optional crowd. No root photos changed. Source geometry, prior source restrictions and V8 exact assets unchanged. Character models are licensed synthetic avatars, not captured visitor identities. Both MIT notice files MUST travel with copies. No definitive photorealism, hardware FPS or unrestricted sharing claim.''';a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for f,b in [(f,(a.runtime/f).read_bytes()) for f in files]+[('V11-README.txt',readme.encode()),('V11-manifest.json',json.dumps(manifest,indent=2).encode())]:
  i=zipfile.ZipInfo('Act34RoamV8/'+f,date_time=(2027,1,1,0,0,0));i.compress_type=zipfile.ZIP_DEFLATED;z.writestr(i,b,compresslevel=5)
with zipfile.ZipFile(a.out) as z:
 assert z.testzip() is None
 for f,m in manifest['files'].items():assert sha(z.read('Act34RoamV8/'+f))==m['sha256']
print(a.out,a.out.stat().st_size,sha(a.out.read_bytes()))
