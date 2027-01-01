"""Deterministic owner-private overlay: exact V8 assets, V10 compiled HTML/JS and small generated signage."""
from pathlib import Path
import argparse,hashlib,json,zipfile
p=argparse.ArgumentParser();p.add_argument('--runtime',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--source-commit',required=True);p.add_argument('--source-tree',required=True);a=p.parse_args()
files=['act34-heritage-v10.html','dist/act34-heritage-v10.js','heritage-v10-assets/aia-hanzi.png','heritage-v10-assets/cmb-hanzi.png','heritage-v10-assets/cmb-english.png','heritage-v10-assets/signs-manifest.json'];defhash=lambda b:hashlib.sha256(b).hexdigest();manifest={'baseRuntime':'Shanghai-Act34-Roam-V8.zip','baseRuntimeSha256':'94f5f8c0a3c126a02ab9c2ed9d08c49997d347f17ba5cf259a4e08400dcdd346','baseCommit':'e141e4c72b758aa2cb089a510ced52a04b19a5a0','sourceCommit':a.source_commit,'sourceTree':a.source_tree,'scope':'Optional experimental V10 west context over exact V8. Not release, no final photorealism. No private raw images. Original generated sign glyph textures included.','files':{f:{'bytes':(a.runtime/f).stat().st_size,'sha256':defhash((a.runtime/f).read_bytes())} for f in files}}
readme='''V10 experimental source-aligned western architecture and living-street context.
Extract this overlay into the SAME directory where exact Shanghai-Act34-Roam-V8.zip was extracted. Its Act34RoamV8 folder must merge; it does not replace V8 source or private assets. Use python -m http.server 8789 inside Act34RoamV8 and open http://localhost:8789/act34-heritage-v10.html?frontage=v10 . Use ?frontage=v9 for V9 comparator, or &probe=0 to isolate V10 mesh additions. &traffic=0 and &canopy=0 disable independent V9 features. No upload or deployment required. This is a private diagnostic, not final lifelike experience. All original V8 private asset attribution, owner-private restrictions and source rights remain unchanged. V10 road vehicles are anonymous original geometry, not actual traffic footage. Do not redistribute private artifacts or owner-provided photographic derivatives publicly without permission and source review.'''
a.out.parent.mkdir(parents=True,exist_ok=True)
with zipfile.ZipFile(a.out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
 for f,b in [(f,(a.runtime/f).read_bytes()) for f in files]+[('V10-README.txt',readme.encode()),('V10-manifest.json',json.dumps(manifest,indent=2).encode())]:
  info=zipfile.ZipInfo('Act34RoamV8/'+f,date_time=(2027,1,1,0,0,0));info.compress_type=zipfile.ZIP_DEFLATED;z.writestr(info,b,compresslevel=6)
with zipfile.ZipFile(a.out) as z:
 assert z.testzip() is None
 for f,m in manifest['files'].items():assert defhash(z.read('Act34RoamV8/'+f))==m['sha256']
print(a.out,a.out.stat().st_size,defhash(a.out.read_bytes()))
