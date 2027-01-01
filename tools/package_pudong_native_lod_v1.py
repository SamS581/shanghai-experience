"""Pack only predeclared CPU-qualified native index-only candidates; exact SHA validation."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
p=argparse.ArgumentParser()
for n in ['v1','v1-proof','v2','v2-proof','out']:p.add_argument('--'+n,required=True,type=Path)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
runs=[(a.v1,a.v1_proof,'pearl-lattice'),(a.v2,a.v2_proof,'shanghai-tower-shell')]
entries=[];combined=[];source_sha=None
for path,proof,slug in runs:
 j=json.loads((path/'lod-sweep.json').read_text());q=json.loads((proof/'projection-report.json').read_text());m=next(x for x in j['meshes'] if x['slug']==slug);r=next(x for x in q['meshes'] if x['slug']==slug)
 assert r['status']=='qualified CPU candidate; actual visual gate pending' and r['optInIndexCandidate'] and q['sourceSHA256']==j['sourceSHA256']
 if source_sha:assert j['sourceSHA256']==source_sha
 else:source_sha=j['sourceSHA256']
 name=r['optInIndexCandidate'];v=next(x for x in m['variants'] if x['filename']==name);ar=np.fromfile(path/name,dtype='<u4');assert ar.max()<65536 and hashlib.sha256(ar.tobytes()).hexdigest()==v['sha256'];b=ar.astype('<u2').tobytes();off=sum(map(len,combined));combined.append(b)
 entries.append({'meshName':m['sourceMesh'],'materialName':m['sourceMaterial'],'slug':slug,'sourceTriangles':m['sourceTriangles'],'sourceIndexSHA256':m['sourceIndexHash'],'sourceAttributeSHA256':{k:x['sha'] for k,x in m['sourceAttributes'].items()},'vertexCount':m['vertexCount'],'candidateTriangles':v['triangles'],'offsetBytes':off,'byteLength':len(b),'sha256':hashlib.sha256(b).hexdigest(),'minimumDistanceM':q['gates']['minimumCameraDistanceM'],'sourceGeometryErrorM':v['reportedCombinedErrorM']})
raw=b''.join(combined);(a.out/'pudong-native-lod-v1.uint16').write_bytes(raw)
manifest={'schema':'pudong-native-index-lod-v1','sourceSHA256':source_sha,'bytes':len(raw),'sha256':hashlib.sha256(raw).hexdigest(),'referenceCameraFovDeg':51,'referenceViewportHeightPx':720,'note':'Private index-only exact source vertex IDs, no new positions/textures. CPU projection qualified; actual visual gate pending. Near/dense view fallback exact.','entries':entries}
(a.out/'pudong-native-lod-v1.json').write_text(json.dumps(manifest,indent=2)+'\n');print(manifest['sha256'],manifest['bytes'])
