"""CC0 relative-radiance environments for the physical lighting review.

Use actual Shanghai Bund night and Shanghai Riverside clear-day HDRIs as
*lighting* inputs (not background/city substitutes). Source orientation is
approximate; actual source coordinates are not the authored camera position.
The dusk sky is the earlier source-calibrated V21 numeric-relative HDR.
For daylight remove the separately-rendered directional sun disk; do not
double-count it. Keep light-colored cloud/horizon components. Compute
relative diffuse transfer to replace a fixed fraction of existing hemi
irradiance across up and four vertical orientations, not absolute lux.
"""
from pathlib import Path
import argparse,json,hashlib,math
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--raw',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--dusk',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def decode(path):
 with path.open('rb') as f:
  while f.readline()!=b'\n':pass
  dim=f.readline().split();assert dim[0]==b'-Y' and dim[2]==b'+X';h,w=int(dim[1]),int(dim[3]);px=np.empty((h,w,4),dtype=np.uint8)
  for y in range(h):
   head=f.read(4);assert head[:2]==b'\x02\x02' and (head[2]<<8|head[3])==w
   for c in range(4):
    x=0
    while x<w:
     n=f.read(1)[0]
     if n>128:n-=128;px[y,x:x+n,c]=f.read(1)[0]
     else:assert n>0;px[y,x:x+n,c]=np.frombuffer(f.read(n),np.uint8)
     x+=n
  rgb=np.ldexp(px[:,:,:3].astype(np.float32),px[:,:,3:4].astype(np.int32)-136);rgb[px[:,:,3]==0]=0;return rgb

def encode(rgb,path):
 h,w,_=rgb.shape;v=rgb.max(axis=2);mant,e=np.frexp(v);factor=np.where(v>1e-32,np.ldexp(np.ones_like(v),8-e),0);p=np.zeros((h,w,4),np.uint8);p[:,:,:3]=np.clip(rgb*factor[:,:,None],0,255).astype(np.uint8);p[:,:,3]=np.where(v>1e-32,e+128,0).astype(np.uint8)
 with path.open('wb') as f:
  f.write(f'#?RADIANCE\nFORMAT=32-bit_rle_rgbe\n\n-Y {h} +X {w}\n'.encode())
  for row in p:
   f.write(bytes([2,2,w>>8,w&255]));
   for c in range(4):
    for i in range(0,w,128):v=row[i:i+128,c].tobytes();f.write(bytes([len(v)]));f.write(v)


raw=[
 ('day','shanghai_riverside',a.raw/'shanghai_riverside.hdr','552670274e9bca21ab1da1d19c77d657a5b049c705da6a4c8530f78e7c741e85',260.,'peak',2.34,.45,'c8dfff',True),
 ('dusk','V21 source-conditioned CC0 sky',a.dusk,'58d0e446a416f9d2a2f28f6485970f565748e49607816d71636b0fcabf64cfd4',None,'aligned',.95,.45,'c0d4e4',False),
 ('night','shanghai_bund',a.raw/'shanghai_bund.hdr','77276a6b67cbf09611efc46e55871eead34e1fc6fa107db412207b91cf74697e',82.9,'pearl_x602',.3588,.30,'c8dfff',False),
 ('overcast','castel_st_angelo_roof',a.raw/'castel_st_angelo_roof.hdr','6bf03efc17702ef636cca6debac18086f22978b1204a4563b72e8b32287f576f',None,'unaligned_analogy',2.34,.45,'c8dfff',False),
]
lumWeight=np.array([.2126,.7152,.0722])
def srgb_to_linear(h):
 q=np.array([int(h[k:k+2],16)/255 for k in (0,2,4)]);return np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4)
def dirs(h,w):
 u=(np.arange(w)+.5)/w; lat=np.pi*(.5-(np.arange(h)+.5)/h)
 # Three equirect u = (bearing/360+0.75)%1. Root north=+Z,east=-X.
 az=(u-.75)*2*np.pi; y=np.sin(lat)[:,None]+np.zeros((h,w))
 x=-np.cos(lat)[:,None]*np.sin(az)[None,:];z=np.cos(lat)[:,None]*np.cos(az)[None,:]
 return np.stack([x,y,z],axis=-1),np.cos(lat)[:,None]*(2*np.pi/w)*(np.pi/h)
def irradiance(rgb):
 h,w,_=rgb.shape;d,dw=dirs(h,w);normals=np.array([[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]])
 E=np.stack([np.sum(rgb*np.maximum(0,d@n)[:,:,None]*dw[:,:,None],axis=(0,1)) for n in normals])
 return E
