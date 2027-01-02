"""Typeset a text-only present-day bank name, not a copied bank logo.
Noto Sans CJK Bold (SIL OFL; local system installation). No image pixels
from the developer photograph or sources are reused.
"""
import argparse,hashlib
from pathlib import Path
from PIL import Image,ImageDraw,ImageFont
ap=argparse.ArgumentParser();ap.add_argument('out',type=Path);a=ap.parse_args()
font=ImageFont.truetype('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc',66,index=2)
assert font.getname()==('Noto Sans CJK SC','Bold')
w,h=1024,144;im=Image.new('RGB',(w,h),(237,234,225));d=ImageDraw.Draw(im)
d.rectangle((0,0,108,h),(154,25,31));d.rectangle((916,0,w,h),(154,25,31))
label='CITIC BANK  中信银行';b=d.textbbox((0,0),label,font=font);x=(w-(b[2]-b[0]))/2;y=(h-(b[3]-b[1]))/2-b[1]
assert x>=115 and x+b[2]-b[0]<=909
d.text((round(x),round(y)),label,font=font,fill=(32,34,32))
a.out.parent.mkdir(parents=True,exist_ok=True);im.save(a.out,optimize=True)
print(a.out.stat().st_size,hashlib.sha256(a.out.read_bytes()).hexdigest())
