"""CPU transcode audit for actual slot-specific KTX2. Browser visual proof separate."""
import sys,json,subprocess
from pathlib import Path
from PIL import Image
import numpy as np
p=Path(sys.argv[1]);d=Path(sys.argv[2]);d.mkdir(parents=True,exist_ok=True)
metrics={}
for slot in ['color','normal','roughness']:
 subprocess.run(['ktx','extract','--transcode','rgba8','--level','0',str(p/f'hr2-granite-{slot}.ktx2'),str(d/f'{slot}.png')],check=True)
 a=np.asarray(Image.open(p/f'hr2-granite-{slot}.png').convert('RGB')).astype(float)
 b=np.asarray(Image.open(d/f'{slot}.png').convert('RGB')).astype(float)
 mae=lambda v:float(np.mean(np.abs(a-v)))
 m0,m1=mae(b),mae(b[::-1]);flipped=m1<m0;b=b[::-1] if flipped else b
 q={'maeRGB':mae(b),'p95AbsRGB':float(np.percentile(np.abs(a-b),95)),'extractionFlipNeeded':flipped,'decodedMeanChannels':[float(x) for x in b.mean((0,1))]}
 if slot=='normal':
  x=a/127.5-1;y=b/127.5-1;x/=np.maximum(np.linalg.norm(x,axis=2,keepdims=True),1e-8);y/=np.maximum(np.linalg.norm(y,axis=2,keepdims=True),1e-8)
  angle=np.degrees(np.arccos(np.clip(np.sum(x*y,axis=2),-1,1)));q.update(meanAngleErrorDeg=float(angle.mean()),p95AngleErrorDeg=float(np.percentile(angle,95)))
 metrics[slot]=q
print(metrics);(d/'HR2B-CPU-KTX-decode.json').write_text(json.dumps(metrics,indent=2)+'\n')
