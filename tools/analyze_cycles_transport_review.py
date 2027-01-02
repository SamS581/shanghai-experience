#!/usr/bin/env python3
"""Actual Cycles pass decomposition on sparse source-native camera material
roles. No reference photo or synthetic geometry predictions; linear energy
fractions and residual, not photographic accuracy."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
import OpenEXR
def sha(p):return hashlib.sha256(Path(p).read_bytes()).hexdigest()
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--exr',type=Path,required=True);ap.add_argument('--exr-sha',required=True);ap.add_argument('--mask',type=Path,required=True);ap.add_argument('--mask-sha',required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
 if sha(a.exr)!=a.exr_sha or sha(a.mask)!=a.mask_sha:raise ValueError('Input source pin changed')
 a.out.mkdir(parents=True,exist_ok=True)
 c=OpenEXR.File(str(a.exr),separate_channels=True).channels()
 def rgb(k):
  q=np.stack([c['ViewLayer.'+k+'.'+x].pixels for x in 'RGB'],-1)
  if not np.isfinite(q).all():raise ValueError('Nonfinite EXR')
  return q
 def Y(x):return x@np.array([.2126,.7152,.0722])
 D,G=rgb('DiffCol'),rgb('GlossCol');raw=rgb('Combined')
 contributions={'diffuseDirect':D*rgb('DiffDir'),'diffuseIndirect':D*rgb('DiffInd'),'glossyDirect':G*rgb('GlossDir'),'glossyIndirect':G*rgb('GlossInd'),'emission':rgb('Emit'),'environment':rgb('Env')}
 y={k:Y(v) for k,v in contributions.items()};combined=Y(raw);r=combined-sum(y.values())
 mask=json.loads(a.mask.read_text());entries=mask['hits'];res={}
 for role in sorted({h['role'] for h in entries}):
  xy=np.array([h['xy'] for h in entries if h['role']==role])
  if len(xy)<20:continue
  x,y0=xy.T
  if min(x)<0 or min(y0)<0 or max(x)>=raw.shape[1] or max(y0)>=raw.shape[0]:raise ValueError('Mask outside EXR')
  total=float(combined[y0,x].sum());pix={k:v[y0,x] for k,v in y.items()}
  if total<=0:raise ValueError('Empty role')
  res[role]={'sparseNativeSamples':len(xy),'sumSceneLinearY':total,'energyFractions':{k:float(v.sum()/total) for k,v in pix.items()},'medianSceneLinearY':{k:float(np.median(v)) for k,v in pix.items()},'p10p90':{k:[float(i) for i in np.percentile(v,(10,90))] for k,v in pix.items()},'residualFraction':float(r[y0,x].sum()/total)}
 report={'rawEXRSha256':a.exr_sha,'nativeProjectionMaskSHA256':a.mask_sha,'maskScope':mask['summary']['scope'],'resolution':list(raw.shape[1::-1]),'wholeFrameSceneLinearYResidual':{'meanAbsolute':float(np.mean(np.abs(r))),'maxAbsolute':float(np.max(np.abs(r)))},'materialRoles':res,'limits':'Actual 32 spp raw, noise/hot samples, source lights/EV hypothesis not measured. Sparse native first-hit role masks omit street occluders and reflection; no calibrated photo energy metric. Diffuse direct contains world/fixture contributions, not separate light groups. Glossy camera-dependent; do not bake into albedo/diffuse irradiance.'}
 (a.out/'report.json').write_text(json.dumps(report,indent=2))
 # 4x4 box pooled in linear radiance to show broad transport rather
 # than Monte Carlo speckle. This is diagnostic, not new image detail.
 def pooled(v):
  h,w,_=v.shape;pad=(-h%4);q=np.pad(v,((0,pad),(0,0),(0,0)),mode='edge');q=q.reshape(q.shape[0]//4,4,w//4,4,3).mean(axis=(1,3));return np.repeat(np.repeat(q,4,0),4,1)[:h].astype(np.float32)
 for n,v in [('combined',raw),('diffuseDirect',contributions['diffuseDirect']),('diffuseIndirect',contributions['diffuseIndirect']),('glossy',contributions['glossyDirect']+contributions['glossyIndirect']),('emission',contributions['emission'])]:
  with OpenEXR.File({'compression':OpenEXR.ZIP_COMPRESSION,'type':OpenEXR.scanlineimage},{'RGB':pooled(v)}) as exr:exr.write(str(a.out/(n+'.exr')))
 print(json.dumps(report,indent=2))
if __name__=='__main__':main()
