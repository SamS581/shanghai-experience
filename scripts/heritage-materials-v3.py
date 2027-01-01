"""Small planar, CC0 surface-only crops from the verified 2025 Customs/HSBC block photos.
No complete facade is embedded. The crop quadrilaterals avoid apertures and foreground edges.
"""
import argparse,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageOps,ImageEnhance,ImageDraw
p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);p.add_argument('--grain',type=Path,default=None);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def chart(name,review,quad,outsize,output,mirror=True):
 im=ImageOps.exif_transpose(Image.open(a.source/(name+'.jpg'))).convert('RGB');scale=im.width/review[0]
 w,h=outsize;dst=np.array([(0,0),(w,0),(w,h),(0,h)],float);src=np.asarray(quad,float)*scale
 A=[];B=[]
 for (x,y),(u,v) in zip(dst,src):
  A.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);B.extend([u,v])
 co=np.linalg.solve(A,B);crop=im.transform(outsize,Image.Transform.PERSPECTIVE,co,resample=Image.Resampling.BICUBIC)
 crop=ImageEnhance.Color(crop).enhance(.58)
 if mirror:
  tile=Image.new('RGB',(w*2,h*2));tile.paste(crop,(0,0));tile.paste(ImageOps.mirror(crop),(w,0));tile.paste(ImageOps.flip(crop),(0,h));tile.paste(ImageOps.mirror(ImageOps.flip(crop)),(w,h));crop=tile
 crop.save(a.out/output,'WEBP',quality=94,method=6)
 return {'source':name,'reviewSize':review,'quad':quad,'pixels':list(crop.size),'mirrored':mirror}
data={}
for args in [
 ('customs2',(800,1200),[(202,570),(244,582),(234,803),(195,795)],(190,840),'customs-stone-v3.webp',True),
 ('customs1',(800,1200),[(402,496),(430,490),(431,521),(400,528)],(125,132),'customs-bronze-v3.webp',False),
 ('customs1',(800,1200),[(550,350),(581,342),(582,366),(552,374)],(128,96),'customs-frieze-v3.webp',False),
 ('hsbc2',(1200,800),[(125,304),(157,309),(158,548),(113,543)],(140,650),'hsbc-stone-v3.webp',True),
 ('communications',(800,1200),[(243,420),(293,418),(288,761),(234,765)],(180,1200),'communications-wall-v3.webp',True),
 ('russo',(1200,800),[(162,350),(195,350),(189,431),(154,432)],(125,280),'russo-cream-v3.webp',True)
]:
 out=args[-2];data[out]=chart(*args)
(a.out/'surface-chart-report.json').write_text(json.dumps(data,indent=2))
# Architectural stone synthesis: small visually screened interior stone colour
# patches from the photo, laid out on a clean physical staggered ashlar chart.
# This deliberately rejects the initial mirrored crop with corner/pilaster seams.
def sample_ashlar(name,review,rects,out,pitch=(4,8)):
 im=ImageOps.exif_transpose(Image.open(a.source/(name+'.jpg'))).convert('RGB');scale=im.width/review[0]
 colors=[]
 for rect in rects:
  px=np.asarray(im.crop(tuple(round(v*scale) for v in rect)).convert('RGB'),float)/255
  # Median colour only, excluding dark seams and aperture pixels from the surface model.
  flat=px.reshape(-1,3);l=flat@np.array([.2126,.7152,.0722]);flat=flat[(l>=np.quantile(l,.30))&(l<=np.quantile(l,.90))]
  col=np.median(flat,axis=0);gray=col@np.array([.2126,.7152,.0722]);colors.append(gray+(col-gray)*.58)
 grainPath=a.grain or (a.out.parent/'texture'/'granite_tile_04_color.webp')
 grain=Image.open(grainPath).convert('L')
 rectsGrain=[(65,13,143,91),(166,115,245,194),(270,218,347,297),(372,320,449,401)]
 grains=[grain.crop(x) for x in rectsGrain]
 W=768;H=768;nx,ny=pitch;cw=W//nx;ch=H//ny
 tile=np.full((H,W,3),[.47,.45,.42],np.float32);height=np.zeros((H,W),np.float32)
 rough=np.full((H,W),.80,np.float32);r=np.random.default_rng(1907)
 for y in range(ny):
  offset=(cw//2) if y%2 else 0
  for x in range(-1,nx+1):
   col=colors[int(r.integers(len(colors)))];g=np.asarray(grains[int(r.integers(len(grains)))].resize((cw-2,ch-2),Image.Resampling.BICUBIC),float)/255
   g=(g-np.median(g))*.28
   patch=np.clip(col[None,None,:]*(1+g[:,:,None])*r.uniform(.975,1.035),0,1)
   hh=np.ones((ch-2,cw-2),np.float32)*.65+g*.28
   # Tile wraps across horizontal seam, so staggered joints remain continuous.
   x0=x*cw+offset+1;y0=y*ch+1
   x0c=max(0,x0);x1c=min(W,x0+cw-2);y1c=min(H,y0+ch-2)
   if x1c<=x0c or y1c<=y0:continue
   tile[y0:y1c,x0c:x1c]=patch[:y1c-y0,x0c-x0:x1c-x0];height[y0:y1c,x0c:x1c]=hh[:y1c-y0,x0c-x0:x1c-x0];rough[y0:y1c,x0c:x1c]=np.clip(.67+g[:y1c-y0,x0c-x0:x1c-x0]*.15,.59,.79)
 from scipy.ndimage import gaussian_filter
 height=gaussian_filter(height,.80,mode='wrap');dy,dx=np.gradient(height);norm=np.dstack([-dx*1.6,dy*1.6,np.ones_like(dx)])
 norm/=np.linalg.norm(norm,axis=2,keepdims=True)
 Image.fromarray(np.uint8(tile*255)).save(a.out/out,'WEBP',quality=94,method=6)
 Image.fromarray(np.uint8((norm*.5+.5)*255)).save(a.out/out.replace('.webp','-normal.webp'),'WEBP',quality=96,method=6)
 Image.fromarray(np.uint8(rough*255)).save(a.out/out.replace('.webp','-roughness.webp'),'WEBP',quality=95,method=6)
 return {'source':name,'reviewSize':review,'sourceStoneSamples':rects,'pixels':[W,H],'method':'measured median source colour per physically clean ashlar block, CC0 Poly Haven interior granite grain, registered generated mortar-normal/roughness; source image seams and complete geometry excluded'}
data['customs-stone-v3.webp']=sample_ashlar('customs1',(800,1200),[(579,442,597,457),(572,476,593,492),(585,518,602,532),(578,558,596,571),(582,594,604,609),(575,629,600,644)],'customs-stone-v3.webp',(5,9))
data['hsbc-stone-v3.webp']=sample_ashlar('hsbc1',(1200,800),[(936,381,946,398),(933,424,948,440),(935,471,948,487),(995,425,1008,442),(998,477,1015,491),(1060,428,1074,445)],'hsbc-stone-v3.webp',(5,9))
(a.out/'surface-chart-report.json').write_text(json.dumps(data,indent=2))
