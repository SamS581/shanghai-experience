"""Generate new factual sign typography from SIL OFL Noto fonts; no source-image pixels."""
from PIL import Image,ImageDraw,ImageFont
from pathlib import Path
import argparse,hashlib,json
p=argparse.ArgumentParser();p.add_argument('--out',required=True,type=Path);p.add_argument('--cjk',type=Path,default=Path('/usr/share/fonts/opentype/noto/NotoSansCJK-Bold.ttc'));p.add_argument('--latin',type=Path,default=Path('/usr/share/fonts/truetype/noto/NotoSans-Bold.ttf'));a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
W,H=512,256;R=Image.new('L',(W,H));G=Image.new('L',(W,H));cf=ImageFont.truetype(str(a.cjk),size=164,index=2);lf=ImageFont.truetype(str(a.latin),size=73)
def center(im,tx,font,cy):
 d=ImageDraw.Draw(im);b=d.textbbox((0,0),tx,font=font);d.text(((W-(b[2]-b[0]))*.5-b[0],cy-(b[3]-b[1])*.5-b[1]),tx,font=font,fill=255)
center(R,'震 旦',cf,96);center(G,'AURORA',lf,211)
# R Chinese; G English; B=0; A=opaque. Separate channel daylight/night phase.
im=Image.merge('RGBA',(R,G,Image.new('L',(W,H)),Image.new('L',(W,H),255)));f=a.out/'aurora-authored-sign-v1.png';im.save(f,optimize=True)
report={'filename':f.name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'bytes':f.stat().st_size,'dimensions':[W,H],'cjkFontSHA256':hashlib.sha256(a.cjk.read_bytes()).hexdigest(),'latinFontSHA256':hashlib.sha256(a.latin.read_bytes()).hexdigest(),'fontLicense':'SIL Open Font License 1.1: https://openfontlicense.org/; standard lettering only, not a tracing or actual trademark artwork','sourcePhotoPixels':0,'channelUsage':{'r':'Chinese 震旦','g':'Latin AURORA','b':'zero','a':'opaque'}}
(a.out/'aurora-sign-manifest.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
