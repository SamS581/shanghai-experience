import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation,binary_fill_holes,binary_erosion
p=Path('.');src=p/'source';rect=p/'rectified';rows=json.load(open(src/'pose-split.json'))['views'];by={r['id']:r for r in rows};P=np.load('T6-fit-voxels.npy');W,H,f=1000,600,750.
# Independently trace outer approximate T6 smaller rust-colored crown on the four reserved views; no changes to frozen fit geometry.
reserve={
'1619003929977744':[(128,285),(148,269),(169,269),(186,256),(208,269),(230,265),(253,274),(277,282),(300,296),(312,319),(305,341),(289,367),(265,388),(239,400),(209,399),(181,382),(159,368),(139,345),(123,322)],
'1631186428690159':[(293,282),(314,270),(338,259),(351,267),(374,261),(397,275),(417,276),(437,290),(449,308),(448,331),(432,353),(417,374),(390,395),(362,407),(337,393),(315,378),(296,352),(285,326)],
'1888609395834269':[(469,283),(490,269),(513,263),(533,272),(556,260),(577,275),(598,281),(609,300),(621,319),(613,341),(593,362),(573,385),(549,399),(523,407),(500,394),(482,376),(465,354),(452,331)],
'1224135073272502':[(666,281),(685,267),(708,258),(729,272),(751,262),(768,279),(788,280),(813,292),(822,318),(814,343),(795,365),(773,387),(750,402),(723,409),(701,395),(680,375),(662,350),(651,327)]}
def mask(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
def splat(points,C):
 q=project(points,C).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);m=np.zeros((H,W),bool);m[q[valid,1],q[valid,0]]=True
 return binary_fill_holes(binary_dilation(m,iterations=5))
root=np.array([-16.75477294845441,-3.456357666625274,5.349999999999589]);r=3;h=8.50592848
X,Y,Z=np.meshgrid(np.arange(root[0]-r,root[0]+r,.16),np.arange(root[1],root[1]+h,.16),np.arange(root[2]-r,root[2]+r,.16),indexing='ij');P0=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);d=P0-root;d[:,1]-=h*.72;P0=P0[(d[:,0]/r)**2+(d[:,1]/(h*.24))**2+(d[:,2]/r)**2<=1];grid=Image.new('RGB',(1000,1280));draw=ImageDraw.Draw(grid);res=[]
for i,(id,poly) in enumerate(reserve.items()):
 C=np.array(by[id]['pose']['cameraLocalM']);target=mask(poly);a,b=splat(P0,C),splat(P,C)
 def m(x):return {'iou':float((x&target).sum()/(x|target).sum()),'precision':float((x&target).sum()/max(1,x.sum())),'recall':float((x&target).sum()/target.sum())}
 res.append({'id':id,'old':m(a),'sourceHull':m(b)})
 raw=np.asarray(Image.open(rect/(id+'.png')).convert('RGB')).astype(float)
 for j,x in enumerate([a,b]):
  im=raw.copy();im[(target^binary_erosion(target,iterations=3))]=[0,255,255];im[(x^binary_erosion(x,iterations=3))]=[255,50,125];crop=Image.fromarray(im.astype('u1')).resize((500,300));grid.paste(crop,(j*500,i*320+20))
 draw.text((10,i*320+4),f"{id} prior | IoU {res[-1]['old']['iou']:.2f}",fill='white');draw.text((510,i*320+4),f"T6 fit hull | IoU {res[-1]['sourceHull']['iou']:.2f}",fill='white')
Path('T6-reserved-polygons.json').write_text(json.dumps(reserve));Path('T6-evaluation.json').write_text(json.dumps(res,indent=2));grid.save('T6-hull-validation.jpg',quality=92);print(json.dumps(res,indent=2))
