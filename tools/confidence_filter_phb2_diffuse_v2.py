"""Conservative same-chart two-seed diffuse transport confidence filter.
Never fills missing texels, copies a camera image, changes global gain,
or converts an unverified zero into illumination. Unknown confidence stays
alpha zero. Raw independently seeded DIRECT/INDIRECT files remain source.
"""
import argparse,json,hashlib,warnings
from pathlib import Path
import numpy as np
W=np.array([.2126,.7152,.0722],dtype=np.float32)
Y=lambda a: a@W
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def neighbors(a,dy,dx,fill=0):
 out=np.full_like(a,fill);H,W=a.shape[:2];sy=slice(max(0,-dy),min(H,H-dy));sx=slice(max(0,-dx),min(W,W-dx));ty=slice(max(0,dy),min(H,H+dy));tx=slice(max(0,dx),min(W,W+dx));out[ty,tx]=a[sy,sx];return out
OFFSETS=[(dy,dx) for dy in [-1,0,1] for dx in [-1,0,1] if dy or dx]
def estimate_pair(A,B,owners,relative=.60):
 assert A.shape==B.shape and A.shape[:2]==owners.shape and A.shape[-1]==4
 assert np.isfinite(A).all() and np.isfinite(B).all()
 rgbA=np.maximum(A[:,:,:3],0);rgbB=np.maximum(B[:,:,:3],0)
 valid=(owners>0)&(owners<65535)&(A[:,:,3]>.5)&(B[:,:,3]>.5)&(A[:,:,:3].min(-1)>=-1e-6)&(B[:,:,:3].min(-1)>=-1e-6)
 positiveA=rgbA.max(-1)>1e-8;positiveB=rgbB.max(-1)>1e-8
 repeatedZero=valid&~positiveA&~positiveB
 bothPositive=valid&positiveA&positiveB;onePositive=valid&(positiveA!=positiveB)
 mean=(rgbA+rgbB)*.5;y0=Y(rgbA);y1=Y(rgbB);y=Y(mean);dy=np.abs(y0-y1)
 # This absolute floor is derived from actual repeat-positive role energy;
 # it does not modify any value or fabricate light at dark texels.
 floor=max(1e-8,float(np.median(y[bothPositive]))*.01) if bothPositive.any() else 1e-8
 agree=dy<=relative*y+floor
 hueAgree=np.abs(rgbA-rgbB).max(-1)<=.85*np.maximum(rgbA,rgbB).max(-1)+floor
 goodPositive=bothPositive&agree&hueAgree
 # Reject an isolated, inconsistent spike even if it just passed the global
 # discrepancy threshold. Only positives of exactly the same chart contribute
 # to the eight-neighbor local support; no crossing chart boundaries.
 labels=owners;neighbors_y=[]
 for dy0,dx0 in OFFSETS:
  yy=neighbors(y,dy0,dx0,np.nan);near=neighbors(goodPositive,dy0,dx0,False)&(neighbors(labels,dy0,dx0,0)==labels)
  neighbors_y.append(np.where(near,yy,np.nan))
 stack=np.stack(neighbors_y,axis=0);n=np.sum(np.isfinite(stack),axis=0)
 with warnings.catch_warnings():
  warnings.simplefilter('ignore',RuntimeWarning);med=np.nanmedian(stack,axis=0)
 spike=goodPositive&(n>=3)&(y>4*np.maximum(med,floor))&(dy>.30*y+floor)
 goodPositive&=~spike
 accepted=repeatedZero|goodPositive
 result=np.zeros_like(A,dtype=np.float32);result[:,:,:3][goodPositive]=mean[goodPositive];result[:,:,3]=accepted
 assert not result[:,:,:3][~accepted].any() and not result[:,:,:3][repeatedZero].any()
 # Optional same-chart bilateral low-frequency denoise only of already trusted
 # positives. Center weight 2, neighbors <= .5, reject dissimilar radiance
 # (outside a factor 2), never average with unknown or repeat-zero, preserve edges.
 accum=mean*2.;scale=np.full(y.shape,2.,dtype=np.float32)
 for dy0,dx0 in OFFSETS:
  rgbN=neighbors(mean,dy0,dx0,0);yN=Y(rgbN);near=goodPositive&neighbors(goodPositive,dy0,dx0,False)&(neighbors(labels,dy0,dx0,0)==labels)
  ratio=np.maximum(yN,floor)/np.maximum(y,floor);match=near&(ratio>=.5)&(ratio<=2.)
  weight=(.35 if dy0 and dx0 else .5)*np.exp(-4*np.abs(np.log(np.maximum(ratio,1e-9))));weight=np.where(match,weight,0).astype(np.float32)
  accum+=rgbN*weight[:,:,None];scale+=weight
 filtered=result.copy();filtered[:,:,:3][goodPositive]=(accum/scale[:,:,None])[goodPositive]
 assert np.array_equal(filtered[:,:,3],result[:,:,3]) and not filtered[:,:,:3][~accepted].any() and not filtered[:,:,:3][repeatedZero].any()
 def count(m):return int(m.sum())
 stats={'roleAbsoluteDisagreementFloorDerived':floor,'relativeSeedDisagreementGate':relative,'isolatedInconsistentSpikeGate':'same-chart 8-neighbor med, >=3 repeat-positive neighbors, center>4x med, seed difference>.30 mean+floor','sameChartOwnerCoverage':count((owners>0)&(owners<65535)),'bothRawAlphaOwnerValid':count(valid),'rawRepeatedZero':count(repeatedZero),'rawBothPositive':count(bothPositive),'unresolvedOneSeedPositive':count(onePositive),'rejectedSeedOrColorDisagreement':count(bothPositive&~agree|bothPositive&~hueAgree),'isolatedInconsistentSpikeRejected':count(spike),'acceptedPositive':count(goodPositive),'acceptedZero':count(repeatedZero),'acceptedTotal':count(accepted),'relativeGateSensitivity':{str(k):count(bothPositive&(dy<=k*y+floor)&hueAgree) for k in [.4,.6,.8]},'acceptedRawMedianY':float(np.median(Y(result[:,:,:3])[accepted])) if accepted.any() else None,'filteredPositiveChangeMeanAbsY':float(np.mean(np.abs(Y(filtered[:,:,:3])[goodPositive]-Y(result[:,:,:3])[goodPositive]))) if goodPositive.any() else None,'filteredPositiveNoUnknownFill':True}
 return result,filtered,stats
