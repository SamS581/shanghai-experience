"""Summarize deterministic direct-light geometry proof against exact actual
raw AOV and both fixture-only stochastic bake seeds using predeclared spatial tiles.
No gains, no selecting on brightness, no renderer/runtime texture.
"""
import argparse,json,hashlib
from pathlib import Path
import OpenEXR,numpy as np
from scipy.ndimage import binary_erosion
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--native',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();W=np.array([.2126,.7152,.0722]);Y=lambda x:x@W
r=json.loads(a.native.read_text());rows=r['rows'];levels=r['levels'];N=str(levels[-1]);assert len(rows)==54
f=a.root/'actual/mid195.exr';p=a.root/'actual/mid195-phb2-visible-uv-cream.npz';d=a.root/'actual/mid195-phb2-actual-native-visibility.npz';assert sha(f)=='701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972'
with OpenEXR.File(str(f),separate_channels=False) as exr:raw={k:c.pixels.copy() for k,c in exr.channels().items()}
v=np.load(p);prior=np.load(d);Z=raw['ViewLayer.Depth.Z'];mask=binary_erosion(v['roles']==2,structure=np.ones((3,3),bool))&(prior['roles']==2)&(np.abs(prior['depthForwardM']-Z)<.07)&(Z<399.);coords=np.argwhere(mask);assert mask.sum()==718
colors=raw['ViewLayer.DiffCol'];D=Y(colors*raw['ViewLayer.DiffDir']);Dind=Y(colors*raw['ViewLayer.DiffInd']);weights=np.array([x['spatialWeight'] for x in rows]);assert weights.sum()==len(coords)
# Actual raw fixture-only direct bake probes at visible UV, both seeds, no selection
maps=sorted((a.root/'hq').glob('ceramic-full-direct*.npy'));assert len(maps)==2;arr=np.stack([np.load(x,mmap_mode='r') for x in maps]);H,WW=arr.shape[1:3];uv=v['visibleUV'][mask].astype(float);uvxy=uv*[WW,H]-.5;x=np.floor(uvxy[:,0]).astype(int);y=np.floor(uvxy[:,1]).astype(int);tx=uvxy[:,0]-x;ty=uvxy[:,1]-y;X=[np.clip(x,0,WW-1),np.clip(x+1,0,WW-1)];YY=[np.clip(y,0,H-1),np.clip(y+1,0,H-1)];bil=np.stack([(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty],axis=1);s=np.stack([arr[:,YY[0],X[0]],arr[:,YY[0],X[1]],arr[:,YY[1],X[0]],arr[:,YY[1],X[1]]],axis=2);assert np.all(s[:,:,:,3]>.5);vs=(s*bil[None,:,:,None]).sum(2);bakeY=Y(vs[:,:,:3]*colors[mask][None,:,:]);lc=np.array([x['actualDiffuseColorRGB'] for x in rows]);sampledY=np.array([D[x['y'],x['x']] for x in rows]);
get=lambda l,k='opaqueBoundWhiteDiffuseRGB':Y(np.array([x['levels'][str(l)][k] for x in rows])*lc[:,None,:])
pred=get(N);upper=get(N,'uncertainClearBoundWhiteDiffuseRGB');unocc=get(N,'unoccludedWhiteDiffuseRGB');gt=pred[:,0];st=pred[:,1]
# Equal fixed 8px tiles, compare approximate weighted predicted tile means vs all actual mask pixels.
tileRC=coords//8;rowtile=np.array([x['tileYX'] for x in rows]);tiles=[]
for t in np.unique(tileRC,axis=0):
 ii=np.all(tileRC==t,axis=1);jj=np.all(rowtile==t,axis=1);assert jj.any();ww=weights[jj];assert ww.sum()==ii.sum()
 tiles.append({'tileYX':t.tolist(),'actualMaskPixels':int(ii.sum()),'deterministicSamples':int(jj.sum()),'geomPredictedMeanY':float(gt[jj]@ww/ww.sum()),'aovNormalPredictedMeanY':float(st[jj]@ww/ww.sum()),'actualFullSourceDirectMeanY':float(D[mask][ii].mean()),'rawFixtureOnlySeedMeanY':[float(bakeY[k,ii].mean()) for k in range(2)]})
sy=r['syntheticReceiverRows'];sc=np.array([z['actualDiffuseColorRGB'] for z in sy]);pY=Y(np.array([z['predictedUncoloredRGB'] for z in sy])*sc);aY=Y(np.array([z['actualDiffuseUncoloredRGB'] for z in sy])*sc)
actualMean=float(D[mask].mean());bm=bakeY.mean(1);ratio=lambda q,den:float(q/max(den,1e-10));mean=lambda z:float(z@weights/weights.sum());qtl=lambda z:np.quantile(z,[0,.1,.5,.9,1]).tolist()
rs={'scope':'No rendered candidate/runtime atlas; role-gated deterministic geometric point direct Lambert, transparent-uncorrected bounds; actual raw source full includes other lights/world/material and Monte Carlo; stochastic fixture-only seed comparison is coarse diagnostic.', 'nativeReportSHA256':sha(a.native),'sourceSyntheticReceiver':{'samples':len(sy),'actualMeanY':float(aY.mean()),'predictedMeanY':float(pY.mean()),'ratioOfSums':ratio(pY.sum(),aY.sum()),'meanAbsoluteRelativeError':float(np.mean(abs(pY-aY)/np.maximum(aY,1e-8))),'maxRelativeError':float(np.max(abs(pY-aY)/np.maximum(aY,1e-8)))},'actualCeramic':{'allMaskPixels':int(mask.sum()),'representativeSamples':len(rows),'tileCount':len(tiles),'actualFullSourceAllRoleMeanDirectY':actualMean,'actualSourceAllRoleMeanIndirectY':float(Dind[mask].mean()),'sampledWeightedFullSourceDirectY':mean(sampledY),'rawFixtureOnlyAllRoleMeanY':bm.tolist(),'rawFixtureOnlySeedSHA256':[sha(m) for m in maps],'geomOpaqueWeightedPredictedY':mean(gt),'aovNormalOpaqueWeightedPredictedY':mean(st),'geomOptimisticUnknownTransparentY':mean(upper[:,0]),'geomUnoccludedY':mean(unocc[:,0]),'geomToActualFullAllRoleRatio':ratio(mean(gt),actualMean),'aovNormalToActualFullAllRoleRatio':ratio(mean(st),actualMean),'geomToRawFixtureSeedsMeanRatio':ratio(mean(gt),bm.mean()),'geomConservativeVisibilityFraction':ratio(mean(gt),mean(unocc[:,0])),'geoVsAOVNormalDotQuantiles':qtl([z['aovNormalGeometricDot'] for z in rows]),'normalSensitivityWeightedRelative':ratio(mean(abs(st-gt)),mean(gt)),'convergence':{},'tiles':tiles}}
for x,y in zip(levels,levels[1:]):
 u=get(x)[:,0];v=get(y)[:,0];rs['actualCeramic']['convergence'][f'{x}to{y}']={'weightedMeanYBefore':mean(u),'weightedMeanYAfter':mean(v),'weightedAbsoluteChangeRelativeToFinal':ratio(mean(abs(v-u)),mean(v)),'aggregateRatio':ratio(mean(v),mean(u)),'pointRelativeAbsoluteChangeQuantiles':qtl(abs(v-u)/np.maximum(v,1e-8))}
# Tile comparisons are uncalibrated direct field diagnostic, no promotion criterion.
for key in ('actualFullSourceDirectMeanY','rawFixtureOnlySeedMeanY'):
 rr=[]
 for z in tiles:
  ref=float(np.mean(z[key]));
  if z['actualMaskPixels']>=8 and ref>1e-5:rr.append(z['geomPredictedMeanY']/ref)
 rs['actualCeramic'][f'tileRatioQuantilesTo{key}']=qtl(rr) if rr else []
(a.out/'phb2-direct-area-diagnostic-summary.json').write_text(json.dumps(rs,indent=2));print(json.dumps({k:v if k!='actualCeramic' else {k:q for k,q in v.items() if k!='tiles'} for k,v in rs.items()},indent=2))
