"""Private actual framebuffer -> projected source tile diagnostic, not a heldout image metric."""
from pathlib import Path
import argparse,json,hashlib
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--samples',type=Path,required=True);ap.add_argument('--actual',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
s=json.loads(a.samples.read_text());report={}
for n,rows in s.items():
 p=a.actual/(n+'-joint.png');im=Image.open(p).convert('RGB');pixels=np.asarray(im);v=np.array(rows);x,y=v[:,:2].astype(int).T;c=pixels[y,x].astype(float);l=c@np.array([.2126,.7152,.0722]);result=[]
 for b in [(2,8),(8,20),(20,50),(2,50)]:
  g=(v[:,3]>=b[0])&(v[:,3]<b[1]);
  for f in [0,1]:
   z=g&(v[:,2]==f)&(l>80);result.append({'distanceM':b,'finish':f,'count':int(z.sum()),'medianDisplayLuma':float(np.median(l[z])) if z.any() else None,'above235Fraction':float(np.mean(l[z]>235)) if z.any() else None})
 report[n]={'frameSha256':hashlib.sha256(p.read_bytes()).hexdigest(),'projectedNativeInteriorSamples':len(v),'entries':result}
 out=Image.new('RGB',(im.width*2,im.height+36),'#18202a');out.paste(im,(0,36));out.paste(im,(im.width,36));d=ImageDraw.Draw(out);d.text((8,7),'Actual native V96 framebuffer',fill='white');d.text((im.width+8,7),'Projected V56 satin interior dots (yellow)',fill='white')
 for q,px,py,L in zip(v[:,2],x,y,l):
  if q and L>80:d.point((int(px)+im.width,int(py)+36),fill=(255,200,40))
 out.save(a.out/(n+'-finish-projection.jpg'),quality=92)
(a.out/'paver-display-luma-proof.json').write_text(json.dumps({'scope':'Projected source floor and V56 tile LUT interior samples, not source image heldout metric or full scene depth visibility. Screen region y>=285, exact 1.65m camera pose, l ±6.7m arc 2-78m, edge distance>25mm, display luma>80 filter for dark occlusion. Fixed actual source V96, no hidden image reconstruction.','frameSource':'actual V96 day 640x410, joint selected V56','data':report},indent=2)+'\n')
