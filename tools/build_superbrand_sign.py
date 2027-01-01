"""Generate factual mall sign text as neutral glyph mask, no copyrighted ads
or source facade photography. Uses local Noto Sans CJK (OFL) and Latin glyphs."""
import argparse,json,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
p=argparse.ArgumentParser();p.add_argument('--font',default='/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc');p.add_argument('--out',type=Path,required=True);a=p.parse_args()
W,H=1024,256;im=Image.new('RGBA',(W,H),(255,255,255,0));d=ImageDraw.Draw(im)
font=ImageFont.truetype(a.font,100,index=2)
def paint(text,box,fontsize):
 f=ImageFont.truetype(a.font,fontsize,index=2);b=d.textbbox((0,0),text,font=f);w=b[2]-b[0];h=b[3]-b[1]
 while w>box[2]-box[0]-22 or h>box[3]-box[1]-10:
  fontsize-=2;f=ImageFont.truetype(a.font,fontsize,index=2);b=d.textbbox((0,0),text,font=f);w=b[2]-b[0];h=b[3]-b[1]
 d.text(((box[0]+box[2]-w)/2-b[0],(box[1]+box[3]-h)/2-b[1]),text,font=f,fill=(255,255,255,255))
paint('正大广场',(0,0,W,128),116);paint('SUPER BRAND MALL',(0,128,W,256),79)
a.out.parent.mkdir(parents=True,exist_ok=True);im.save(a.out,optimize=True)
print(json.dumps({'name':a.out.name,'bytes':a.out.stat().st_size,'sha256':hashlib.sha256(a.out.read_bytes()).hexdigest(),'fontName':font.getname(),'text':['正大广场','SUPER BRAND MALL']}))
