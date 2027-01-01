"""CC0 facade material charts: rectify only planar wall faces; exclude all apertures and foreground.
Coordinates are the visible original photograph in an 800x1200 EXIF-oriented preview.
Native source originals from Suicasmo / Commons, verified CC0. See docs.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageOps,ImageDraw,ImageFilter,ImageEnhance
from scipy.ndimage import distance_transform_edt, gaussian_filter
parser=argparse.ArgumentParser()
parser.add_argument('source',type=Path);parser.add_argument('out',type=Path);a=parser.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def rectify(name,quad,size):
 photo=ImageOps.exif_transpose(Image.open(a.source/(name+'.jpg'))).convert('RGB')
 scale=photo.width/800
 # input order UL, UR, LR, LL; PIL QUAD UL LL LR UR
 w,h=size;dst=np.array([(0,0),(w,0),(w,h),(0,h)],float);src=np.asarray(quad,float)*scale
 mat=[];b=[]
 for (x,y),(u,v) in zip(dst,src):
  mat.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);b.extend([u,v])
 coeff=np.linalg.solve(mat,b)
 patch=photo.transform(size,Image.Transform.PERSPECTIVE,coeff,resample=Image.Resampling.BICUBIC)
 return patch
peace=rectify('peace',[(469,399),(686,462),(773,1089),(485,1094)],(1400,3000))
peace.thumbnail((700,1500));peace.save(a.out/'peace-rectification-review.jpg',quality=95)
bank=rectify('bank',[(239.88,174),(621.29,43.2),(713.64,1164),(51.57,1134)],(1600,3900))
bank.thumbnail((640,1560));bank.save(a.out/'bank-rectification-review.jpg',quality=95)
# Source surface charts are deliberately restricted to visually inspected stone
# patches, not a whole-building image. Coordinates on the review images below.
def patch_from_preview(im,review_size,rect,outname,mirror=False):
 sx=im.width/review_size[0];sy=im.height/review_size[1]
 crop=im.crop(tuple(round(v*(sx if i%2==0 else sy)) for i,v in enumerate(rect))).convert('RGB')
 if mirror:
  tile=Image.new('RGB',(crop.width*2,crop.height*2))
  tile.paste(crop,(0,0));tile.paste(ImageOps.mirror(crop),(crop.width,0))
  tile.paste(ImageOps.flip(crop),(0,crop.height));tile.paste(ImageOps.mirror(ImageOps.flip(crop)),(crop.width,crop.height));crop=tile
 # remove part of daylight color cast, retain local stone luminance and joint variation
 crop=ImageEnhance.Color(crop).enhance(.58)
 crop.save(a.out/outname,'WEBP',quality=94,method=6)
 return [crop.width,crop.height]
peace=rectify('peace',[(469,399),(686,462),(773,1089),(485,1094)],(1400,3000))
bank=rectify('bank',[(239.88,174),(621.29,43.2),(713.64,1164),(51.57,1134)],(1600,3900))
mapping={}
for nm,im,sz,rect,mirror in [
 ('peace-stone-native.webp',peace,(700,1500),(221,294,270,575),True),
 ('peace-panel-native.webp',peace,(700,1500),(70,135,100,195),False),
 ('bank-stone-native.webp',bank,(640,1560),(160,400,194,735),True),
 ('bank-bronze-native.webp',bank,(640,1560),(256,289,279,324),False)]:
 mapping[nm]={'previewCrop':rect,'pixels':patch_from_preview(im,sz,rect,nm,mirror),'mirrorTile':mirror}
(a.out/'chart-report.json').write_text(json.dumps(mapping,indent=2))
def sign_from_preview(im,review_size,rect,outname):
 sx=im.width/review_size[0];sy=im.height/review_size[1]
 crop=im.crop(tuple(round(v*(sx if i%2==0 else sy)) for i,v in enumerate(rect))).convert('RGB')
 rgb=np.asarray(crop,dtype=np.float32)/255
 luma=rgb@np.array([.2126,.7152,.0722]); sat=rgb.max(2)-rgb.min(2)
 # Stone is pale. Dark metal glyphs + saturated red emblem are retained.
 alpha=np.maximum((.52-luma)*7,(sat-.21)*5)
 alpha=np.clip(alpha,0,1)
 # Bound the small metallic sign elements independently so neighboring stone,
 # window openings and arch voids cannot be reintroduced as planar billboards.
 if outname.startswith('bank'):
  bounds=[(.01,.08,.23,.99),(.246,.125,.400,.94),(.406,.12,.559,.94),(.578,.13,.745,.95),(.760,.11,.925,.94)]
 else:
  bounds=[(.015,.59,.175,.99),(.215,.27,.39,.61),(.656,.30,.81,.65),(.83,.56,.99,.99)]
 mask=Image.new('L',crop.size,0);draw=ImageDraw.Draw(mask)
 for x0,y0,x1,y1 in bounds:draw.rectangle((int(x0*crop.width),int(y0*crop.height),int(x1*crop.width),int(y1*crop.height)),fill=255)
 alpha*=np.asarray(mask)/255
 a8=np.uint8(alpha*255)
 crop.putalpha(Image.fromarray(a8));crop.save(a.out/outname,'WEBP',quality=96,method=6)
sign_from_preview(bank,(640,1560),(218,117,415,163),'bank-sign-native.webp')
# Peace glyphs and crest are separated as a local ornament, not baked façade.
sign_from_preview(peace,(700,1500),(281,1230,433,1291),'peace-crest-native.webp')
