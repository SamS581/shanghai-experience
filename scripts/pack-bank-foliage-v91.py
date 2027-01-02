"""Pack actual native crown depth-layer raster, retain alpha and nearest-edge RGB gutters.
Canonical 512px source renders retained; 480px content cells fit 2048x1024.
No image synthesis: only ordinary source downsample and transparent RGB padding.
"""
import json,sys,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import distance_transform_edt
root=Path(sys.argv[1]); dest=Path(sys.argv[2]);dest.mkdir(parents=True,exist_ok=True)
bake=root/'bake'; data=json.loads((bake/'bake.json').read_text())
img=np.zeros((1024,2048,4),np.uint8);records=[]
for k,t in enumerate(i for i in data['tiles'] if i['offset'] is not None):
 orig=Image.open(bake/t['file']).convert('RGBA')
 p=np.asarray(orig.resize((480,480),Image.Resampling.LANCZOS)).copy()
 present=p[:,:,3]>0; near=distance_transform_edt(~present,return_distances=False,return_indices=True)
 p[~present,:3]=p[near[0][~present],near[1][~present],:3]
 padded=np.pad(p,[(16,16),(16,16),(0,0)],mode='edge');padded[:16,:,3]=padded[-16:,:,3]=padded[:,:16,3]=padded[:,-16:,3]=0
 x=k%4*512;y=k//4*512;img[y:y+512,x:x+512]=padded
 alpha=p[:,:,3].copy();r={'tile':t,'sourceSHA256':hashlib.sha256((bake/t['file']).read_bytes()).hexdigest(),'alphaNonzero':float((alpha>0).mean()),'alphaMean':float(alpha.mean()/255),'decodedAlphaExactAfterPad':bool(np.array_equal(padded[16:-16,16:-16,3],alpha)),'coverageAtMips':[]}
 for n in [480,240,120,60,30,15,8,4]:
  a=np.asarray(Image.fromarray(alpha).resize((n,n),Image.Resampling.BOX))/255
  r['coverageAtMips'].append({'pixels':n,'meanAlpha':float(a.mean()),'coverageAlpha28':float((a>=.28).mean())})
 records.append(r)
fn=dest/'bank-foliage-v91-atlas.png';Image.fromarray(img).save(fn,optimize=True)
report={'width':2048,'height':1024,'sourceFile':fn.name,'generatedSHA256':hashlib.sha256(fn.read_bytes()).hexdigest(),'bytes':fn.stat().st_size,'contentSize':480,'gutter':16,'alphaUnmodifiedExceptDownsample':True,'records':records,'materialsSource':'exact source UV raster albedo/alpha by Blender Cycles emission without baked scene light','license':'CC0 source Poly Haven Tree Small 02'}
(dest/'bank-foliage-v91-atlas-proof.json').write_text(json.dumps(report,indent=2));print(fn,fn.stat().st_size,report['generatedSHA256'])
