"""Generate factual sign lettering (no source photography, no logo). Noto CJK/OFL."""
import argparse
from pathlib import Path
from PIL import Image,ImageFont,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.parent.mkdir(parents=True,exist_ok=True)
im=Image.new('RGBA',(1024,512),(255,255,255,0));d=ImageDraw.Draw(im);f='/usr/share/fonts/opentype/noto/NotoSerifCJK-Bold.ttc';font=lambda n:ImageFont.truetype(f,n,index=2)
for i in range(2):
 box=(0,128*i,768,128*(i+1));d.text((384,(i+.5)*128),'SHANGRI-LA',anchor='mm',font=font(75),fill=(255,255,255,255),stroke_width=0)
for i,t in enumerate('香格里拉'):d.text((896,64+i*128),t,anchor='mm',font=font(104),fill=(255,255,255,255))
im.save(a.out)
