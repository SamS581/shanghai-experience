"""Role-based linear physical render diagnostics; no ground-truth score.
OpenEXR 3.4.4 (coordinator verified helper) reads actual multi-layer files.
Masks from native first-hit projection approximate visible roles only.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
import OpenEXR
ap=argparse.ArgumentParser();ap.add_argument('--mask',type=Path,required=True);ap.add_argument('--source',type=Path,required=True);ap.add_argument('--phb',type=Path,required=True);ap.add_argument('--smoke-source',type=Path,required=True);ap.add_argument('--smoke-fixture',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
z=np.load(a.mask);x0,y0,x1,y1=z['crop'];old=z['sourceRoles'];new=z['candidateRoles'];ds=z['sourceDepth'];dn=z['candidateDepth'];valid=np.isfinite(ds)&np.isfinite(dn);delta=np.abs(ds-dn);sub={
 'newCeramic':new==4,'newClay':new==6,'newFrame':new==5,
 'changedDepth':valid&(delta>.01),'stableSourceFirstHit':valid&(delta<1e-4)&(old==new),
 'allCommonCrop':valid}
masks={}
for k,m in sub.items():f=np.zeros((410,640),bool);f[y0:y1,x0:x1]=m;masks[k]=f
Y=np.array([.2126,.7152,.0722]);sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
def audit(p,low):
 with OpenEXR.File(str(p),separate_channels=True) as f:
  c=f.channels()
  def get(prefix):return np.stack([c['ViewLayer.'+prefix+'.'+k].pixels for k in 'RGB'],axis=-1).astype(np.float64)
  combined=get('Combined');diff=get('DiffCol');gloss=get('GlossCol');direct=get('DiffDir')*diff;ind=get('DiffInd')*diff;gl=get('GlossDir')*gloss+get('GlossInd')*gloss;emit=get('Emit');env=get('Env');rec=direct+ind+gl+emit+env;res=np.abs((combined-rec)@Y)
  assert combined.shape[:2]==((205,320) if low else (410,640));assert np.isfinite(combined).all();assert res.max()<1e-5
  rows={}
  for k,m in masks.items():
   if low:m=m.reshape(205,2,320,2).sum((1,3))>=3
   count=int(m.sum())
   if not count:continue
   co=combined[m];l=co@Y;d=direct[m]@Y;i=ind[m]@Y;g=gl[m]@Y;e=emit[m]@Y;en=env[m]@Y;den=l.sum()
   rows[k]={'pixels':count,'meanLinearY':float(l.mean()),'linearYP10P50P90':np.percentile(l,[10,50,90]).tolist(),'meanLinearRGB':co.mean(0).tolist(),'meanRtoG':float(co[:,0].sum()/max(co[:,1].sum(),1e-12)),'weightedPassEnergyFractions':{k2:float(v.sum()/max(den,1e-12)) for k2,v in [('directDiffuse',d),('indirectDiffuse',i),('glossy',g),('emit',e),('env',en)]}}
  return {'fileSHA256':sha(p),'resolution':list(combined.shape[1::-1]),'exactPassRecombinationMaxYResidual':float(res.max()),'roles':rows}
r={'scope':'Exact source/PHB raw full renders and paired smoke raw EXRs. Native role masks geometric projected subset; low-res masks require 3/4 source pixels same role. No calibrated photometry or visual score.', 'sameHighResolutionCameraAndLightRig':True,'sameLowResolutionGeometryCameraExposureAndTotalRelativePower':True,'candidateProjectionMaskSHA256':sha(a.mask),'fullSource':audit(a.source,False),'fullPHB':audit(a.phb,False),'smokeOriginal':audit(a.smoke_source,True),'smokeLocalFixture':audit(a.smoke_fixture,True)}
a.out.write_text(json.dumps(r,indent=2));print(json.dumps(r,indent=2))
