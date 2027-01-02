"""Actual matched physical source EXR, same candidate visible source UV and
chart-aware source normalization. Aggregate in fixed 8/16/32-pixel view
tiles (no camera-derived light texture). No arbitrary gain or source claim.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from scipy.ndimage import binary_erosion
import OpenEXR
ap=argparse.ArgumentParser();ap.add_argument('--actual',type=Path,required=True);ap.add_argument('--charts',type=Path,required=True);ap.add_argument('--texture-root',type=Path,required=True);ap.add_argument('--role',choices=['clay','ceramic','frame'],required=True);ap.add_argument('--tier',choices=['preview','full'],required=True);ap.add_argument('--mode',choices=['raw-preview','hq'],required=True);ap.add_argument('--receiver',type=Path);ap.add_argument('--pass-kind',choices=['combined','direct','indirect'],default='combined');ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda f:hashlib.sha256(f.read_bytes()).hexdigest();W=np.array([.2126,.7152,.0722]);Y=lambda a:a@W
assert sha(a.actual/'mid195.exr')=='701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972'
raw=OpenEXR.File(str(a.actual/'mid195.exr'),separate_channels=True).channels();Z=raw['ViewLayer.Depth.Z'].pixels;rgb=lambda k:np.stack([raw[f'ViewLayer.{k}.{c}'].pixels for c in 'RGB'],-1).astype(float);diffcol=rgb('DiffCol');Ddirect=diffcol*rgb('DiffDir');Dindirect=diffcol*rgb('DiffInd');Dtotal=Ddirect+Dindirect;D={'combined':Dtotal,'direct':Ddirect,'indirect':Dindirect}[a.pass_kind]
v=np.load(a.actual/'mid195-phb2-visible-uv-cream.npz');prior=np.load(a.actual/'mid195-phb2-actual-native-visibility.npz')
role=v['roles'];uv=v['visibleUV'];k={'clay':1,'ceramic':2,'frame':3}[a.role];mask=binary_erosion(role==k,structure=np.ones((3,3),bool))&(prior['roles']>=0)&(np.abs(prior['depthForwardM']-Z)<.07)&(Z<399.)
chart=json.loads((a.charts/'chart-owner-report.json').read_text());q=next(m for m in chart['meshes'] if m['role']==a.role);r=next(t for t in q['tiers'] if t['tier']==a.tier);f=a.charts/r['chartOwnerFile'];assert sha(f)==r['chartOwnerSHA256'];owners=np.load(f)['owners'];H,Wd=owners.shape
receiverAccepted=False;recsha=None
if a.mode=='hq':
 assert a.receiver is not None
 rec=a.receiver/'receiver-relative-unit-evaluation.json';receiverAccepted=json.loads(rec.read_text())['conventionAccepted'];recsha=sha(rec);assert receiverAccepted,'Relative unit receiver calibration failed; no qualified transport claim'
 source=json.loads((a.texture_root/f'{a.role}-{a.tier}-hq-confidence-report.json').read_text());assert source['chartOwnerSHA256']==sha(f) and not source['visualSelected']
 if a.pass_kind=='combined':files=[(q,source[q]) for q in ['combined-mean','combined-same-chart-filtered','combined-regional-pooled'] if q in source]
 else:
  stats=source['passStats'][a.pass_kind]
  files=[(q,{'file':f'{a.role}-{a.tier}-{a.pass_kind}-{q}.npy','rawSHA256':stats[q+'SHA256']}) for q in ['accepted-mean','same-chart-filtered','regional-pooled'] if q+'SHA256' in stats]
else:
 assert a.tier=='preview' and a.pass_kind=='combined';b=a.texture_root/f'{a.role}-preview-bake-report.json';m=json.loads(b.read_text());files=[('raw-preview',{'file':f'{a.role}-preview-fixture-diffuse-linear.npy','rawSHA256':m['rawSHA256']})]
p=uv[mask].astype(float)*[Wd,H]-.5;x=np.floor(p[:,0]).astype(int);y=np.floor(p[:,1]).astype(int);tx=p[:,0]-x;ty=p[:,1]-y;X=[np.clip(x,0,Wd-1),np.clip(x+1,0,Wd-1)];Y0=[np.clip(y,0,H-1),np.clip(y+1,0,H-1)]
weights=np.stack([(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty],axis=1)
cornerOwner=np.stack([owners[Y0[0],X[0]],owners[Y0[0],X[1]],owners[Y0[1],X[0]],owners[Y0[1],X[1]]],axis=1)
chartValid=np.all(cornerOwner==cornerOwner[:,:1],axis=1)&(cornerOwner[:,0]>0)&(cornerOwner[:,0]<65535)
report={'scope':'actual PHB2 fixed source camera, native first-hit UV, eroded/depth-gated role mask; source full raw 32spp includes world/street, fixture-only atlas excludes them. Aggregate robust role view tiles, not a pixel inequality under stochastic noise. No gain, no selection.','mode':a.mode,'estimator':source.get('estimator','strict individual texel confidence') if a.mode=='hq' else 'raw-preview','role':a.role,'tier':a.tier,'passKind':a.pass_kind,'actualDirectFractionOfTotalRoleDiffuse':float(Y(Ddirect[mask]).sum()/max(1e-8,Y(Dtotal[mask]).sum())),'actualIndirectFractionOfTotalRoleDiffuse':float(Y(Dindirect[mask]).sum()/max(1e-8,Y(Dtotal[mask]).sum())),'sourceActualEXRSHA256':sha(a.actual/'mid195.exr'),'sourceNativeUVLookupSHA256':sha(a.actual/'mid195-phb2-visible-uv-cream.npz'),'chartOwnerSHA256':sha(f),'relativeReceiverAccepted':receiverAccepted,'relativeReceiverReportSHA256':recsha,'sourceRolePixels':int(mask.sum()),'sameChartFourCornerValidFraction':float(chartValid.mean()),'variants':{}}
for label,info in files:
 f=a.texture_root/info['file'];assert sha(f)==info['rawSHA256'];tex=np.load(f,mmap_mode='r');assert tex.shape==(H,Wd,4) and np.isfinite(tex).all()
 samples=np.stack([tex[Y0[0],X[0]],tex[Y0[0],X[1]],tex[Y0[1],X[0]],tex[Y0[1],X[1]]],axis=1);alphaValid=np.all(samples[:,:,3]>.5,axis=1)
 valid=alphaValid&chartValid;sample=(samples*weights[:,:,None]).sum(1)
 b=Y(sample[:,:3]*diffcol[mask])[valid];d=Y(D[mask])[valid];coords=np.argwhere(mask)[valid];positive=sample[:,:3].max(-1)[valid]>1e-8
 if not len(b):
  report['variants'][label]={'rawTextureSHA256':sha(f),'allAlphaCornerCoverage':float(alphaValid.mean()),'sameChartAndAlphaValidPixels':0,'sameChartAndAlphaCoverage':0.,'validZeroPixels':0,'validPositivePixels':0,'ratioOfSums':None,'fixedViewTileAggregates':{},'aggregateSourceNormalizationGate':False,'visibleCoverageGate':False,'qualifiedForSourceScopedRuntimeReview':False,'reason':'No complete same-chart confidence neighborhoods at visible strict role texels; source transport not qualified.'}
  continue
 ratio=float(b.sum()/max(1e-8,d.sum()));r={'rawTextureSHA256':sha(f),'allAlphaCornerCoverage':float(alphaValid.mean()),'sameChartAndAlphaValidPixels':int(valid.sum()),'sameChartAndAlphaCoverage':float(valid.mean()),'validZeroPixels':int((~positive).sum()),'validPositivePixels':int(positive.sum()),'meanAtlasTimesActualDiffColY':float(b.mean()),'meanActualTotalDiffuseY':float(d.mean()),'ratioOfSums':ratio,'medianBakeY':float(np.median(b)),'medianActualTotalY':float(np.median(d)),'fixedViewTileAggregates':{}}
 for size in [8,16,24,32]:
  q2=coords//size;_,idx=np.unique(q2,axis=0,return_inverse=True);count=np.bincount(idx);bs=np.bincount(idx,weights=b);ds=np.bincount(idx,weights=d)
  good=(count>=8)&(ds>=.001);q3=bs[good]/ds[good]
  r['fixedViewTileAggregates'][str(size)]={'tiles':int(good.sum()),'minRoleSamples':8,'minActualYSum':.001,'ratioPercentiles':[float(x) for x in np.percentile(q3,[10,50,90,95,100])] if len(q3) else [],'fractionAbove2':float((q3>2).mean()) if len(q3) else None}
 tile16=r['fixedViewTileAggregates']['16'];r['aggregateSourceNormalizationGate']=bool(.50<=ratio<=1.15 and tile16['tiles']>=5 and tile16['ratioPercentiles'][3]<=1.60)
 r['visibleCoverageGate']=bool(r['sameChartAndAlphaCoverage']>=.90)
 r['qualifiedForSourceScopedRuntimeReview']=bool(a.mode=='hq' and a.pass_kind=='combined' and receiverAccepted and r['aggregateSourceNormalizationGate'] and r['visibleCoverageGate'])
 report['variants'][label]=r
report['limits']='Per-role camera sample only, not full source/translated coverage, must review actual eye-height and no default. Unit receiver accepted only validates relative diffuse convention; no arbitrary frame gain or texture selection. Low-confidence and unobserved stay unbound.'
(a.out/(f'{a.role}-{a.tier}-{a.mode}'+('' if a.pass_kind=='combined' else '-'+a.pass_kind)+'-source-normalization-report.json')).write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
