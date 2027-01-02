"""Generate microtile *relative* linear light variation from flat granite only.
Source: Peace Hotel - Sassoon House 20251127.jpg / Supanut Arunoprayote /
CC BY 4.0, https://commons.wikimedia.org/wiki/File:Peace_Hotel_-_Sassoon_House_20251127.jpg .
No source photo recorded or included in Git. Photometric variation isn't measured albedo:
remove global local plane, cap contrast, retain native HR2 grain/roughness/normal.
"""
from pathlib import Path
import argparse, hashlib,json
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument("photo",type=Path);ap.add_argument("output",type=Path);a=ap.parse_args()
raw=a.photo.read_bytes()
assert hashlib.sha1(raw).hexdigest()=="1eaab9cb4185e2f7d79a9b64ad16dd05d6168e29"
src=Image.open(a.photo).convert("RGB");assert src.size==(5484,4387)
patches=[(610,3472,638,3500),(770,3472,798,3500),(1210,3472,1238,3500),(1410,3472,1438,3500)]
a.output.mkdir(exist_ok=True,parents=True)
tiles=[];summary=[];sheet=Image.new("RGB",(4*192,430),(232,229,224));draw=ImageDraw.Draw(sheet)
for i,r in enumerate(patches):
 im=src.crop(r)
 v=np.array(im,dtype=np.float64)/255
 lin=np.where(v<=.04045,v/12.92,((v+.055)/1.055)**2.4)
 y=lin@np.array([.2126,.7152,.0722]);xx,yy=np.meshgrid(np.linspace(-1,1,28),np.linspace(-1,1,28));D=np.stack([np.ones_like(xx),xx,yy],-1)
 c=np.linalg.lstsq(D.reshape(-1,3),y.ravel(),rcond=None)[0];plane=D@c
 val=(y/plane)-1;val-=np.mean(val)
 # Bounded source-derived variation, no transfer of unknown absolute
 # daylight intensity or directional shadow. Retain the native PBR relief.
 factor=1+np.clip(val*.55,-.20,.20)
 norm=np.rint(np.clip(factor/2,0,1)*255).astype("uint8")
 arr=np.concatenate([norm,norm[:,::-1]],axis=1);arr=np.concatenate([arr,arr[::-1,:]],axis=0)
 tile=np.clip(np.array(Image.fromarray(arr).resize((64,64),Image.Resampling.BICUBIC)),102,153);tiles.append(tile)
 display=Image.fromarray(np.rint(np.clip(factor*.55,0,1)**(1/2.2)*255).astype("uint8")).convert("RGB")
 sheet.paste(im.resize((168,168)),(i*192+12,26));sheet.paste(display.resize((168,168)),(i*192+12,235))
 draw.text((i*192+12,8),f"Source stone {i+1}",fill=(30,27,24));draw.text((i*192+12,211),"Relative finish only",fill=(30,27,24))
 summary.append(dict(cropPx=r,meanLinear=float(np.mean(y)),planeCoefficients=c.tolist(),variationMean=float(factor.mean()),variationStd=float(factor.std()),variationRange=[float(factor.min()),float(factor.max())],pathChannel="RGBA"[i]))
out=np.stack(tiles,axis=-1).tobytes()
(a.output/"peace-granite-relative.rgba8").write_bytes(out);sheet.save(a.output/"peace-granite-material-study.jpg",quality=94)
manifest=dict(source=dict(title="Peace Hotel - Sassoon House 20251127.jpg",author="Supanut Arunoprayote",license="CC BY 4.0",licenseURL="https://creativecommons.org/licenses/by/4.0/",sourcePage="https://commons.wikimedia.org/wiki/File:Peace_Hotel_-_Sassoon_House_20251127.jpg",sourceURL="https://upload.wikimedia.org/wikipedia/commons/a/a0/Peace_Hotel_-_Sassoon_House_20251127.jpg",sha1=hashlib.sha1(raw).hexdigest(),sha256=hashlib.sha256(raw).hexdigest(),adaptation="Four selected frontal stone-only patches, local planar photometric detrend, bounded normalized relative luminance, mirrored repeat; no people, logos, signs, seams, sky, or architectural projection"),channels=summary,shape=[64,64,4],bytes=len(out),sha256=hashlib.sha256(out).hexdigest(),periodM=56/108.4,sourcePixelsPerM=108.4,qualifier="Metric scale conditional on native portal spacing. Tilt-shift near-frontal source; tiny planar swatches no additional perspective fit required. Relative finish variation, not calibrated albedo or photogrammetric normal.")
(a.output/"peace-granite-relative.json").write_text(json.dumps(manifest,indent=2)+"\n")
print(json.dumps(manifest,indent=2))
