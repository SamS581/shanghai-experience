"""Compare two actual native source-matched physical bake renders.
Only the conservative same-source visible masonry mask is used for
local statistics. Neighbor variation includes source material/geometry
details, not an independent pure Monte Carlo-noise estimate."""
from pathlib import Path
from PIL import Image
import numpy as np,json,argparse
p=argparse.ArgumentParser();p.add_argument('old',type=Path);p.add_argument('new',type=Path);p.add_argument('mask',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
r=[json.load(open(d/'report.json')) for d in [a.old,a.new]]
assert all(x.get('actualPairQualified') and x['frames'][2]['difference']['exact'] for x in r)
assert r[0]['view']==r[1]['view'] and r[0]['nativeCameraEN']==r[1]['nativeCameraEN']
def read(p):return np.array(Image.open(p).convert('RGB')).astype('f4')
assert np.array_equal(read(a.old/'frame-0.png'),read(a.new/'frame-0.png'))
m=np.array(Image.open(a.mask).convert('L'))>0
ims=[read(d/'frame-1.png') for d in [a.old,a.new]];assert ims[0].shape==ims[1].shape and m.shape==ims[0].shape[:2]
difference=np.abs(ims[0]-ims[1]);out={'scope':'Conservative exact source projected masonry mask; visual inspection separate','pixels':int(m.sum()),'baselineIdentical':True,'activeMAE255':float(difference[m].mean()),'activeMaxChannelAbsP50P90P95':np.quantile(difference[m].max(1),[.5,.9,.95]).tolist(),'trials':[]}
for n,im in zip([64,128],ims):
 l=im@np.array([.2126,.7152,.0722]);p1=m[:,:-1]&m[:,1:];p2=m[:-1,:]&m[1:,:]
 g=np.r_[np.abs(np.diff(l,axis=1))[p1],np.abs(np.diff(l,axis=0))[p2]]
 out['trials'].append({'samples':n,'medianRGB':np.median(im[m],axis=0).tolist(),'neighborCount':len(g),'neighborLumaDeltaP50P90P95':np.quantile(g,[.5,.9,.95]).tolist(),'neighborLumaDeltaMean':float(g.mean())})
a.out.write_text(json.dumps(out,indent=2)+'\n');print(json.dumps(out,indent=2))
