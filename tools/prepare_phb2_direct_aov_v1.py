"""Source-only actual AOV geometry/depth gate, deterministic spatial holdout samples.
No selection by brightness or direct intensity. Requires OpenEXR 3.4.4 and SciPy.
"""
import argparse,hashlib,json
from pathlib import Path
import OpenEXR,numpy as np
from scipy.ndimage import binary_erosion
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
rawpath=a.root/'actual/mid195.exr';uvpath=a.root/'actual/mid195-phb2-visible-uv-cream.npz';nativepath=a.root/'actual/mid195-phb2-actual-native-visibility.npz';recvpath=a.root/'receiver/receiver-actual.exr'
assert sha(rawpath)=='701fabd6cce8149b2fe11e2f483b116e1aaa55f611e9c1b02b3e13455148e972';assert sha(nativepath)=='de6d865d66d5f768be090f61d6909a6e0d361f31b515e45c1464899624a2c6bd';assert sha(uvpath)=='770099b868d23a66a17f83fc8ea81ee468efeecaf7332b600045bcd80f33daa3';assert sha(recvpath)=='00423a6842c0ac22859e4756a71aaddf3f545ac6cea5ca7b707860be31c801a5'
def load(p):
 with OpenEXR.File(str(p),separate_channels=False) as f:return {k:c.pixels.copy() for k,c in f.channels().items()}
r=load(rawpath);v=np.load(uvpath);n=np.load(nativepath);Z=r['ViewLayer.Depth.Z'];mask=binary_erosion(v['roles']==2,structure=np.ones((3,3),bool))&(n['roles']==2)&(np.abs(n['depthForwardM']-Z)<.07)&(Z<399.)
coords=np.argwhere(mask);samples=[];tile=8
for k in np.unique(coords//tile,axis=0):
 pts=coords[np.all(coords//tile==k,axis=1)];j=np.argmin(((pts-(k*tile+3.5))**2).sum(1));p0=pts[j]
 # one central spatial sample, and a farthest deterministic sample when tile has >=8 native pixels.
 picks=[p0]
 if len(pts)>=8:picks.append(pts[np.argmax(((pts-p0)**2).sum(1))])
 for y,x in picks:
  samples.append({'x':int(x),'y':int(y),'tileYX':k.tolist(),'spatialWeight':len(pts)/len(picks),'Z':float(Z[y,x]),'nativeDepthForward':float(n['depthForwardM'][y,x]),'uv':v['visibleUV'][y,x].tolist(),'actualDiffuseUncoloredRGB':r['ViewLayer.DiffDir'][y,x].tolist(),'actualDiffuseColorRGB':r['ViewLayer.DiffCol'][y,x].tolist(),'actualShadingNormal':[float(r[f'ViewLayer.Normal.{c}'][y,x]) for c in 'XYZ']})
recv=load(recvpath);receiver=[]
for y in range(6,59,6):
 for x in range(6,59,6):receiver.append({'x':x,'y':y,'P':[(x+.5)/32.-1.,1.-(y+.5)/32.,0.],'actualDiffuseUncoloredRGB':recv['ViewLayer.DiffDir'][y,x].tolist(),'actualDiffuseColorRGB':recv['ViewLayer.DiffCol'][y,x].tolist()})
out={'sourceActualSHA256':sha(rawpath),'sourceNativeLookupSHA256':sha(uvpath),'sourceNativeDepthSHA256':sha(nativepath),'sourceSyntheticReceiverSHA256':sha(recvpath),'scope':'AOV actual samples from one source camera, no filtering by brightness or fit; role erosion and center-ray depth fixed from earlier proof. Synthetic calibration independently defined source lamp, no fitted gain.','sourceCeramicMaskPixels':int(mask.sum()),'samples':samples,'syntheticReceiverSamples':receiver}
(a.out/'phb2-direct-area-native-samples.json').write_text(json.dumps(out,indent=2));print(json.dumps({'ceramicMask':int(mask.sum()),'ceramicPicked':len(samples),'syntheticPicked':len(receiver),'hash':sha(a.out/'phb2-direct-area-native-samples.json')}))
