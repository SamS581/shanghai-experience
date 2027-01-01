"""Subjective source contact sheet and fixed same-conditional-source RGB check.
Reference is the fitting day source, not a heldout or surveyed camera. The night
source pose is known imperfect; no pixel-registered night error is claimed."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--proof',type=Path,required=True);ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();d=a.proof
records={}
for tag,filename,rez,rect in [('day','Pudong Skyline from The Bund 20260417.jpg',(1500,668),(975,442,1095,582)),('night2','Pudong skyline at night from Huangpu River 20260417 (2).jpg',(1200,749),(1003,414,1180,600))]:
 src=Image.open(a.sources/filename).convert('RGB').resize(rez,Image.Resampling.LANCZOS)
 old=Image.open(d/f'v7-conditional-20260417-{tag}.png').convert('RGB');new=Image.open(d/f'v8-conditional-20260417-{tag}.png').convert('RGB')
 if tag=='day':
  # This is the predetermined upper visible hotel region. Avoid foreground
  # mall/trees/podium and known uncertain outer silhouettes.
  m=Image.new('L',rez);M=ImageDraw.Draw(m);M.polygon([(1009,475),(1037,471),(1061,478),(1060,509),(1044,514),(1042,560),(1059,560),(1060,516),(1009,516)],fill=255)
  mask=np.array(m)>0;ref=np.array(src).astype('int16');r0=np.array(old).astype('int16');r1=np.array(new).astype('int16')
  records={'source':'same conditional fit day source, no heldout metric','pixels':int(mask.sum()),'maskPolygon':[(1009,475),(1037,471),(1061,478),(1060,509),(1044,514),(1042,560),(1059,560),(1060,516),(1009,516)],'v7MAE':float(np.abs(r0-ref)[mask].mean()/255),'v8MAE':float(np.abs(r1-ref)[mask].mean()/255)}
  records['relativeErrorChange']=(records['v8MAE']/records['v7MAE']-1)
 w,h=rect[2]-rect[0],rect[3]-rect[1];canvas=Image.new('RGB',(3*w*3,3*h+34),'#171b22');draw=ImageDraw.Draw(canvas)
 for i,(label,img) in enumerate([('source (conditional '+tag+')',src),('V7 before',old),('V8 physical hotel',new)]):
  canvas.paste(img.crop(rect).resize((w*3,h*3),Image.Resampling.LANCZOS),(i*w*3,34));draw.text((i*w*3+6,10),label,fill='white')
 canvas.save(d/f'riverwing-v8-{tag}-source-compare.jpg',quality=95)
for name in ['mall-west-dusk','mall-south-night']:
 old=Image.open(d/f'v7-{name}.png').convert('RGB');new=Image.open(d/f'v8-{name}.png').convert('RGB');w,h=old.size;canvas=Image.new('RGB',(w*2,h+30),'#151922');canvas.paste(old,(0,30));canvas.paste(new,(w,30));draw=ImageDraw.Draw(canvas);draw.text((8,8),'V7 native hotel / eye height 1.65m',fill='white');draw.text((w+8,8),'V8 physical hotel / same view',fill='white');canvas.thumbnail((1450,900));canvas.save(d/f'riverwing-v8-{name}-AB.jpg',quality=94)
a.report.write_text(json.dumps(records,indent=2));print(records)
