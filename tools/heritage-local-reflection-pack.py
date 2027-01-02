"""Pack linear native proxy + encoded depth, no source photos."""
from pathlib import Path
import argparse,hashlib,json,numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('bake',type=Path);p.add_argument('assets',type=Path);p.add_argument('pins',type=Path);a=p.parse_args();a.assets.mkdir(parents=True,exist_ok=True)
rows=json.loads((a.bake/'bake-report.json').read_text())['rows'];can=Image.new('RGB',(1024,840),(22,24,27));dr=ImageDraw.Draw(can)
for i,r in enumerate(rows):
 raw=(a.bake/(r['kind']+'.rgba')).read_bytes();assert hashlib.sha256(raw).hexdigest()==r['rawRGBAHash']
 im=np.frombuffer(raw,dtype=np.uint8).reshape(r['atlasHeight'],r['width'],4)
 out=a.assets/(r['kind']+'.png'); Image.fromarray(im,'RGBA').save(out,optimize=True)
 assert np.array_equal(np.asarray(Image.open(out).convert('RGBA')),im)
 for j,mode in enumerate(['day','dusk','night']):
  s=im[j*264+4:j*264+260][::-1].copy();c=s[:,:,:3]/255; s[:,:,:3]=np.clip(np.where(c<=.0031308,12.92*c,1.055*np.power(c,1/2.4)-.055)*255+.5,0,255).astype(np.uint8)
  y=j*280;dr.text((i*512+10,y+6),r['kind']+' | '+mode+' native reflection proxy',fill='white');can.paste(Image.fromarray(s),(i*512,y+24),Image.fromarray(np.where(s[:,:,3]>0,255,0).astype(np.uint8)))
 r['assetName']=out.name;r['assetBytes']=out.stat().st_size;r['assetSHA256']=hashlib.sha256(out.read_bytes()).hexdigest()
can.save(a.bake/'native-reflection-contact.jpg',quality=95)
a.pins.write_text(json.dumps({'schema':1,'modeOrder':['day','dusk','night'],'rows':rows},indent=2))
