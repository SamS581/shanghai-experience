"""Quantitative *appearance-only* profile from the independent CC0 night1 view.
No camera calibration or UV/photo transfer. Row index is normalized image height,
not asserted exact survey floor number. Use as a better source-supported light
population prior than independent random windows."""
import argparse,json,hashlib
from pathlib import Path
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
sha=hashlib.sha256(a.source.read_bytes()).hexdigest()
assert sha=='ce60d155982685d5f2d2afe3bb3bd4c41f0fc129debe067d15d462da98454284',sha
im=np.asarray(Image.open(a.source).convert('RGB')).astype('float32');W=im.shape[1];k=W/1167
# Manually marked conservative visible office region; source night1 is not
# globally calibrated. Excludes media crown, separate podium, bright adjacent
# Aurora and the curved left/right silhouettes.
x0,x1=655.,720.;xp=np.array([655.,675.,700.,720.]);top=np.array([281.,278.,271.5,271.]);bottom=np.array([459.5,459.,456.8,460.]);
xx=np.arange(round(x0*k),round(x1*k));xn=xx/k;T=np.interp(xn,xp,top);B=np.interp(xn,xp,bottom);lo=np.floor(T*k).astype(int);hi=np.ceil(B*k).astype(int)
rows=[]
for j in range(28):
 c=[]
 for q,x in enumerate(xx):
  l=round((T[q]+(B[q]-T[q])*j/28)*k);h=round((T[q]+(B[q]-T[q])*(j+1)/28)*k);c.append(im[l:h,x]);
 p=np.concatenate(c,axis=0);lux=p@np.array([.2126,.7152,.0722]);valid=(p[:,0]<1.8*np.maximum(12,p[:,1]));lit=(lux>=85)&valid;bright=(lux>=125)&valid
 rows.append({'relativeRowTopDown':j,'pixels':len(p),'validPixels':int(valid.sum()),'litFraction85':float(lit.sum()/valid.sum()),'brightFraction125':float(bright.sum()/valid.sum()),'litMedianRGB':np.median(p[lit],axis=0).tolist() if np.any(lit) else None,'unlitMedianRGB':np.median(p[(~lit)&valid],axis=0).tolist()})
result={'source':'DvTor8303 20260417 CC0 night1 original; independent visual angle, not surveyed or registered','sha256':sha,'sourceResolution':[W,im.shape[0]],'referenceGridWidth':1167,'roi':{'x':[x0,x1],'xAnchors':xp.tolist(),'topY':top.tolist(),'bottomY':bottom.tolist()},'thresholds':'sRGB luma >=85 or >=125; exclude pixels red>1.8*green to avoid Aurora spill; threshold not photometric lighting measurement','limitations':'28 normalized vertical bands; no calibrated exact floor/office identity, occlusion/foreshortening and dark spandrels contribute fraction. Source actual colors only per-row distributions, not photo texture. Use restrained correlated illumination population prior.','rows':rows}
a.out.write_text(json.dumps(result,indent=2));print('row lit fractions', [round(r['litFraction85'],3) for r in rows])
