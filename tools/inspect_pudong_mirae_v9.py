"""Frozen visible Mirae source region check, no map/camera fit. Actual full
frame translated comparisons remain primary; same conditional source is not
held-out calibration. The night1 actual source is a distinct camera, qualitative only."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--proof',type=Path,required=True);ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();d=a.proof
s=Image.open(a.sources/'Pudong Skyline from The Bund 20260417.jpg').convert('RGB').resize((1500,668),Image.Resampling.LANCZOS)
old=Image.open(d/'baseline-conditional-20260417-day.png').convert('RGB');new=Image.open(d/'candidate-conditional-20260417-day.png').convert('RGB')
# Predefined visible whole upper Mirae facade, excluding the actual roof contour,
# adjacent buildings, original River Wing and the lower-mall/foreground occlusion.
poly=[(981,421),(1023,416),(1023,451),(1007,456),(988,466),(981,466)]
m=Image.new('L',s.size);M=ImageDraw.Draw(m);M.polygon(poly,fill=255);mask=np.array(m)>0;ref=np.array(s).astype('int16');r={'source':'same conditional source camera; no independent metric','pixels':int(mask.sum()),'maskPolygon':poly}
for n,i in [('baseline',old),('candidate',new)]:r[n+'MAE']=float(np.abs(np.array(i).astype('int16')-ref)[mask].mean()/255);r[n+'MedianRGB']=np.median(np.array(i)[mask],axis=0).tolist()
r['sourceMedianRGB']=np.median(np.array(s)[mask],axis=0).tolist();r['relativeChange']=r['candidateMAE']/r['baselineMAE']-1
rect=(965,390,1052,567);w,h=rect[2]-rect[0],rect[3]-rect[1];canvas=Image.new('RGB',(3*w*3,3*h+34),'#171b22');draw=ImageDraw.Draw(canvas)
for i,(label,img) in enumerate([('source (conditional day)',s),('native V8.1 before',old),('V9 physical Mirae candidate',new)]):
 canvas.paste(img.crop(rect).resize((w*3,h*3),Image.Resampling.LANCZOS),(i*w*3,34));draw.text((i*w*3+6,10),label,fill='white')
canvas.save(d/'mirae-v9-day-source-compare.jpg',quality=95)
for name in ['mirae-ferry-dusk','mirae-ferry-night']:
 old=Image.open(d/f'baseline-{name}.png').convert('RGB');new=Image.open(d/f'candidate-{name}.png').convert('RGB');w,h=old.size;canvas=Image.new('RGB',(w*2,h+30),'#151922');canvas.paste(old,(0,30));canvas.paste(new,(w,30));draw=ImageDraw.Draw(canvas);draw.text((8,8),'native V8.1 / eye height 1.65m',fill='white');draw.text((w+8,8),'V9 physical Mirae / same actual view',fill='white');canvas.thumbnail((1450,900));canvas.save(d/f'mirae-v9-{name}-AB.jpg',quality=94)
# Close night1 photographic source is an independent appearance cue, not a
# position-matched frame. Compare physical actual render crops from the two
# byte-identical tested cameras; retain full frames separately.
p=a.sources/'Pudong skyline at night from Huangpu River 20260417 (1).jpg';photo=Image.open(p).convert('RGB');scale=photo.width/1167;photo=photo.crop(tuple(round(v*scale) for v in (630,192,760,537)))
old=Image.open(d/'baseline-mirae-ferry-night.png').convert('RGB').crop((357,125,478,350));new=Image.open(d/'candidate-mirae-ferry-night.png').convert('RGB').crop((357,125,478,350));
canvas=Image.new('RGB',(960,665),'#141920');draw=ImageDraw.Draw(canvas)
for i,(label,img) in enumerate([('source night1: different camera',photo),('native baseline: actual ferry',old),('V9: same actual ferry camera',new)]):
 img.thumbnail((308,620));sz=(int(img.width*620/img.height),620);img=img.resize(sz,Image.Resampling.LANCZOS);canvas.paste(img,(i*320+(320-img.width)//2,36));draw.text((i*320+7,10),label,fill='white')
canvas.save(d/'mirae-v9-night-source-appearance.jpg',quality=95)
a.report.write_text(json.dumps(r,indent=2));print(r)
