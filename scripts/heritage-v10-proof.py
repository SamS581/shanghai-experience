"""Reproducible private full-frame camera-equal comparison grid and render audit."""
from pathlib import Path
import argparse,json,hashlib,zipfile
from PIL import Image,ImageDraw,ImageFont
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--baseline',type=Path,required=True);p.add_argument('--first',type=Path,required=True);p.add_argument('--final',type=Path,required=True);p.add_argument('--offline',type=Path);p.add_argument('--out',type=Path,default=Path('private'));a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
views=['heritage','centralWest','centralWestShift'];sets=[('V9 baseline',a.baseline,'frontage9'),('V10 first light',a.first,'frontage10'),('V10 final',a.final,'frontage10')]
reports=[json.loads((d/'report.json').read_text())[key] for _,d,key in sets];assert all(not r[k] for r in reports for k in ['errors','failed','external']);stats={}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20);small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',16)
grid=Image.new('RGB',(3*750,3*510+36),(23,29,34));draw=ImageDraw.Draw(grid);draw.text((14,8),'ACT 3 V10 — exact 1.65 m native WebGL views; experimental / not photorealistic',font=font,fill=(245,244,238))
for i,name in enumerate(views):
 stats[name]={};base=None
 for j,(label,d,key) in enumerate(sets):
  obs=reports[j]['views'][name];ref=reports[0]['views'][name];assert obs['camera']==ref['camera'] and obs['worldEN']==ref['worldEN'] and abs(obs['eyeHeight']-1.65)<1e-8;
  im=Image.open(d/f'{key}-{name}.png').convert('RGB');arr=np.asarray(im).astype(np.int16);base=arr if base is None else base;delta=np.abs(arr-base);change=float(np.mean(delta.max(2)>8)*100);stats[name][label]={'maxChannelDeltaAbove8Percent':change,'RGB8MAE':float(delta.mean()),'camera':obs['camera'],'worldEN':obs['worldEN'],'eyeHeight':obs['eyeHeight'],'triangles':obs['triangles'],'drawCalls':obs['calls']};x=j*750;y=36+i*510;draw.text((x+10,y+6),f'{name} | {label} — {change:.1f}% changed',font=small,fill=(245,244,238));grid.paste(im.resize((750,487),Image.Resampling.LANCZOS),(x,y+23))
image=a.out/'act3-heritage-v10-proof-grid.jpg';grid.save(image,quality=91,subsampling=0);audit=a.out/'act3-heritage-v10-render-audit.json';offline=json.loads(a.offline.read_text()) if a.offline else None
if offline:assert not offline['errors'] and not offline['failed'] and not offline['external'];
audit.write_text(json.dumps({'matchedViews':stats,'nativeFinal':reports[-1],'offline':offline,'note':'Pixel change is appearance delta, not real-photo error or quality percentage.'},indent=2));pack=a.out/'act3-heritage-v10-proofs.zip'
with zipfile.ZipFile(pack,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for label,d,key in sets:
  for name in views:z.write(d/f'{key}-{name}.png',f'{label}/{key}-{name}.png')
  z.write(d/'report.json',f'{label}/report.json')
 z.write(image,image.name);z.write(audit,audit.name)
print(json.dumps(stats,indent=2));
for f in [image,audit,pack]:print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
