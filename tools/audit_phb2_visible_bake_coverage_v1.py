"""Audit actual preview bakes at actual visible candidate center UVs.
No baked pixels copied into a camera texture and no visual selection.
"""
from pathlib import Path
import numpy as np,json,argparse,hashlib
import OpenEXR
from PIL import Image
from scipy.ndimage import binary_erosion
ap=argparse.ArgumentParser();ap.add_argument('--actual',type=Path,required=True);ap.add_argument('--bake',type=Path,required=True);ap.add_argument('--filtered',type=Path,required=True);a=ap.parse_args()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();vis=np.load(a.actual/'mid195-phb2-visible-uv-cream.npz');prior=np.load(a.actual/'mid195-phb2-actual-native-visibility.npz')
role=vis['roles'];uv=vis['visibleUV'];raw=OpenEXR.File(str(a.actual/'mid195.exr'),separate_channels=True).channels();Z=raw['ViewLayer.Depth.Z'].pixels;valid=(prior['roles']>=0)&(np.abs(prior['depthForwardM']-Z)<.07)&(Z<399.)
rgb=lambda k:np.stack([raw[f'ViewLayer.{k}.{c}'].pixels for c in 'RGB'],-1).astype(np.float64)
C=rgb('Combined');diffcol=rgb('DiffCol');D=diffcol*(rgb('DiffDir')+rgb('DiffInd'));w=np.array([.2126,.7152,.0722]);Y=lambda x:x@w
linear=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
display=linear(np.asarray(Image.open(a.actual/'mid195.png').convert('RGB')).astype(np.float64)/255)
filtered=linear(np.asarray(Image.open(a.filtered/'features.png').convert('RGB')).astype(np.float64)/255)
report={'scope':'candidate actual source center-ray visible UV lookup, depth gate and one-pixel role erosion, actual 8spp raw fixture-only diffuse atlas; no finished appearance or source photometry claim','nativeUVLookupSHA256':sha(a.actual/'mid195-phb2-visible-uv-cream.npz'),'actualSourceEXRSHA256':sha(a.actual/'mid195.exr'),'roles':{},'roleDisplayRatios':{}}
def rolemask(k):return binary_erosion(role==k,structure=np.ones((3,3),bool))&valid
for k,name in [(1,'clay'),(2,'ceramic'),(3,'frame'),(4,'source-cream')]:
 m=rolemask(k);row={'pixels':int(m.sum()),'rawLinearYMedian':float(np.median(Y(C[m]))),'rawLinearYMean':float(Y(C[m]).mean()),'rawDisplayRGBLinearMedian':np.median(display[m],axis=0).tolist(),'rawDisplayYLinearMedian':float(np.median(Y(display[m]))),'filteredDisplayRGBLinearMedian':np.median(filtered[m],axis=0).tolist(),'filteredDisplayYLinearMedian':float(np.median(Y(filtered[m]))),'diffuseColorMedian':np.median(diffcol[m],axis=0).tolist()}
 if k<4:
  p=a.bake/f'{name}-preview-fixture-diffuse-linear.npy';q=json.load(open(a.bake/f'{name}-preview-bake-report.json'));assert sha(p)==q['rawSHA256'];tex=np.load(p,mmap_mode='r');H,W=tex.shape[:2]
  c=uv[m].astype(np.float64)*[W,H]-.5;x=np.floor(c[:,0]).astype(int);y=np.floor(c[:,1]).astype(int);tx=c[:,0]-x;ty=c[:,1]-y
  X=[np.clip(x,0,W-1),np.clip(x+1,0,W-1)];Y0=[np.clip(y,0,H-1),np.clip(y+1,0,H-1)]
  values=np.stack([tex[Y0[0],X[0]],tex[Y0[0],X[1]],tex[Y0[1],X[0]],tex[Y0[1],X[1]]],axis=1)
  weights=np.stack([(1-tx)*(1-ty),tx*(1-ty),(1-tx)*ty,tx*ty],axis=1);sample=(values*weights[:,:,None]).sum(1)
  coverage=np.all(values[:,:,3]>.5,axis=1);nonzero=coverage&(sample[:,:3].max(-1)>1e-8)
  y_bake=Y(sample[:,:3]*diffcol[m]);y_actual=Y(D[m]);ratio=y_bake/np.maximum(y_actual,1e-7)
  row.update({'rawBakeSHA256':q['rawSHA256'],'allFourNeighborAlphaValidPixels':int(coverage.sum()),'alphaValidFraction':float(coverage.mean()),'positiveTransportPixels':int(nonzero.sum()),'positiveValidFraction':float(nonzero.mean()),'validZeroTransportPixels':int((coverage&~nonzero).sum()),'validPositiveUncoloredFixtureYQuantiles':np.percentile(Y(sample[:,:3])[nonzero],[10,50,90,95,99,100]).tolist() if nonzero.any() else [],'validPositiveTimesActualDiffColorVsActualTotalDiffuseYRatioQuantiles':np.percentile(ratio[nonzero],[10,50,90,95,99,100]).tolist() if nonzero.any() else [],'validPositiveExceedsActualTotalDiffuseBy2xFraction':float((ratio[nonzero]>2).mean()) if nonzero.any() else None,'validContributionExceedsActualBy2xPixels':int((nonzero&(ratio>2)).sum()),'zeroIsPhysicalZeroOrUnresolved8sppNotInventedFill':True})
 report['roles'][name]=row
for role_name in ['clay','ceramic','frame']:
 report['roleDisplayRatios'][role_name]={'filteredDisplayLinearYMedianOverSourceCream':report['roles'][role_name]['filteredDisplayYLinearMedian']/report['roles']['source-cream']['filteredDisplayYLinearMedian'],'rawDisplayLinearYMedianOverSourceCream':report['roles'][role_name]['rawDisplayYLinearMedian']/report['roles']['source-cream']['rawDisplayYLinearMedian'],'nativeRawRadianceMedianRatioToSourceCream':report['roles'][role_name]['rawLinearYMedian']/report['roles']['source-cream']['rawLinearYMedian']}
report['limitations']='Fixture-only color-disabled diffuse values sampled by candidate current visible ray, multiplied by corresponding actual diffuse albedo; full actual render also includes world/street. Ratios diagnose preview noise/normal-map/sampling/unit mismatch, not a strict inequality at each stochastic pixel. No calibrated fixture photometry, no photographic fidelity.'
(a.actual/'phb2-visible-bake-coverage-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
