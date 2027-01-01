"""Frozen V8.1 proof comparison against prior V7/V8 actual frames. Reuses V8
visible source mask; no late tuning to mask or camera. Night translated visual
comparison, no unsupported photo metric."""
import argparse,json
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--proof',type=Path,required=True);ap.add_argument('--v8',type=Path,required=True);ap.add_argument('--sources',type=Path,required=True);ap.add_argument('--prior',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);a=ap.parse_args();d=a.proof
s=Image.open(a.sources/'Pudong Skyline from The Bund 20260417.jpg').convert('RGB').resize((1500,668),Image.Resampling.LANCZOS)
old=Image.open(a.v8/'v7-conditional-20260417-day.png').convert('RGB');mid=Image.open(a.v8/'v8-conditional-20260417-day.png').convert('RGB');new=Image.open(d/'v81-conditional-20260417-day.png').convert('RGB')
prior=json.loads(a.prior.read_text());m=Image.new('L',s.size);M=ImageDraw.Draw(m);M.polygon([tuple(x) for x in prior['maskPolygon']],fill=255);mask=np.array(m)>0;ref=np.array(s).astype('int16');assert int(mask.sum())==prior['pixels']
r={'source':prior['source'],'pixels':prior['pixels'],'maskPolygon':prior['maskPolygon']};
for n,i in [('v7',old),('v8',mid),('v81',new)]:r[n+'MAE']=float(np.abs(np.array(i).astype('int16')-ref)[mask].mean()/255)
r['relativeChangeVsV8']=r['v81MAE']/r['v8MAE']-1;r['relativeChangeVsV7']=r['v81MAE']/r['v7MAE']-1
rect=(975,442,1095,582);w,h=rect[2]-rect[0],rect[3]-rect[1];canvas=Image.new('RGB',(4*w*3,3*h+34),'#171b22');draw=ImageDraw.Draw(canvas)
for i,(label,img) in enumerate([('source (conditional day)',s),('V7 before',old),('V8 physical hotel initial',mid),('V8.1 coherent candidate',new)]):
 canvas.paste(img.crop(rect).resize((w*3,h*3),Image.Resampling.LANCZOS),(i*w*3,34));draw.text((i*w*3+6,10),label,fill='white')
canvas.save(d/'riverwing-v81-day-source-compare.jpg',quality=95)
for name in ['mall-south-night']:
 old=Image.open(a.v8/f'v8-{name}.png').convert('RGB');new=Image.open(d/f'v81-{name}.png').convert('RGB');w,h=old.size;canvas=Image.new('RGB',(w*2,h+30),'#151922');canvas.paste(old,(0,30));canvas.paste(new,(w,30));draw=ImageDraw.Draw(canvas);draw.text((8,8),'V8 initial / eye height 1.65m',fill='white');draw.text((w+8,8),'V8.1 coherent / same actual view',fill='white');canvas.thumbnail((1450,900));canvas.save(d/f'riverwing-v81-{name}-AB.jpg',quality=94)
 r['nightChangedPixelRatio8']=float((np.abs(np.array(old).astype('int16')-np.array(new).astype('int16')).max(-1)>8).mean())
a.report.write_text(json.dumps(r,indent=2));print(r)
