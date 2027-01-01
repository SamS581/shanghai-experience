"""Full-frame native V10 / V11 proof, same camera/aspect; exclude HUD from delta."""
from pathlib import Path
import argparse,json,hashlib,zipfile
from PIL import Image,ImageDraw,ImageFont
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--baseline',type=Path,required=True);p.add_argument('--final',type=Path,required=True);p.add_argument('--first',type=Path);p.add_argument('--asset-study',type=Path);p.add_argument('--out',type=Path,default=Path('private'));a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
base=json.loads((a.baseline/'report.json').read_text())['frontage10'];final=json.loads((a.final/'report.json').read_text());assert not final['errors'] and not final['failed'] and not final['external'];font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',20);small=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',17)
views=['heritage','centralWest','centralWestShift'];grid=Image.new('RGB',(1600,3*550+38),(21,26,32));draw=ImageDraw.Draw(grid);draw.text((13,8),'ACT 3 V11 — native 1.65m eye-height, source-licensed human meshes; not photoreal',font=font,fill='white');stats={}
for i,n in enumerate(views):
 b=base['views'][n];f=final['views'][n];assert f['camera']==b['camera'] and f['worldEN']==b['worldEN'] and abs(f['eyeHeight']-1.65)<1e-8
 before=Image.open(a.baseline/f'frontage10-{n}.png').convert('RGB').resize((800,520),Image.Resampling.LANCZOS);after=Image.open(a.final/f'frontage11-{n}.png').convert('RGB');assert after.size==(800,520);delta=np.abs(np.asarray(before).astype(np.int16)-np.asarray(after).astype(np.int16));delta=delta[:485];stats[n]={'changedPixelPercentAbove8':float((delta.max(2)>8).mean()*100),'RGB8MAE':float(delta.mean()),'camera':f['camera'],'worldEN':f['worldEN'],'eyeHeight':f['eyeHeight'],'baselineDrawCalls':b['calls'],'candidateDrawCalls':f['calls'],'baselineTriangles':b['triangles'],'candidateTriangles':f['triangles']}
 for j,(im,lab) in enumerate([(before,'V10 — prior empty street'),(after,'V11 — real skinned avatars')]):x=j*800;y=i*550+38;draw.text((x+10,y+5),f'{n} | {lab}',font=small,fill='white');grid.paste(im,(x,y+30))
image=a.out/'act3-heritage-v11-proof-grid.jpg';grid.save(image,quality=91,subsampling=0)
motion=Image.new('RGB',(1600,550),(21,26,32));d=ImageDraw.Draw(motion);d.text((12,8),'Same camera t=0',font=small,fill='white');d.text((812,8),'Same camera t=2.0s — native mocap + bounded translation',font=small,fill='white');motion.paste(Image.open(a.final/'frontage11-centralWest.png').convert('RGB'),(0,30));motion.paste(Image.open(a.final/'frontage11-centralWest-2s.png').convert('RGB'),(800,30));mo=a.out/'act3-heritage-v11-motion-grid.jpg';motion.save(mo,quality=92,subsampling=0)
audit=a.out/'act3-heritage-v11-render-audit.json';audit.write_text(json.dumps({'matchedViews':stats,'actual':final,'note':'V10 original 1000×650 browser screenshot resampled to exact aspect; V11 actual 800×520 renderer framebuffer. Lowest 35px excluded from appearance delta to avoid V10 HUD. Pixel delta is not photo accuracy. Initial browser compositor failed; final native framebuffer directly read, not edited.'},indent=2));pack=a.out/'act3-heritage-v11-proofs.zip'
with zipfile.ZipFile(pack,'w',zipfile.ZIP_DEFLATED,compresslevel=5) as z:
 for n in views:z.write(a.baseline/f'frontage10-{n}.png',f'V10/frontage10-{n}.png')
 for f in a.final.glob('*.png'):z.write(f,f'V11/{f.name}')
 if a.first:
  for f in a.first.glob('*.png'):z.write(f,f'V11-initial/{f.name}')
  z.write(a.first/'report.json','V11-initial/report.json')
 if a.asset_study:z.write(a.asset_study,'licensed-character-asset-study.png')
 z.write(audit,audit.name);z.write(image,image.name);z.write(mo,mo.name)
print(json.dumps(stats,indent=2));print('motion',final['distancesM'],'foot',final['maxActualSkinnedFootErrorM']);
for f in [image,mo,audit,pack]:print(f.name,f.stat().st_size,hashlib.sha256(f.read_bytes()).hexdigest())
