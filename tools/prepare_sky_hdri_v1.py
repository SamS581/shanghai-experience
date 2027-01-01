"""CC0 pure-sky HDR to blue-hour angular display radiance. No scene photos embedded.
Normalize to the measured east-facing 2024 Shanghai sky palette; retain the
photographic cloud residual and azimuthal gradient, not another city background.
"""
from pathlib import Path
import argparse,hashlib,math,json
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sources={'qwantani_dusk_2_puresky_2k.hdr':('440d1b5d29c79bea0985a13777642df6829e80399602a9d5f39bc20203ae6d1b','https://polyhaven.com/a/qwantani_dusk_2_puresky'), 'kloppenheim_01_puresky_2k.hdr':('93ca2257ab8e20f71c1ae4680b015e6748af27c909bd3228fb7cd0fdd369611e','https://polyhaven.com/a/kloppenheim_01_puresky')}
expected,page=sources[a.source.name];assert hashlib.sha256(a.source.read_bytes()).hexdigest()==expected
def read_rgbe(path):
 with path.open('rb') as f:
  lines=[]
  while True:
   l=f.readline();lines.append(l.decode('ascii',errors='replace').strip())
   if l==b'\n':break
  dim=f.readline().split();assert dim[0]==b'-Y' and dim[2]==b'+X';h,w=int(dim[1]),int(dim[3]);px=np.empty((h,w,4),dtype=np.uint8)
  for y in range(h):
   head=f.read(4);assert head[:2]==b'\x02\x02' and (head[2]<<8|head[3])==w
   for c in range(4):
    x=0
    while x<w:
     z=f.read(1)[0]
     if z>128:
      n=z-128;px[y,x:x+n,c]=f.read(1)[0];x+=n
     else:
      n=z;assert n>0;px[y,x:x+n,c]=np.frombuffer(f.read(n),np.uint8);x+=n
  rgb=np.ldexp(px[:,:,:3].astype(np.float32),px[:,:,3:4].astype(np.int32)-136)
  rgb[px[:,:,3]==0]=0
  return rgb,lines
rgb,header=read_rgbe(a.source);h,w,_=rgb.shape
# Determine setting sun's bright horizon region from averaged real radiance.
# Row 0 zenith, y=h/2 horizon. Use robust percentile and average horizontal window.
lum=np.einsum('ijk,k->ij',rgb,[.2126,.7152,.0722]);y0=int(h*.40);y1=int(h*.49)
v=np.median(lum[y0:y1],axis=0);win=2*int(w*.028)+1
smooth=np.convolve(np.r_[v[-win//2:],v,v[:win//2]],np.ones(win)/win,mode='same')[win//2:win//2+w]
sunX=int(np.argmax(smooth));u=(np.arange(w)+.5)/w
# Create display map in geographic bearing (x=0 N, u=.25 E, .5 S, .75 W).
targetSunBearing=265.;desiredX=int(targetSunBearing/360*w);shift=desiredX-sunX
rgb=np.roll(rgb,shift,axis=1);lum=np.roll(lum,shift,axis=1)
# Use original numerical measured source palette, which contains approximate
# linear display radiance; full source camera/EXIF differs, no exact HDR claim.
S=json.loads(Path('reference/pudong-twilight-appearance.json').read_text())['samples']
# Source sky was measured 0..roughly 30deg elevation, interpolate its
# lower/mid/zenith samples to avoid unbounded extrapolation to top.
anchorsE=np.array([0.,.20,.55,math.pi/2]);target=np.array([S['lower_sky']['linearApprox'],S['mid_sky']['linearApprox'],S['zenith']['linearApprox'],S['zenith']['linearApprox']])
el=math.pi*(.5-(np.arange(h)+.5)/h)
out=np.zeros_like(rgb,dtype=np.float32);gain=[];east=(u>=60/360)&(u<=135/360)
for y in range(h//2):
 # median of the east-facing range, not measured exact sky. Mild row smoothing
 # limits cloud band flattening without over-brightening individual clouds.
 k=max(2,int(h*.016));r0=max(0,y-k);r1=min(h//2,y+k+1)
 measured=np.median(rgb[r0:r1][:,east],axis=(0,1))
 targ=np.array([np.interp(max(0.,el[y]),anchorsE,target[:,c]) for c in range(3)])
 g=targ/np.maximum(measured,1e-8);gain.append(g.tolist())
 rr=rgb[y]*g
 ratio=np.clip(rr/np.maximum(targ,1e-7),0.20,4.)
 # A compressive residual for clouds/radiance, preserving base color and
 # dark cloud silhouettes. Keep authentic warm directional twilight glow
 # but not a bright sun disk in a post-sunset scene.
 scaled=targ*(.22+.78*np.power(ratio,.68))
 out[y]=scaled/(1.+np.maximum(0.,scaled-.65)*1.8)
# Ground hemisphere is only used for environmental capture. No foreign
# terrain required; dark neutral horizon gradient below the skyline.
for y in range(h//2,h):
 t=min(1.,(y-h/2)/(h*.16))
 out[y]=out[h//2-1]*(1.-.84*t)
out=np.clip(out,0,1)
def srgb(a):return np.where(a<=.0031308,12.92*a,1.055*np.power(a,1/2.4)-.055)
tex=np.round(srgb(out)*255).astype(np.uint8)
dest=a.out/'bluehour-pure-sky.webp';Image.fromarray(tex).save(dest,quality=95,method=6)
# Reference review panorama only, with displayed texture values.
Image.fromarray(tex[:h//2]).resize((1024,256)).save(a.out/'bluehour-pure-sky-review.jpg',quality=93)
stats={'source':page,'license':'CC0','authors':['Greg Zaal (photography)','Jarod Guest (processing)'],'sourceSha256':hashlib.sha256(a.source.read_bytes()).hexdigest(),'sourceBytes':a.source.stat().st_size,'dimensions':[w,h],'sourceBrightHorizonX':sunX,'rotatedBrightHorizonBearing':targetSunBearing,'shiftPixels':shift,'sourceLinearRange':[float(rgb.min()),float(rgb.max())],'targetLinearAnchors':target.tolist(),'eastCalibrationSectorDegrees':[60,135],'outputSha256':hashlib.sha256(dest.read_bytes()).hexdigest(),'outputBytes':dest.stat().st_size,'mode':'Display-referred, measured Shanghai east-facing palette + unrelated CC0 pure-sky angular residual; authored weather analogy only, not captured Shanghai conditions or calibrated HDR illumination.'}
(a.out/'sky-hdri-v1.json').write_text(json.dumps(stats,indent=2))
print(stats)
