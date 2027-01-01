"""Derive a relative-radiance IBL from real CC0 sky HDR and measured LDR sky colors.

No city photographs are embedded. This is a calibrated color analogy, not
an absolute measured Shanghai HDR environment or dated weather condition.
Retain real cloud radiance variations for physical specular reflection.
"""
from pathlib import Path
import argparse,hashlib,json,math,struct
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
expected='93ca2257ab8e20f71c1ae4680b015e6748af27c909bd3228fb7cd0fdd369611e';assert hashlib.sha256(a.source.read_bytes()).hexdigest()==expected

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

rgb=decode(a.source);h,w,_=rgb.shape;lum=rgb@np.array([.2126,.7152,.0722]);v=np.median(lum[int(h*.40):int(h*.49)],axis=0);win=2*int(w*.028)+1;smooth=np.convolve(np.r_[v[-win//2:],v,v[:win//2]],np.ones(win)/win,mode='same')[win//2:win//2+w];sunX=int(np.argmax(smooth));shift=int(265/360*w)-sunX;rgb=np.roll(rgb,shift,axis=1)
S=json.loads(Path('reference/pudong-twilight-appearance.json').read_text())['samples'];anchors=np.array([0.,.20,.55,math.pi/2]);target=np.array([S['lower_sky']['linearApprox'],S['mid_sky']['linearApprox'],S['zenith']['linearApprox'],S['zenith']['linearApprox']]);el=math.pi*(.5-(np.arange(h)+.5)/h);east=((np.arange(w)+.5)/w>=60/360)&((np.arange(w)+.5)/w<=135/360)
out=np.zeros_like(rgb);gain=2.0 # relative IBL exposure hypothesis, not a measured lux normalization
for y in range(h//2):
 k=max(2,int(h*.016));r0=max(0,y-k);r1=min(h//2,y+k+1);med=np.median(rgb[r0:r1][:,east],axis=(0,1));targ=np.array([np.interp(max(0.,el[y]),anchors,target[:,c]) for c in range(3)]);ratio=np.clip(rgb[y]/np.maximum(med,1e-8),.07,8.)
 # Preserve real sky variation, including >1 radiance highlights. No LDR clipping.
 out[y]=gain*targ*np.power(ratio,.82)
for y in range(h//2,h):
 t=min(1.,(y-h/2)/(h*.16));out[y]=out[h//2-1]*(1.-.88*t)
# Three.js equirect UV maps world north (+Z) to u=.75, east (-X) to u=1,
# south (-Z) to u=.25 and west (+X) to u=.5. Geographic bearing is source x.
out=np.roll(out,int(.75*w),axis=1);out=np.stack([np.asarray(Image.fromarray(out[:,:,i],mode='F').resize((512,256),Image.Resampling.BOX)) for i in range(3)],axis=2).astype(np.float32)
assert np.isfinite(out).all() and out.max()>0
path=a.out/'east-bluehour-relative-v1.hdr';encode(out,path);decoded=decode(path);delta=float(np.abs(decoded-out).max());assert decoded.shape==out.shape and delta<.04
meta={'source':'https://polyhaven.com/a/kloppenheim_01_puresky','license':'CC0','authors':['Greg Zaal','Jarod Guest'],'originalSHA256':expected,'originalDimensions':[w,h],'skyColorReference':'numeric LDR approximate anchors from Lloyd Tudor CC BY-SA 4.0 dusk photo, reference only; no source pixels embedded','relativeExposure':gain,'rotationPixelsBeforeThreeUV':shift,'brightHorizonBearing':265,'threeUVAzimuth':'u=(bearing/360+0.75)%1','outputDimensions':[512,256],'outputLinearRange':[float(out.min()),float(out.max())],'maxRGBEQuantizationError':delta,'bytes':path.stat().st_size,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'limitations':'Uncalibrated relative radiance analogy; no local city reflections, no measured absolute HDR sky.'};(a.out/'east-ibl-manifest.json').write_text(json.dumps(meta,indent=2)+'\n');print(meta)
