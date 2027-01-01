"""Reproducible original glyph masks for observed 2025 signage; no source photo pixels.
Noto CJK (SIL OFL) and DejaVu Sans system fonts, approximation to actual raised letters.
"""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import argparse,hashlib,json
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
fontpath='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc';en='/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf'
# Actual 2025 AIA red raised top letters are mapped as physical extruded
# geometry. The small second line below is evidence-backed Chinese wording.
items=[('aia-hanzi','友邦保险',fontpath,88,(190,20,22,255)),('cmb-hanzi','招商银行',fontpath,118,(55,43,37,255)),('cmb-english','CHINA MERCHANTS BANK',en,51,(55,43,37,255))]
rows=[]
for name,txt,path,size,col in items:
 f=ImageFont.truetype(path,size,index=2 if path==fontpath else 0);bb=f.getbbox(txt);w,h=bb[2]-bb[0]+12,bb[3]-bb[1]+12;im=Image.new('RGBA',(w,h));d=ImageDraw.Draw(im);d.text((6-bb[0],6-bb[1]),txt,font=f,fill=col);o=a.out/(name+'.png');im.save(o,optimize=True);rows.append({'name':o.name,'text':txt,'dimensions':[w,h],'bytes':o.stat().st_size,'sha256':hashlib.sha256(o.read_bytes()).hexdigest()})
(a.out/'signs-manifest.json').write_text(json.dumps(rows,ensure_ascii=False,indent=2))
print(rows)
