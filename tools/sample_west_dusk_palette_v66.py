"""Extract only numeric blue-hour sky medians from fixed source photos.
Inputs are private reference-only: no source pixels enter the runtime.
The approximate angular bands are visual judgments, not solved camera poses.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('source',type=Path)
ap.add_argument('output',type=Path)
a=ap.parse_args()
spec={
'N13':{'sha256':'501bfd9f942c122a6f08fadb9b3200932536cb6c23e1e0c9f10aab490aa5d55c','bands':{'high':[.07,.06,.47,.13],'mid':[.24,.19,.59,.27],'lower':[.25,.33,.51,.41]}},
'N14':{'sha256':'5d08988bf74759bf6ba4049f18b77bbee3bb7413f2593cce14f614e82c59f8d6','bands':{'high':[.06,.04,.25,.15],'mid':[.39,.02,.68,.065],'lower':[.65,.23,.79,.34]}}}
result={}
for key,s in spec.items():
 p=a.source/(key+'.jpg');b=p.read_bytes()
 if hashlib.sha256(b).hexdigest()!=s['sha256']:raise ValueError('Unpinned reference '+key)
 im=np.asarray(Image.open(p).convert('RGB')).astype(float);h,w,_=im.shape
 row={'sha256':s['sha256'],'size':[w,h],'bands':{}}
 for name,box in s['bands'].items():
  x0,y0,x1,y1=box;x=im[int(y0*h):int(y1*h),int(x0*w):int(x1*w)].reshape(-1,3)
  m=(x[:,2]>x[:,0]+15)&(x[:,1]>x[:,0]+8)
  if m.mean()<.98:raise ValueError('Non-sky contamination '+key+name)
  q=np.quantile(x[m],[.10,.5,.90],axis=0)
  row['bands'][name]={'normalizedBoxXYXY':box,'pixels':int(m.sum()),'acceptedFraction':float(m.mean()),'p10RGB':q[0].tolist(),'medianRGB':q[1].tolist(),'p90RGB':q[2].tolist()}
 result[key]=row
# N13 looks down the desired westward Nanjing street. N14 is an independent
# architect photo with different viewpoint, sky region and unknown exposure.
# This is a conservative aesthetic blend rather than a radiometric fit.
palette={}
for name,el in [('lower',12),('mid',25),('high',50)]:
 rgb=np.rint(.70*np.array(result['N13']['bands'][name]['medianRGB'])+.30*np.array(result['N14']['bands'][name]['medianRGB'])).astype(int)
 palette[name]={'elevationDegreesApprox':el,'displayRGB':rgb.tolist()}
palette['horizon']={'elevationDegreesApprox':0,'displayRGB':(np.array(palette['lower']['displayRGB'])+[10,7,5]).clip(0,255).tolist(),'inferred':True}
out={'schema':1,'sources':result,'sourcePage':'https://www.snohetta.com/projects/shanghai-nanjing-road-east-extension','photographer':'Justin Szeremeta','palette':palette,'weightN13':.70,'weightN14':.30,'limits':'Reference-only numeric sRGB medians. Different LDR exposures/views, not calibrated HDR, no camera pose solution or measured elevation. Approximate bands and horizon are explicit visual interpretation. Preserve the prior overcast sky contribution and eastern directions.'}
a.output.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(palette,indent=2))
