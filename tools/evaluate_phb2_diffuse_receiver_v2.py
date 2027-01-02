"""Actual matched receiver relative-unit calibration; report-only fail closed."""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
import OpenEXR
ap=argparse.ArgumentParser();ap.add_argument('--receiver',type=Path,required=True);a=ap.parse_args();d=a.receiver
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest();r=json.loads((d/'receiver-run-report.json').read_text());assert r['actualRun'] and r['size']==[64,64] and r['seeds']==[137,719] and sha(d/'receiver-actual.exr')==r['actualEXRSHA256']
raw=OpenEXR.File(str(d/'receiver-actual.exr'),separate_channels=True).channels();rgb=lambda k:np.stack([raw[f'ViewLayer.{k}.{c}'].pixels for c in 'RGB'],-1).astype(np.float64)
C=rgb('DiffCol');rho=np.array(r['receiverColorLinear']);w=np.array([.2126,.7152,.0722]);Y=lambda a:a@w;Z=raw['ViewLayer.Depth.Z'].pixels
mask=(np.abs(Z-3.8)<.01)&(np.max(np.abs(C-rho),axis=-1)<.01);mask[:2]=False;mask[-2:]=False;mask[:,:2]=False;mask[:,-2:]=False
assert mask.sum()>3500,'Visible exact diffuse receiver mask unexpectedly incomplete'
out={'sourceReceiverReportSHA256':sha(d/'receiver-run-report.json'),'actualEXRSHA256':r['actualEXRSHA256'],'scope':'same exact synthetic relative diffuse Lambertian receiver, direct and indirect separately, raw color disabled times actual DiffCol vs actual scene-linear AOV, 60x60 interior','receiverMaskPixels':int(mask.sum()),'pass':{},'units':'Uncolored diffuse bake times material color should reproduce radiance; expected Three Lambert lightMap interpretation irradiance = PI * diffuse radiance; relative only.'}
fullBake=np.zeros((64,64,3),float);fullActual=np.zeros_like(fullBake)
for kind,passName in [('direct','DiffDir'),('indirect','DiffInd')]:
 rec=[q for q in r['artifacts'] if q['kind']==kind];assert len(rec)==2 and len({q['sha256'] for q in rec})==2
 vals=[]
 for q in rec:
  f=d/q['file'];assert sha(f)==q['sha256'];v=np.flipud(np.load(f));assert v.shape==(64,64,4) and np.all(v[:,:,3]>.5);vals.append(v[:,:,:3].astype(float))
 mean=(vals[0]+vals[1])*.5
 actual=C*rgb(passName);baked=C*mean
 bY=Y(baked)[mask];aY=Y(actual)[mask];ratio=bY.sum()/aY.sum()
 dif=Y(np.abs((vals[0]-vals[1])*C))[mask];noise=float(dif.sum()/max(1e-8,2*bY.sum()))
 rel=np.abs(bY-aY).sum()/max(1e-8,aY.sum())
 out['pass'][kind]={'actualMeanY':float(aY.mean()),'bakeMeanY':float(bY.mean()),'ratioOfSums':float(ratio),'meanAbsRelativeYError':float(rel),'independentSeedRelativeDifference':noise,'sourceInputsDifferent':True,'rawBakeSHA256':[q['sha256'] for q in rec]}
 fullBake+=baked;fullActual+=actual
totalRatio=float(Y(fullBake)[mask].sum()/Y(fullActual)[mask].sum());out['totalRatioOfSums']=totalRatio
# Explicit diagnostic quality bar; not an adjustment or compensation.
out['conventionAccepted']=abs(out['pass']['direct']['ratioOfSums']-1)<=.05 and abs(out['pass']['indirect']['ratioOfSums']-1)<=.15 and abs(totalRatio-1)<=.05
out['runtimeScaleSelected']=False;out['normalizationRecommendation']='No arbitrary global gain; if accepted, source bake preserving relative source rig is color-disabled diffuse radiance convention, use PI only if later exact runtime renderer A/B validates. If failed, diagnose source-unit mismatch before any binding.'
(d/'receiver-relative-unit-evaluation.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
if not out['conventionAccepted']:raise SystemExit(2)