def combine(direct,indirect):
 assert direct.shape==indirect.shape
 valid=(direct[:,:,3]>.5)&(indirect[:,:,3]>.5)
 result=np.zeros_like(direct);result[:,:,:3][valid]=(direct[:,:,:3]+indirect[:,:,:3])[valid];result[:,:,3]=valid
 assert not result[:,:,:3][~valid].any()
 return result
def load_pass(d,role,tier,kind,samples,seed,source,uvsha,shape):
 name=f'{role}-{tier}-{kind}-seed{seed}-{samples}spp';m=json.loads((d/(name+'-report.json')).read_text());f=d/(name+'-fixture-diffuse-linear.npy')
 assert m['packedSHA256']==source and m['uvAuditSHA256']==uvsha and m['role']==role and m['tier']==tier and m['passKind']==kind and m['seed']==seed and m['samples']==samples and sha(f)==m['rawSHA256'] and m['worldStrength']==0. and m['sourceStreetLightsDisabled']==10 and m['lightTree'] and m['sourceSampleClampDirect']==0. and m['sourceSampleClampIndirect']==10.
 assert abs(m['sourceRelativeAreaRadiantPower']-1390.34163535)<.00001
 a=np.load(f,mmap_mode='r');assert a.shape==(*shape,4) and a.dtype==np.float32
 return a,m
def main():
 ap=argparse.ArgumentParser();ap.add_argument('--bake',type=Path,required=True);ap.add_argument('--charts',type=Path,required=True);ap.add_argument('--role',choices=['clay','ceramic','frame'],required=True);ap.add_argument('--tier',choices=['preview','full'],required=True);ap.add_argument('--samples',choices=[32,64],type=int,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 chart=json.loads((a.charts/'chart-owner-report.json').read_text());q=next(m for m in chart['meshes'] if m['role']==a.role);r=next(t for t in q['tiers'] if t['tier']==a.tier);f=a.charts/r['chartOwnerFile'];assert sha(f)==r['chartOwnerSHA256'];raw=np.load(f);owners=raw['owners'];assert owners.shape==tuple(r['atlasSize'][::-1])
 source='30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e';uvsha=chart['exactUVSourceSHA256']
 report={'role':a.role,'tier':a.tier,'samplesPerSeedPerPass':a.samples,'sourcePackedSHA256':source,'sourceUVReportSHA256':uvsha,'chartOwnerSHA256':sha(f),'sourceNativeCornerUVSHA256':q['exactNativeUVSHA256'],'noRuntimeScaleOrGainAdjustment':True,'visualSelected':False,'noBinding':True,'sourcePasses':{},'passStats':{}}
 results={};filtered={}
 for kind in ['direct','indirect']:
  A,m=load_pass(a.bake,a.role,a.tier,kind,a.samples,137,source,uvsha,owners.shape)
  B,n=load_pass(a.bake,a.role,a.tier,kind,a.samples,719,source,uvsha,owners.shape)
  assert m['rawSHA256']!=n['rawSHA256'],'Requested independent seeds produced identical raw output; do not assume confidence'
  rawA,filt,stats=estimate_pair(A,B,owners);results[kind]=rawA;filtered[kind]=filt
  report['sourcePasses'][kind]=[m['rawSHA256'],n['rawSHA256']];report['passStats'][kind]=stats
  for label,value in [('accepted-mean',rawA),('same-chart-filtered',filt)]:
   path=a.out/f'{a.role}-{a.tier}-{kind}-{label}.npy';np.save(path,value);report['passStats'][kind][label+'SHA256']=sha(path)
 combined=combine(results['direct'],results['indirect']);smoothed=combine(filtered['direct'],filtered['indirect']);assert np.array_equal(combined[:,:,3],smoothed[:,:,3])
 alpha=combined[:,:,3]>.5;zero=alpha&(combined[:,:,:3].max(-1)<=1e-8)
 report['combinedCoverage']={'acceptedTotal':int(alpha.sum()),'acceptedZero':int(zero.sum()),'acceptedPositive':int((alpha&~zero).sum()),'strictChartInteriorAccepted':int((alpha&(raw['interior']>0)).sum()),'strictChartInteriorSource':int((raw['interior']>0).sum()),'unknownNoInventedFill':int((~alpha).sum())}
 for label,value in [('combined-mean',combined),('combined-same-chart-filtered',smoothed)]:
  path=a.out/f'{a.role}-{a.tier}-{label}.npy';np.save(path,value);report[label]={'rawSHA256':sha(path),'file':path.name,'bytes':path.stat().st_size}
 (a.out/f'{a.role}-{a.tier}-hq-confidence-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
if __name__=='__main__':main()
