"""CC0 source palette study. No textured facade is emitted from this tool."""
from pathlib import Path
from PIL import Image,ImageDraw
import hashlib,json,numpy as np,argparse
p=argparse.ArgumentParser();p.add_argument('source');p.add_argument('json_out');p.add_argument('proof');a=p.parse_args()
f=Path(a.source);raw=f.read_bytes();assert hashlib.sha1(raw).hexdigest()=='6b279e089fcf64be6e4bd7128446dfb3c5543690','Wikimedia exact source mismatch'
img=Image.open(f).convert('RGB');assert img.size==(5184,3456)
boxes={'upper_pale_stone':[(1536,1441,1636,1460),(1517,1922,1632,1944)],'lower_warm_stone':[(1534,2583,1622,2608),(1593,3044,1678,3055)]}
d={'source':'https://commons.wikimedia.org/wiki/File:Asia_Building,_Shanghai_20250501.jpg','author':'Suicasmo','license':'CC0 1.0','source_sha1':hashlib.sha1(raw).hexdigest(),'source_sha256':hashlib.sha256(raw).hexdigest(),'source_bytes':len(raw),'dimensions':img.size,'capture':'2025-05-01 08:59:24 Canon EOS M2 f/10 ISO100 18mm','limits':'Small visual material samples under source exposure/daylight, not absolute albedo, no facade projection, no correction selected from this palette alone','regions':{}}
sheet=Image.new('RGB',(960,370),'#e9e9e3');draw=ImageDraw.Draw(sheet)
for i,(name,rects) in enumerate(boxes.items()):
 pixels=np.concatenate([np.asarray(img.crop(r)).reshape(-1,3) for r in rects]);med=np.median(pixels,0).round(2).tolist();d['regions'][name]={'rects_native_pixels':rects,'sample_pixels':len(pixels),'median_srgb':med,'p10_srgb':np.percentile(pixels,10,axis=0).round(2).tolist(),'p90_srgb':np.percentile(pixels,90,axis=0).round(2).tolist()}
 y=i*170+26;draw.text((10,y-18),name,fill='#232423');draw.rectangle((12,y,118,y+120),fill=tuple(round(x) for x in med));draw.text((12,y+125),str(med),fill='#232423')
 for j,r in enumerate(rects):
  crop=img.crop(r);crop.thumbnail((400,100));sheet.paste(crop.resize((360,96),Image.Resampling.NEAREST),(140+j*400,y));draw.text((140+j*400,y+104),str(r),fill='#232423')
draw.text((10,352),'Suicasmo CC0 original. Enlarged interior material samples; exposure appearance, not calibrated reflectance.',fill='#232423')
Path(a.json_out).write_text(json.dumps(d,indent=2));sheet.save(a.proof)
