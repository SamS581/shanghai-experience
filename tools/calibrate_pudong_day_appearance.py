"""Estimate local daytime LDR material balance from a geotagged CC BY reference
and actual same-pose WebGL output. No photo textures, absolute albedo survey,
or lighting transfer from neighboring buildings. Fit only mutually visible
interior regions; one source is calibration, another independent photo needed.
"""
import numpy as np,json,argparse
from pathlib import Path
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--render',type=Path,required=True);ap.add_argument('--mask',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
src=np.array(Image.open(a.source).resize((1200,800)).convert('RGB'))/255.;r=np.array(Image.open(a.render).convert('RGB'))/255.;mask=np.array(Image.open(a.mask).convert('RGB'))
boxes={1:(350,420,399,463),2:(468,407,494,548),3:(411,425,463,545),5:(541,345,622,509),6:(859,141,904,367),7:(776,283,813,386),8:(731,318,765,375),9:(798,365,862,553),10:(866,374,946,555),11:(697,380,743,540),12:(631,438,688,543)}
Mi=np.array([[.59719,.35458,.04823],[.07600,.90834,.01566],[.02840,.13383,.83777]])
Mo=np.array([[1.60475,-.53108,-.07367],[-.10208,1.10813,-.00605],[-.00327,-.07276,1.07602]])
def srgb_lin(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def inv_aces(x):
 q=np.clip(srgb_lin(x)@np.linalg.inv(Mo).T,1e-5,.96);aa=1-q*.983729;bb=.0245786-q*.432951;cc=-.000090537-q*.238081
 y=(-bb+np.sqrt(bb*bb-4*aa*cc))/(2*aa)
 return np.maximum(y@np.linalg.inv(Mi).T*.6/1.10,1e-5)
valid=(mask[:,:,1]==0)&(mask[:,:,2]==0);out={}
for i,box in boxes.items():
 x,y,X,Y=box;m=np.zeros(valid.shape,dtype=bool);m[y:Y,x:X]=True;m&=valid&(mask[:,:,0]==i)
 if m.sum()<100:continue
 a0=np.median(src[m],axis=0);a1=np.median(r[m],axis=0);gain=np.clip(inv_aces(a0)/inv_aces(a1),.15,2.)
 out[i]={'pixels':int(m.sum()),'reference':(a0*255).round(1).tolist(),'baseline':(a1*255).round(1).tolist(),'gain':gain.round(5).tolist(),'box':box}
 print(i,out[i])
a.out.write_text(json.dumps({'scope':'one geotag-constrained daylight photo and renderer, local median appearance balance only; not independent validation or inferred albedo','source':'Quintin Soloviev, https://commons.wikimedia.org/wiki/File:Shanghai,_China_skyline.jpg, CC BY 4.0','groups':out},indent=2)+'\n')
