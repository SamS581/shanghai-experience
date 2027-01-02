"""Diagnostic display values only. Distinct camera fields and exposures."""
from PIL import Image
import numpy as np,sys,json,hashlib
from pathlib import Path
def stats(f,source=False):
 img=Image.open(f).convert('RGB')
 w,h=img.size
 low=img.crop((int(.08*w),int((.887 if source else .755)*h),int(.93*w),int(.985*h)))
 a=np.asarray(low,dtype=float)
 y=a@[.2126,.7152,.0722]
 residual=np.abs(y[1:-1,1:-1]-.25*(y[:-2,1:-1]+y[2:,1:-1]+y[1:-1,:-2]+y[1:-1,2:]))
 return dict(fineResidual=round(float(np.percentile(residual,90)),2),p10_p50_p90=np.percentile(y,[10,50,90]).round(1).tolist(),chroma90=round(float(np.percentile(a.max(2)-a.min(2),90)),2),redDominance95=round(float(np.percentile(a[:,:,0]-a[:,:,1],95)),2))
root=Path(sys.argv[1])
src=Path(sys.argv[2])
assert hashlib.sha256(src.read_bytes()).hexdigest()=='8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51'
d={'reference':stats(src,True)}
for f in sorted(root.glob('*.png')):
 d[f.stem]=stats(f)
print(json.dumps(d,indent=1))
