"""Measure nonparametric luminance/texture morphology of actual reference crops.
No image pixels are used by generated maps or shader; coordinates are private review.
"""
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
import json,numpy as np,hashlib
from scipy.ndimage import gaussian_filter
r=Path('private-reference');refs=[
 {'file':'tudor-dusk.jpg','source':'Lloyd Tudor 2024 CC BY-SA 4.0','size':[1280,853],'crops':{'dusk dark background':[125,770,230,810],'dusk lamp reflection':[230,770,268,808]}},
 {'file':'soloviev-day.jpg','source':'Quintin Soloviev 2024 CC BY 4.0','size':[1280,853],'crops':{'day far dense ripples':[260,638,840,681],'day near chop':[260,755,840,830]}},
 {'file':'source2-1200.jpg','source':'DvTor8303 2026 CC0 source2 resized actual','size':[1200,749],'crops':{'night blue reflection far':[430,660,617,690],'night blue reflection near':[430,704,617,744],'night dark between columns':[635,683,681,740],'night gold reflection':[812,677,915,742]}},
 {'file':'source3-1200.jpg','source':'DvTor8303 2026 CC0 source3 resized actual','size':[1200,736],'crops':{'night independent farther columns':[80,627,258,668],'night independent nearer chops':[75,682,260,725]}}
]
def stats(a):
 y=a.astype(np.float64)@np.array([.2126,.7152,.0722]); hp=y-gaussian_filter(y,3)
 def corr(z,axis,lag):
  x=np.take(z,range(z.shape[axis]-lag),axis=axis).ravel();y=np.take(z,range(lag,z.shape[axis]),axis=axis).ravel()
  return float(np.corrcoef(x,y)[0,1])
 return {'boxSize':list(a.shape[1::-1]),'rgbMedian':np.median(a,axis=(0,1)).tolist(),'lumaP10P50P90':np.quantile(y,[.1,.5,.9]).tolist(),'lumaHighpassRMS':float(np.sqrt(np.mean(hp**2))),'corrX1':corr(hp,1,1),'corrY1':corr(hp,0,1),'corrX3':corr(hp,1,3),'corrY3':corr(hp,0,3),'rmsDx':float(np.sqrt(np.mean(np.diff(y,axis=1)**2))),'rmsDy':float(np.sqrt(np.mean(np.diff(y,axis=0)**2)))}
report=[];panels=[]
for d in refs:
 p=r/d['file'];im=Image.open(p).convert('RGB');assert list(im.size)==d['size'],(p,im.size)
 crops={}
 for label,box in d['crops'].items():
  a=np.array(im.crop(box));crops[label]={'box':box,**stats(a)};panels.append((label,im.crop(box),d['source']))
 report.append({**d,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'statistics':crops})
Path('reference/f10-photo-water-statistics.json').write_text(json.dumps(report,indent=2)+'\n')
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',18)
g=Image.new('RGB',(960,210*5),(24,30,39));dr=ImageDraw.Draw(g)
for i,(label,img,src) in enumerate(panels):
 x=i%2*480;y=i//2*210;dr.text((x+4,y+2),label,font=font,fill='white');img.thumbnail((470,150));g.paste(img,(x+4,y+26));dr.text((x+4,y+180),src,font=font,fill='#becbd4')
g.save(r/'f10-source-water-crops.jpg',quality=93)
for d in report:
 print(d['file'])
 for label,k in d['statistics'].items():print(label, 'rgb',k['rgbMedian'],'rms',round(k['lumaHighpassRMS'],2),'corr X/Y1',round(k['corrX1'],2),round(k['corrY1'],2),'DX/DY',round(k['rmsDx'],2),round(k['rmsDy'],2))
