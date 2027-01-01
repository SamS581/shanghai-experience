from pathlib import Path
import hashlib,json,io
import numpy as np
from PIL import Image
root=Path('../dusk-combined');out=Path('west-tile-candidates')
doc=json.load(open('west-tile-dependency-plan-v1.json'))
def sha(b):return hashlib.sha256(b).hexdigest()
def resize(p,target,role):
 data=p.read_bytes();im=Image.open(io.BytesIO(data));ar=np.asarray(im.convert('RGBA' if 'A' in im.getbands() else 'RGB')).astype(np.float32)/255
 if role=='color':
  ar[:,:,:3]=np.where(ar[:,:,:3]<=.04045,ar[:,:,:3]/12.92,((ar[:,:,:3]+.055)/1.055)**2.4)
 if ar.shape[2]==4:ar[:,:,:3]*=ar[:,:,3,None]
 a=np.stack([np.asarray(Image.fromarray(ar[:,:,i],mode='F').resize(target,Image.Resampling.LANCZOS)) for i in range(ar.shape[2])],axis=-1)
 if a.shape[2]==4:a[:,:,:3]/=np.maximum(a[:,:,3,None],1e-8)
 if role=='normal':
  n=a[:,:,:3]*2-1;n/=np.maximum(np.linalg.norm(n,axis=-1,keepdims=True),1e-8);a[:,:,:3]=n*.5+.5
 elif role=='color':
  a[:,:,:3]=np.where(a[:,:,:3]<=.0031308,np.maximum(a[:,:,:3],0)*12.92,1.055*np.maximum(a[:,:,:3],0)**(1/2.4)-.055)
 a=np.round(np.clip(a,0,1)*255).astype(np.uint8)
 q=out/f'{p.parent.name}--{p.stem}--{target[0]}x{target[1]}.webp';Image.fromarray(a).save(q,'WEBP',lossless=True,method=6,exact=True)
 check=np.asarray(Image.open(q).convert('RGBA' if a.shape[2]==4 else 'RGB'));assert np.array_equal(a,check)
 return dict(source=p.relative_to(root).as_posix(),sourceSha256=sha(data),sourceBytes=len(data),sourceDimensions=list(im.size),role=role,target=q.as_posix(),targetDimensions=list(target),bytes=q.stat().st_size,sha256=sha(q.read_bytes()),decodedPixelSha256=sha(a.tobytes()))
# Ancillary source photo atlases retain any alpha coverage + exact normalized UVs.
# Never touch calibrated depth / occlusion maps or signage. Do not select any of these without visual proof.
sources=[('private-assets/pudong-night-panels.jpg',(768,256)),('private-assets/ifc-night-panels-trial.jpg',(512,512)),('private-assets/pudong-waterfront-globes-v3.png',(512,512)),('private-assets/pudong-projected-local-charts.webp',(1024,1024)),('private-assets/pudong-projected-local-charts-3.webp',(1024,1024))]
extra=[resize(root/p,size,'color') for p,size in sources]
# Three pairs of repeatable PBR maps. Existing near-HR3 and actual V35 paving maps are NOT candidates.
# For general distant context, texture swaps must remain spatially scoped to actual source geometry or staged
# full reload before the camera enters the chosen native bounds. No global silent degradation.
for prefix in ['clean_asphalt','pavement_03','red_brick','street-bark']:
 for p in sorted((root/'private-assets/heritage-v7/texture').glob(prefix+'*.webp')):
  string=p.name.lower();role='normal' if ('normal' in string or 'nor_gl' in string) else 'roughness' if 'rough' in string else 'color'
  extra.append(resize(p,(512,512),role))
extra.append(resize(root/'private-assets/pudong-waterfront-globes-v3.png',(256,256),'color'))
doc['extraProxyCandidates']=extra
eligible=[r for r in extra if r['sourceBytes']>r['bytes'] and not (r['source'].endswith('pudong-waterfront-globes-v3.png') and r['targetDimensions']==[512,512])]
ancillary=sum(r['sourceBytes']-r['bytes'] for r in eligible if not r['source'].startswith('private-assets/heritage-v7'))
west=sum(r['sourceBytes']-r['bytes'] for r in eligible if r['source'].startswith('private-assets/heritage-v7'))
# Whole-world shell scenario assumes all far source texture transforms validated and initial visible material scopes proved.
# Conservative bank/wet 512 plus ancillary. This cannot count as actual transfer.
exactCode=json.load(open('staged-esm-report.json'))['stage1SkylineWest']['brotliBytes'];codeDelta=exactCode-506047
for sc in doc['projectedScenarios']:sc['v39CodeUpdatedProjectionBytes']=sc['projectedFirstLoadBytes']+codeDelta
doc['expandedBudgetProjection']={'actualEmittedV39CodeBrotliBytes':exactCode,'codeDeltaFromV36Bytes':codeDelta,'ancillaryProxySavingsBytes':ancillary,'repeatableWestProxySavingsBytes':west,'with512BankWetAndAllAdditionalProxyBytes':doc['projectedScenarios'][1]['projectedFirstLoadBytes']+codeDelta-ancillary-west,'with256BankWetAndAllAdditionalProxyBytes':doc['projectedScenarios'][0]['projectedFirstLoadBytes']+codeDelta-ancillary-west,'limitBytes':12*2**20,'remainingRequirements':'Spatially scoped material instances, prefetch full-resolution within source-derived distance/route gates, retain original fallback, exact source geometry and near maps, matched free-look/translation and reflection proof required. No candidate selected.'}
Path('west-tile-dependency-plan-v1.json').write_text(json.dumps(doc,indent=2)+'\n');print(json.dumps(doc['expandedBudgetProjection'],indent=2))

