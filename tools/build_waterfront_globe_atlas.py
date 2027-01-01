"""CC0 geometric chart extraction; no reference photo is embedded directly.

Fixed source chart directions are from existing geotagged conditional camera
positions. Silhouette fits are manually measured, not surveyed or calibrated
as exact source camera poses. Unobserved and foreground-occluded chart pixels
are transparent. Output is private compiled data, not a Git binary.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFilter
ap=argparse.ArgumentParser()
ap.add_argument('--day',required=True,type=Path);ap.add_argument('--night',required=True,type=Path);ap.add_argument('--out',required=True,type=Path)
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
expected=['e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb','8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
for p,s in zip([a.day,a.night],expected): assert sha(p)==s,(p,'source hash mismatch')
D,N=Image.open(a.day).convert('RGB'),Image.open(a.night).convert('RGB')
# Measured in the saved source-detail crop (1300x476 from x1880..3600).
def day_xy(x,y):return (1880+x*1720/1300,2630+y*630/476)
def day_rad(r):return r*1720/1300
# Night detail used displayed 848x800 from x1180..2250,y3080..4090.
def night_xy(x,y):return (1180+x*1070/848,3080+y*1010/800)
def night_rad(r):return r*1070/848
charts=[
 ('north-day',D,day_xy(271,255),day_rad(173),[day_xy(x,y) for x,y in [(96,322),(96,221),(124,158),(170,113),(218,88),(270,82),(325,90),(373,115),(426,140),(263,145),(264,320)]],[0,0]),
 ('south-day',D,day_xy(1036,235),day_rad(151),[day_xy(x,y) for x,y in [(882,315),(882,212),(911,136),(969,95),(1035,80),(1092,88),(1150,123),(1188,193),(1188,316)]],[1,0]),
 ('south-night',N,night_xy(443,405),night_rad(335),[night_xy(x,y) for x,y in [(100,530),(99,364),(126,274),(184,178),(280,106),(386,67),(470,65),(570,91),(674,150),(741,234),(779,364),(766,465),(720,542),(534,540),(290,537)]],[1,1])]
RES=512;atlas=Image.new('RGBA',(RES*2,RES*2));report=[]
for name,src,(cx,cy),r,poly,(col,row) in charts:
    # Source chart parameterisation is orthographic in a local sphere tangent
    # frame; it must not be used as camera-locked projection in the renderer.
    box=(cx-r,cy-r,cx+r,cy+r)
    color=src.transform((RES,RES),Image.Transform.EXTENT,box,Image.Resampling.BICUBIC)
    m=Image.new('L',(RES,RES));pts=[((x-box[0])/(2*r)*RES,(y-box[1])/(2*r)*RES) for x,y in poly]
    ImageDraw.Draw(m).polygon(pts,fill=255);alpha=np.asarray(m.filter(ImageFilter.GaussianBlur(2.5)))/255
    Y,X=np.mgrid[0:RES,0:RES];rad=np.hypot((X+0.5)/RES*2-1,(Y+0.5)/RES*2-1)
    # Keep a generous rim away from background and foreground silhouette.
    alpha*=np.clip((.97-rad)/.07,0,1)
    rgba=np.dstack((np.asarray(color),np.round(alpha*255).astype('uint8')));atlas.paste(Image.fromarray(rgba),(col*RES,row*RES))
    report.append({'name':name,'sourceCenter':(cx,cy),'radiusPixels':r,'alphaCoverage':float(np.mean(alpha>.5)),'tile':[col,row],'poly':poly})
out=a.out/'pudong-waterfront-globes-v3.png';atlas.save(out,optimize=True)
(a.out/'pudong-waterfront-globes-v3.json').write_text(json.dumps({'sources':[{'role':'day','sha256':expected[0],'license':'CC0','author':'DvTor8303'},{'role':'night','sha256':expected[1],'license':'CC0','author':'DvTor8303'}],'charts':report,'orthographicAppearanceChart':True,'compiled':{'name':out.name,'bytes':out.stat().st_size,'sha256':sha(out)}},indent=2)+'\n');print(out,sha(out))
