"""Reconcile raw Three source corners to transformed Blender and fresh UV pins.
No rendering, no textures, no mutation of the runtime source.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--native',type=Path,required=True);ap.add_argument('--export',type=Path,required=True);ap.add_argument('--uv',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
q=json.loads((a.native/'audit.json').read_text());s=json.loads((a.export/'scene.json').read_text());u=json.loads((a.uv/'uv-audit.json').read_text())
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest()
digest=lambda b:hashlib.sha256(b.tobytes()).hexdigest()
assert u['sourceSceneSHA256']==sha(a.export/'scene.json') and s['PHB2']['newGeometryNoSourceLightUV']
org=np.array(s['frame']['origin']);native={m['role']:m for m in q['geometry']};out=[]
for r in u['meshes']:
 role=r['name'];m=native[role+'-new'];p=np.fromfile(a.native/m['position']['file'],'<f4').reshape(-1,3);n=np.fromfile(a.native/m['normal']['file'],'<f4').reshape(-1,3);N=r['nativeExpandedCornerCount'];assert len(p)==len(n)==N
 for k in m:
  if k=='role':continue
  assert sha(a.native/m[k]['file'])==m[k]['sha256']
 trans_p=np.stack([p[:,0]-org[0],-(p[:,2]-org[2]),p[:,1]],axis=-1).astype('<f4');trans_n=np.stack([n[:,0],-n[:,2],n[:,1]],axis=-1).astype('<f4')
 assert digest(trans_p)==r['sourcePositionSHA256'] and digest(trans_n)==r['sourceNormalSHA256']
 assert sha(a.uv/r['uvFile'])==r['uvSHA256'] and (a.uv/r['uvFile']).stat().st_size==N*8
 row={'role':role,'nativeExpandedCornerCount':N,'nativeTriangles':r['triangles'],'nativeSourceAttrs':{k:v['sha256'] for k,v in m.items() if isinstance(v,dict)},'packedTransformedPositionSHA256':r['sourcePositionSHA256'],'packedTransformedNormalSHA256':r['sourceNormalSHA256'],'freshUVFile':r['uvFile'],'freshUVBytes':r['uvBytes'],'freshUVSHA256':r['uvSHA256'],'fullAtlasWH':r['atlasSize'],'previewAtlasWH':r['previewAtlasSize'],'nativeOldUV2Absent':True,'exactSourceCornerMapping':True,'texturePin':'pending actual bake and visual selection'}
 assert 'uv2' not in row['nativeSourceAttrs']
 out.append(row)
doc={'sourcePHB2Commit':'fbdde1e8388d9dc9a49caaba11918d7d96b0fe5b','sourceModuleSHA256':'f1969cf5d24fe7af91aa1a2b615e43d0bfd00707f988fd0e8e4c7d6c84956b87','sourceDerivativeSHA256':'d5466da71c7806fd1b67a18afca8c7e97a0af8d658eed7b8502dedb0351fa31a','sourceNativeRoleAuditSHA256':sha(a.native/'audit.json'),'sourcePhysicalSceneJSONSHA256':sha(a.export/'scene.json'),'sourceAtlasReportSHA256':sha(a.uv/'uv-audit.json'),'status':'native UV only, no lightmap texture/result, no runtime binding','targets':out}
assert sum(r['nativeTriangles'] for r in out)==65372
a.out.write_text(json.dumps(doc,indent=2)+'\n');print(sha(a.out))