def colorpreview(x,file):
 exp=.6/max(float(np.median(x[:x.shape[0]//2])),.0001);q=np.clip((x*exp/(1+x*exp))**(1/2.2),0,1);Image.fromarray((q*255).astype('uint8')).save(file,quality=90)
meta={}
for mode,source,path,sha,bearing,anchor,hemi,fraction,skyhex,removeSun in raw:
 assert hashlib.sha256(path.read_bytes()).hexdigest()==sha,path
 rgb=decode(path);h,w,_=rgb.shape;Y=rgb@lumWeight;shift=0;sun_removed=0
 if anchor=='peak':
  # Use brightest upper-hemisphere radiance centroid; source sun direction
  # selected before clipping. replace only a 2 degree cone at source sun,
  # with median of a 4-8 degree annulus to remove directional double energy.
  iy,ix=np.unravel_index(np.argmax(Y[:h//2]),(h//2,w))
  lon=(np.arange(w)+.5)*2*np.pi/w;lat=(.5-(np.arange(h)+.5)/h)*np.pi
  slat=(.5-(iy+.5)/h)*np.pi;slon=(ix+.5)*2*np.pi/w
  cos=np.sin(lat)[:,None]*np.sin(slat)+np.cos(lat)[:,None]*np.cos(slat)*np.cos(lon[None,:]-slon)
  angle=np.rad2deg(np.arccos(np.clip(cos,-1,1)));ann=rgb[(angle>=4)&(angle<=8)];core=np.clip((2.5-angle)/1.,0,1)
  rgb=rgb*(1-core[:,:,None])+np.median(ann,axis=0)[None,None,:]*core[:,:,None]
  sun_removed=int((core>0).sum());shift=int(round(((bearing/360+.75)%1)*w-(ix+.5)))
 elif anchor=='pearl_x602':
  # Pearl visible in CC0 panorama near x=602 of 1024, align its axis
  # to the documented Bund reveal bearing; approximate environmental rotation.
  shift=int(round(((bearing/360+.75)%1)*w-602*w/1024))
 if shift:rgb=np.roll(rgb,shift,axis=1)
 # Preserve chromaticity of bright practicals; soft shoulder bounds extreme
 # hot pixels to 24x mean weighted radiance (not a measured absolute exposure).
 # The actual point/area fixtures retain direct emission separately.
 d,dw=dirs(h,w);Y=rgb@lumWeight;mean=float(np.sum(Y*dw)/(4*np.pi));cap=max(.001,24*mean)
 scale=np.minimum(1.,cap/np.maximum(Y,1e-8));rgb*=scale[:,:,None]
 # Downsample radiance in linear space (same operation for every channel).
 rgb=np.stack([np.asarray(Image.fromarray(rgb[:,:,i].astype('float32'),mode='F').resize((512,256),Image.Resampling.BOX)) for i in range(3)],axis=2)
 E=irradiance(rgb);sky=srgb_to_linear(skyhex);ground=srgb_to_linear('64605a')
 old=np.stack([hemi*sky]+[hemi*.5*(sky+ground)]*4);target=float(np.mean(old@lumWeight)*fraction)
 multiplier=target/max(float(np.mean(E@lumWeight)),1e-8);rgb*=multiplier
 out=a.out/(mode+'-relative.hdr');encode(rgb,out);dec=decode(out)
 assert np.isfinite(dec).all() and dec.max()>0
 meta[mode]={'source':source,'sourceSHA256':sha,'sourceDimensions':[w,h],'skyHexBaseline':skyhex,'originalHemiIntensity':hemi,'replacedFraction':fraction,'targetIrradianceLuma':target,'derivedIrradianceLuma':float(np.mean(irradiance(dec)@lumWeight)),'RGBEQuantizationMaximum':float(np.max(np.abs(dec-rgb))),'rotationPixels':shift,'anchor':anchor,'sunCoreRemovedPixels':sun_removed,'preScaleMeanRadiance':mean,'capRelativeMean':24,'radianceScalar':multiplier,'outputRange':[float(dec.min()),float(dec.max())],'file':out.name,'bytes':out.stat().st_size,'sha256':hashlib.sha256(out.read_bytes()).hexdigest()}
 colorpreview(dec,a.out/(mode+'-preview.jpg'))
(a.out/'lighting-v30-manifest.json').write_text(json.dumps({'modes':meta,'license':'CC0 Poly Haven; V21 relative sky is earlier CC0 derivative conditioned by numeric sky colors. Not radiometric calibration or current exact weather. Environment only; never use HDR panorama as the backdrop.'},indent=2)+'\n')
print(json.dumps(meta,indent=2))
