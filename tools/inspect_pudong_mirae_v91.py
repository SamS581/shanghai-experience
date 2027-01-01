"""Frozen V9.1 comparison to unchanged initial source mask and prior actual
frames. Source night1 is distinct viewing angle; subjective appearance only."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--proof',type=Path,required=True);ap.add_argument('--v9',type=Path,required=True);ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--prior',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();d=a.proof
s=Image.open(a.sources/'Pudong Skyline from The Bund 20260417.jpg').convert('RGB').resize((1500,668),Image.Resampling.LANCZOS)
old=Image.open(a.v9/'baseline-conditional-20260417-day.png').convert('RGB');mid=Image.open(a.v9/'candidate-conditional-20260417-day.png').convert('RGB');new=Image.open(d/'v91-conditional-20260417-day.png').convert('RGB');prior=json.loads(a.prior.read_text());m=Image.new('L',s.size);M=ImageDraw.Draw(m);M.polygon([tuple(x) for x in prior['maskPolygon']],fill=255);mask=np.array(m)>0;ref=np.array(s).astype('int16');assert int(mask.sum())==prior['pixels']
r={'source':prior['source'],'pixels':prior['pixels'],'maskPolygon':prior['maskPolygon']};
for n,i in [('baseline',old),('v9',mid),('v91',new)]:r[n+'MAE']=float(np.abs(np.array(i).astype('int16')-ref)[mask].mean()/255);r[n+'MedianRGB']=np.median(np.array(i)[mask],axis=0).tolist()
r['sourceMedianRGB']=np.median(np.array(s)[mask],axis=0).tolist();r['relativeChangeVsV9']=r['v91MAE']/r['v9MAE']-1;r['relativeChangeVsBaseline']=r['v91MAE']/r['baselineMAE']-1
rect=(965,390,1052,567);w,h=rect[2]-rect[0],rect[3]-rect[1];canvas=Image.new('RGB',(4*w*3,3*h+34),'#171b22');draw=ImageDraw.Draw(canvas)
for i,(label,img) in enumerate([('source conditional day',s),('native baseline',old),('V9 initial',mid),('V9.1 coherent candidate',new)]):
 canvas.paste(img.crop(rect).resize((w*3,h*3),Image.Resampling.LANCZOS),(i*w*3,34));draw.text((i*w*3+6,10),label,fill='white')
canvas.save(d/'mirae-v91-day-source-compare.jpg',quality=95)
old=Image.open(a.v9/'candidate-mirae-ferry-night.png').convert('RGB');new=Image.open(d/'v91-mirae-ferry-night.png').convert('RGB');base=Image.open(a.v9/'baseline-mirae-ferry-night.png').convert('RGB');w,h=old.size;canvas=Image.new('RGB',(w*2,h+30),'#151922');canvas.paste(old,(0,30));canvas.paste(new,(w,30));draw=ImageDraw.Draw(canvas);draw.text((8,8),'V9 initial / actual eye height 1.65m',fill='white');draw.text((w+8,8),'V9.1 coherent / same actual ferry view',fill='white');canvas.thumbnail((1450,900));canvas.save(d/'mirae-v91-ferry-night-AB.jpg',quality=94)
r['nightChangedPixelRatio8VsV9']=float((np.abs(np.array(old).astype('int16')-np.array(new).astype('int16')).max(-1)>8).mean());r['nightChangedPixelRatio8VsBaseline']=float((np.abs(np.array(base).astype('int16')-np.array(new).astype('int16')).max(-1)>8).mean())
p=a.sources/'Pudong skyline at night from Huangpu River 20260417 (1).jpg';photo=Image.open(p).convert('RGB');scale=photo.width/1167;photo=photo.crop(tuple(round(v*scale) for v in (630,192,760,537)));crop=(357,125,478,350);canvas=Image.new('RGB',(1280,665),'#141920');draw=ImageDraw.Draw(canvas)
for i,(label,img) in enumerate([('source night1: different camera',photo),('native baseline actual ferry',base.crop(crop)),('V9 initial actual ferry',old.crop(crop)),('V9.1 same actual ferry',new.crop(crop))]):
 img.thumbnail((308,620));sz=(int(img.width*620/img.height),620);img=img.resize(sz,Image.Resampling.LANCZOS);canvas.paste(img,(i*320+(320-img.width)//2,36));draw.text((i*320+7,10),label,fill='white')
canvas.save(d/'mirae-v91-night-source-appearance.jpg',quality=95)
a.report.write_text(json.dumps(r,indent=2));print(r)
