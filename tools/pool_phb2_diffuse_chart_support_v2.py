"""Optional *separate* physically bounded chart neighborhood estimator.
Source pixels only, no old UV, no camera texture, no global gain, no filling
one-seed positive, known repeat-zero or unknown. Direct/indirect still separate.
Low-frequency local estimate is intentionally not an exact texel Monte Carlo
mean; source-visible qualification remains separate from this filter.
"""
import argparse,json,hashlib,warnings
from pathlib import Path
import numpy as np
from confidence_filter_phb2_diffuse_v2 import neighbors,combine,load_pass,Y,sha
def regional_pair(A,B,owners,radius,physicalRadiusM,relative=.60):
 assert A.shape==B.shape and A.shape[:2]==owners.shape and A.shape[-1]==4 and 1<=radius<=5
 assert 0<physicalRadiusM<=.120001 and np.isfinite(A).all() and np.isfinite(B).all()
 rgbA=np.maximum(A[:,:,:3],0);rgbB=np.maximum(B[:,:,:3],0)
 valid=(owners>0)&(owners<65535)&(A[:,:,3]>.5)&(B[:,:,3]>.5)&(A[:,:,:3].min(-1)>=-1e-6)&(B[:,:,:3].min(-1)>=-1e-6)
 positiveA=rgbA.max(-1)>1e-8;positiveB=rgbB.max(-1)>1e-8;repeatedZero=valid&~positiveA&~positiveB
 centerPositive=valid&positiveA&positiveB;onePositive=valid&(positiveA!=positiveB)
 joint=.5*(rgbA+rgbB);y=Y(joint)
 floor=max(1e-8,float(np.median(y[centerPositive]))*.01) if centerPositive.any() else 1e-8
 offsets=[(dy,dx) for dy in range(-radius,radius+1) for dx in range(-radius,radius+1) if dx*dx+dy*dy<=radius*radius]
 # Use actual jointly observed positive texels of the same chart only. First
 # compute local joint median; no unknown or zero contributes to its bright
 # support. Robust support is independent of which seed was brighter.
 values=[]
 for dy,dx in offsets:
  near=neighbors(centerPositive,dy,dx,False)&(neighbors(owners,dy,dx,0)==owners)
  values.append(np.where(near,neighbors(y,dy,dx,0),np.nan))
 stack=np.stack(values,axis=0);n=np.sum(np.isfinite(stack),axis=0)
 with warnings.catch_warnings():
  warnings.simplefilter('ignore',RuntimeWarning);med=np.nanmedian(stack,axis=0)
 del stack,values
 # Source chart has a geometrically bounded ~0.1m radius. Avoid averaging
 # a real abrupt intensity transition or a center firefly into its peers.
 # Both seeds share the same support, selected from their joint median.
 centerRatio=y/np.maximum(np.nan_to_num(med,nan=0.),floor)
 centerEligible=centerPositive&(n>=5)&(centerRatio>=1/3)&(centerRatio<=3.)
 WA=np.zeros_like(rgbA);WB=np.zeros_like(rgbB);sumW=np.zeros_like(y);sumW2=np.zeros_like(y);support=np.zeros_like(owners,dtype=np.uint16)
 sigma=max(radius/2.,.5)
 for dy,dx in offsets:
  ny=neighbors(y,dy,dx,0);near=neighbors(centerPositive,dy,dx,False)&(neighbors(owners,dy,dx,0)==owners)
  ratio=ny/np.maximum(np.nan_to_num(med,nan=0.),floor)
  use=centerEligible&near&(ratio>=1/3)&(ratio<=3.)
  weight=np.where(use,np.exp(-(dx*dx+dy*dy)/(2*sigma*sigma)),0).astype(np.float32)
  WA+=neighbors(rgbA,dy,dx,0)*weight[:,:,None];WB+=neighbors(rgbB,dy,dx,0)*weight[:,:,None];sumW+=weight;sumW2+=weight*weight;support+=use
 Abar=WA/np.maximum(sumW[:,:,None],1e-8);Bbar=WB/np.maximum(sumW[:,:,None],1e-8)
 Neff=sumW*sumW/np.maximum(sumW2,1e-8)
 mean=.5*(Abar+Bbar);y0=Y(Abar);y1=Y(Bbar);ym=Y(mean)
 diff=np.abs(y0-y1);colorAgree=np.abs(Abar-Bbar).max(-1)<=.85*np.maximum(Abar,Bbar).max(-1)+floor
 adequate=centerEligible&(support>=5)&(Neff>=4)
 acceptedPositive=adequate&(diff<=relative*ym+floor)&colorAgree
 # Accepted output is weighted mean of measured same-chart neighboring
 # radiance at a physically bounded support and same-color range, only at
 # already observed both-positive centers. No unknown or known-zero fill.
 result=np.zeros_like(A,dtype=np.float32);result[:,:,:3][acceptedPositive]=mean[acceptedPositive];result[:,:,3]=acceptedPositive|repeatedZero
 assert not result[:,:,:3][~(acceptedPositive|repeatedZero)].any() and not result[:,:,:3][repeatedZero].any() and not result[:,:,3][onePositive].any()
 count=lambda m:int(m.sum())
 stats={'method':'same-chart physically bounded two-seed regional diffuse estimate (both observed positive center only), no filling','radiusTexels':radius,'maxPhysicalRadiusMNominal':float(physicalRadiusM),'kernelSigmaTexels':sigma,'floorDerived':floor,'relativeSeedDisagreementGate':relative,'robustMedianSupportRange':[1/3,3.0],'eligibleMinSupport':5,'minimumEffectiveSupport':4.,'rawOwnerAlphaValid':count(valid),'rawRepeatedZero':count(repeatedZero),'rawBothPositive':count(centerPositive),'unknownOneSeedPositive':count(onePositive),'eligibleCenterWithAdequateLocalSupport':count(adequate),'rejectedPooledSeedDisagreement':count(adequate&~(diff<=relative*ym+floor)),'rejectedPooledColorDisagreement':count(adequate&~colorAgree),'acceptedPositive':count(acceptedPositive),'acceptedZero':count(repeatedZero),'acceptedTotal':count(acceptedPositive|repeatedZero),'validCenterEffectiveSupportMedian':float(np.median(Neff[acceptedPositive])) if acceptedPositive.any() else None,'acceptedPositiveMeanY':float(ym[acceptedPositive].mean()) if acceptedPositive.any() else None,'noUnknownOrRepeatedZeroFill':True}
 return result,stats
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--bake',type=Path,required=True);ap.add_argument('--charts',type=Path,required=True);ap.add_argument('--uv',type=Path,required=True);ap.add_argument('--role',choices=['clay','ceramic','frame'],required=True);ap.add_argument('--tier',choices=['preview','full'],required=True);ap.add_argument('--samples',choices=[32,64],type=int,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 chart=json.loads((a.charts/'chart-owner-report.json').read_text());q=next(m for m in chart['meshes'] if m['role']==a.role);r=next(t for t in q['tiers'] if t['tier']==a.tier);f=a.charts/r['chartOwnerFile'];assert sha(f)==r['chartOwnerSHA256'];raw=np.load(f);owners=raw['owners']
 u=json.loads((a.uv/'uv-audit.json').read_text());uvsha=chart['exactUVSourceSHA256'];assert sha(a.uv/'uv-audit.json')==uvsha
 uu=next(t for t in u['meshes'] if t['name']==a.role);density=uu['texelsPerMeter']*(.5 if a.tier=='preview' else 1.);radius=int(min(5,np.floor(.12*density)));assert radius>=1
 source='30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e'
 report={'role':a.role,'tier':a.tier,'samplesPerSeedPerPass':a.samples,'sourcePackedSHA256':source,'sourceUVReportSHA256':uvsha,'chartOwnerSHA256':sha(f),'sourceNativeCornerUVSHA256':q['exactNativeUVSHA256'],'noRuntimeScaleOrGainAdjustment':True,'visualSelected':False,'noBinding':True,'estimator':'separate physically bounded pooled two-seed actual observed positive chart-support only (not strict per-texel estimate)','strictEstimatorUnmodified':True,'sourcePasses':{},'passStats':{}}
 results={}
 for kind in ['direct','indirect']:
  A,m=load_pass(a.bake,a.role,a.tier,kind,a.samples,137,source,uvsha,owners.shape)
  B,n=load_pass(a.bake,a.role,a.tier,kind,a.samples,719,source,uvsha,owners.shape)
  assert m['rawSHA256']!=n['rawSHA256'],'Independent seeds must differ'
  result,stats=regional_pair(A,B,owners,radius,radius/density);results[kind]=result
  report['sourcePasses'][kind]=[m['rawSHA256'],n['rawSHA256']];report['passStats'][kind]=stats
  path=a.out/f'{a.role}-{a.tier}-{kind}-regional-pooled.npy';np.save(path,result);report['passStats'][kind]['regional-pooledSHA256']=sha(path)
 combined=combine(results['direct'],results['indirect']);alpha=combined[:,:,3]>.5;zero=alpha&(combined[:,:,:3].max(-1)<=1e-8)
 report['combinedCoverage']={'acceptedTotal':int(alpha.sum()),'acceptedZero':int(zero.sum()),'acceptedPositive':int((alpha&~zero).sum()),'strictChartInteriorAccepted':int((alpha&(raw['interior']>0)).sum()),'strictChartInteriorSource':int((raw['interior']>0).sum()),'unknownNoInventedFill':int((~alpha).sum())}
 path=a.out/f'{a.role}-{a.tier}-combined-regional-pooled.npy';np.save(path,combined);report['combined-regional-pooled']={'rawSHA256':sha(path),'file':path.name,'bytes':path.stat().st_size}
 (a.out/f'{a.role}-{a.tier}-hq-confidence-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()
