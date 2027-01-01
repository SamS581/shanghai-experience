"""Factual names only, no source photos or brand symbol. Noto Sans CJK (OFL)."""
import argparse
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.parent.mkdir(parents=True,exist_ok=True)
im=Image.new('RGBA',(1024,256),(255,255,255,0));d=ImageDraw.Draw(im);f='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc';font=lambda n:ImageFont.truetype(f,n,index=2)
d.text((512,64),'MIRAE ASSET',anchor='mm',font=font(90),fill=(255,255,255,255));d.text((512,192),'未来资产',anchor='mm',font=font(100),fill=(255,255,255,255));im.save(a.out)
