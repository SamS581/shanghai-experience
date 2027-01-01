"""Independent CPU decode audit of every source compact UASTC GLB map.
Predetermined codec-fidelity thresholds, not a photorealism metric. One thread,
private ephemeral decoded image files, retained JSON only. Per-model failures
mean keep WebP fallback until corrected; never promote on aggregate average.
"""
from pathlib import Path
import argparse,json,subprocess,sys,os,tempfile,hashlib
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--batch',type=Path,required=True);ap.add_argument('--unpacker',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
thresholds={'RGBMAEVisible':.025,'alphaThresholdMismatch':.005,'alphaMAE':.015,'normalMeanDegrees':3.,'normalP95Degrees':8.,'roughnessGreenMAE':.015};sha=lambda b:hashlib.sha256(b).hexdigest();records=[];fail=[]
for src in sorted(a.source.glob('*.glb')):
 model=src.stem;d=a.batch/model;codec=d/src.name;m=json.loads((d/'ktx2-trial-manifest.json').read_bytes());assert m['sourceSHA256']==sha(src.read_bytes()) and m['ktx2GLBSHA256']==sha(codec.read_bytes());result=a.out/(model+'.json')
 if result.exists():r=json.loads(result.read_bytes());assert r['sourceSHA256']==m['sourceSHA256'] and r['ktx2GLBSHA256']==m['ktx2GLBSHA256']
 else:
  with tempfile.TemporaryDirectory(dir=a.out) as temp:
   cmd=[sys.executable,str(Path(__file__).with_name('heritage-v18-ktx2-audit.py')),'--webp',str(src.resolve()),'--ktx2',str(codec.resolve()),'--unpacker',str(a.unpacker.resolve()),'--out',temp];subprocess.run(cmd,check=True,env={**os.environ,'OPENBLAS_NUM_THREADS':'1','OMP_NUM_THREADS':'1'},stdout=subprocess.DEVNULL);r=json.loads((Path(temp)/'ktx2-decoded-map-audit.json').read_bytes());r.update({'model':model,'sourceSHA256':m['sourceSHA256'],'ktx2GLBSHA256':m['ktx2GLBSHA256']});result.write_text(json.dumps(r,indent=2))
 local=[]
 for rec in r['metrics']:
  for k,lim in thresholds.items():
   if k in rec and rec[k]>lim:local.append({'model':model,'map':rec['name'],'metric':k,'value':rec[k],'max':lim})
 fail.extend(local);records.append({'model':model,'maps':len(r['metrics']),'pass':not local,'failures':local});print(model,'maps',len(r['metrics']),'pass',not local,flush=True)
summary={'thresholds':thresholds,'models':records,'totalMaps':sum(x['maps'] for x in records),'failedModels':[x['model'] for x in records if not x['pass']],'failures':fail,'limits':'Technical CPU map fidelity only, no browser/GPU or visual selection. Mip0 native decode compared in exact source material roles; lower-mip visual checks still needed.'};(a.out/'batch-decode-report.json').write_text(json.dumps(summary,indent=2));print('ALL',len(records),'maps',summary['totalMaps'],'failures',len(fail),flush=True)
