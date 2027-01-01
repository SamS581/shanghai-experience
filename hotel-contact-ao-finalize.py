"""Conservative long-triangle masking, payload manifest and exact expanded attributes."""
import json,hashlib
from pathlib import Path
import numpy as np
root=Path('../ao-native');r=json.loads((root/'contact-ao-report.json').read_text());m=json.loads((root/'native-input.json').read_text());assert len(r['targets'])==3
def write(name,a):
 b=a.tobytes();(root/name).write_bytes(b);return {'name':name,'sha256':hashlib.sha256(b).hexdigest(),'bytes':len(b)}
for t in r['targets']:
 i=t['id'];src=next(x for x in m['rows'] if x['id']==i)
 p=np.fromfile(root/src['position']['name'],dtype='<f4').reshape(-1,3)
 n=np.fromfile(root/src['normal']['name'],dtype='<f4').reshape(-1,3)
 ix=np.fromfile(root/src['targetIndices']['name'],dtype='<u4')
 q=np.fromfile(root/t['near']['name'],dtype=np.uint8)
 assert len(p)==len(q)==t['vertices'] and len(ix)==t['triangles']*3
 # Every long triangle receives neutral vertex AO: avoid an unsupported
 # vertex-gradient smeared across an architectural facade. Apply neutrality
 # to identical position+normal tuples across UV seams.
 tri=ix.reshape(-1,3);v=p[tri]
 edges=np.linalg.norm(v-np.roll(v,1,axis=1),axis=-1).max(axis=1)
 mask=edges>1.2
 _,inv=np.unique(np.concatenate([p,n],axis=1),axis=0,return_inverse=True)
 ids=np.unique(tri[mask]);affected=np.isin(inv,np.unique(inv[ids]))
 prev=q.copy();q[affected]=255
 assert np.all(q[tri[mask]]==255)
 o=q[ix];t['longTriangleNeutralGuard']={'thresholdM':1.2,'triangles':int(mask.sum()),'neutralizedVertexTuples':int((q!=prev).sum()),'allLongTrianglesNeutral':True}
 t['finalPercentiles']=(np.percentile(q,[0,1,5,10,25,50,75,90,95,99,100])/255).tolist()
 t['finalNeutralFraction']=float((q==255).mean())
 t['near']=write('ao-'+str(i)+'-near.u8',q)
 t['original']=write('ao-'+str(i)+'-original.u8',o)
 assert np.array_equal(o,q[ix]);assert np.isfinite(q).all()
 print('AO FINAL',i,t['longTriangleNeutralGuard'],t['finalPercentiles'],flush=True)
(root/'contact-ao-final-report.json').write_text(json.dumps(r,indent=2))
asset={'sourcePin':r['sourcePin'],'targetIDs':[t['id'] for t in r['targets']],'sourceNearGLBSHA256':r['sourceNearGLBSHA256'],'radiusM':r['radiusM'],'targets':[{k:t[k] for k in ['id','sourceNativeSHA256','sourceOriginalSHA256','near','original']} for t in r['targets']]}
(root/'contact-ao-assets.json').write_text(json.dumps(asset,indent=2))
print('manifest sha',hashlib.sha256((root/'contact-ao-assets.json').read_bytes()).hexdigest())
