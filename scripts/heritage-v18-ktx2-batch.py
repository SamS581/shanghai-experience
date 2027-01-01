"""Resumable single-thread KTX2 compact crowd candidate. Never trust a partially
written model: source and compiled GLB checksums plus all official map DFD
validation records must match before a previous artifact is reused.
"""
from pathlib import Path
import argparse,json,hashlib,subprocess,sys,os
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--basisu',type=Path,required=True);ap.add_argument('--one',default=None);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True);sha=lambda b:hashlib.sha256(b).hexdigest();src=a.source.resolve();out=a.out.resolve();encoder=a.basisu.resolve();assert sha(encoder.read_bytes())=='9c1377bd9350c862a59d49fd8f7ca5d8bb5718431a29104c983a651d8cb54a55','Unexpected encoder executable SHA';models=[]
for f in sorted(src.glob('*.glb')):
 if a.one and f.stem!=a.one:continue
 d=out/f.stem;d.mkdir(exist_ok=True);m=d/'ktx2-trial-manifest.json';g=d/f.name
 if m.exists() and g.exists():
  x=json.loads(m.read_bytes());assert x['sourceSHA256']==sha(f.read_bytes()) and x['ktx2GLBSHA256']==sha(g.read_bytes()) and x['basisuBinarySHA256']==sha(encoder.read_bytes()) and all(z['officialValidate'] for z in x['maps']);print('VERIFIED existing',f.name,flush=True)
 else:
  print('ENCODE single-thread',f.name,flush=True);subprocess.run([sys.executable,str(Path(__file__).with_name('heritage-v18-ktx2-trial.py')),'--source',str(f),'--out',str(d),'--basisu',str(encoder)],check=True,env={**os.environ,'OPENBLAS_NUM_THREADS':'1','OMP_NUM_THREADS':'1'});x=json.loads(m.read_bytes());assert x['sourceSHA256']==sha(f.read_bytes()) and x['ktx2GLBSHA256']==sha(g.read_bytes())
 models.append(x)
manifest={'models':models,'sourceCount':len(list(src.glob('*.glb'))),'completedModels':len(models),'mapCount':sum(len(x['maps']) for x in models),'allNonImageBufferViews':sum(x['exactNonImageBufferViews'] for x in models),'estimatedNativeBC7MipBytes':sum(x['estimatedNativeBC7MipBytes'] for x in models),'transportGLBBytes':sum(x['ktx2GLBBytes'] for x in models),'limits':'Official encoder validation, all map dimensions/mips and sRGB/linear DFD tags checked. Browser transcode and actual scene quality still pending. Compact WebP fallback retained.'};(out/'batch-manifest.json').write_text(json.dumps(manifest,indent=2));print('BATCH',manifest['completedModels'],'maps',manifest['mapCount'],'GPU estimated BC7 MiB',manifest['estimatedNativeBC7MipBytes']/1048576,flush=True)
