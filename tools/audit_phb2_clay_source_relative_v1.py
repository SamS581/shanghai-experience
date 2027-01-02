"""Small source-relative research-only sample ratios. Never embeds photo pixels."""
import argparse,json,hashlib
from pathlib import Path
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--photo',type=Path,required=True);ap.add_argument('--export',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest();assert sha(a.photo)=='8c7fe08e77e122b88c3ebb09b81636de625e82b3defb7f09f3b6a15d6680aa3f'
s=json.load(open(a.export/'scene.json'));im=np.asarray(Image.open(a.photo).convert('RGB')).astype(np.float64)/255
assert im.shape==(1183,900,3)
linear=lambda a:np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4);W=np.array([.2126,.7152,.0722]);Y=lambda a:a@W
boxes={'creamA':(661,112,731,155),'clayA':(604,111,628,150),'creamB':(660,355,738,394),'clayB':(617,350,637,385),'creamE':(665,450,742,500),'clayE':(608,455,630,488)}
patches={}
for k,(x0,y0,x1,y1) in boxes.items():
 x=im[y0:y1,x0:x1];lin=linear(x);v=np.median(lin,axis=(0,1))
 patches[k]={'xyxy':boxes[k],'medianLinearEncodedRGB':v.tolist(),'YOfMedianRGB':float(Y(v)),'YPercentiles':np.percentile(Y(lin),[10,50,90]).tolist(),'RoverG':float(v[0]/v[1])}
pairs={k:patches['clay'+k]['YOfMedianRGB']/patches['cream'+k]['YOfMedianRGB'] for k in ['A','B','E']}
tex={}
for k,id in [('cream',20),('clay',26)]:
 m=s['materials'][id];f=a.export/m['maps']['map']['file'];assert sha(f)==m['maps']['map']['sha256']
 a0=linear(np.asarray(Image.open(f).convert('RGB')).astype(np.float64)/255)*np.array(m['color'])*(np.array(s['pcf1']['tint']) if id==26 else 1);z=np.median(a0,axis=(0,1))
 tex[k]={'mapSHA256':sha(f),'dimensions':list(a0.shape[:2][::-1]),'linearAlbedoMedianRGB':z.tolist(),'YOfMedianRGB':float(Y(z)),'RoverG':float(z[0]/z[1]),'medianRoughnessParameter':m['roughness'],'normalMapScale':m['normalScale'],'YPercentiles':np.percentile(Y(a0),[10,50,90]).tolist()}
q=np.array(tex['clay']['linearAlbedoMedianRGB'])*[.75,.9,1.]
r={'sourcePhotoSHA256':sha(a.photo),'sourcePhoto':'N12 designer research only; 900x1183','sourcePatchPairs':patches,'sourceAdjacentClayOverCreamY':pairs,'modelAlbedo':tex,'modelClayOverCreamY':tex['clay']['YOfMedianRGB']/tex['cream']['YOfMedianRGB'],'boundedNewClayOnlyTrialNotSelected':{'linearAlbedoMultiplier':[.75,.9,1.],'medianRGB':q.tolist(),'YOfMedianRGB':float(Y(q)),'RoverG':float(q[0]/q[1]),'clayOverCreamY':float(Y(q)/tex['cream']['YOfMedianRGB'])},'limitations':'Manually selected adjacent source material pixels in nominally comparable facade faces. Curved returns, light, self-shadow, white balance, tone and exposure not calibrated. Photo encoded-linear RGB is not absolute reflectance; roughness not inferable from a single photograph. The proposed bounded chroma/albedo trial does not use or embed photo pixels, and requires independent actual translated views before selection.'}
a.out.write_text(json.dumps(r,indent=2));print(json.dumps(r,indent=2))
