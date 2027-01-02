"""Private source-conditioned pale facing material. No reference photo pixels."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.signal import find_peaks
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('out',type=Path);ap.add_argument('pins',type=Path);args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
files={}
src={}
for slot in ['color','normal','roughness']:
 p=args.source/f'red_brick_{slot}.webp';src[slot]={'file':p.name,'sha256':sha(p),'bytes':p.stat().st_size}
 a=np.array(Image.open(p).convert('RGB'));assert a.shape==(1024,1024,3)
 if slot=='color':
  orig=a.copy();f=a.astype(float);r=f[:,:,0]-f[:,:,1]
  # Native chroma-derived soft mortar/fired-face segmentation; no painted regular grid.
  t=np.clip((r-10)/24,0,1);t=t*t*(3-2*t)
  L=f@np.array([.2126,.7152,.0722]);face=L[t>.95];mort=L[t<.05]
  F=np.median(face);M=np.median(mort)
  # Neutral cool pearl-grey unlit palette, visually conditioned but unmeasured.
  # Preserve true native face grain and mortar variation; no photo illumination baked in.
  targetFace=np.array([158.,162.,164.]);targetMort=np.array([116.,119.,118.])
  a=(targetFace+(L-F)[:,:,None]*.88)*t[:,:,None]+(targetMort+(L-M)[:,:,None]*.90)*(1-t[:,:,None]);a=np.rint(np.clip(a,0,255)).astype('uint8')
  recolor=a.copy();mask=t;z=mask.mean(axis=1);z-=z.mean();spectrum=np.abs(np.fft.rfft(z));peaks=find_peaks(spectrum)[0];vertical=int(max(peaks,key=lambda x:spectrum[x]))
  z=mask-mask.mean(axis=1,keepdims=True);corr=np.fft.irfft(abs(np.fft.rfft(z,axis=1))**2,axis=1).mean(0);lags=find_peaks(corr[:512])[0];lag=int(max(lags,key=lambda x:corr[x]));assert vertical==20 and 168<=lag<=174
  # Native 6 full horizontal and 20 courses, 0.145m × 0.072m pitch estimated in existing source.
  stats={'dominantCoursesFFT':vertical,'dominantHorizontalAutocorrelationPx':lag,'horizontalBrickCount':6,'facePixels':int((t>.95).sum()),'mortarPixels':int((t<.05).sum()),'sourceFaceMedian':F,'sourceMortarMedian':M,'derivedFaceMedianRGB':np.median(a[t>.95],axis=0).tolist(),'derivedMortarMedianRGB':np.median(a[t<.05],axis=0).tolist()}
  assert np.median(a[t>.95],axis=0).mean()-np.median(a[t<.05],axis=0).mean()>30
 q=args.out/f'palace-brick-{slot}.webp';Image.fromarray(a).save(q,lossless=True,method=6);assert np.array_equal(a,np.array(Image.open(q).convert('RGB')))
 files[slot]={'file':q.name,'sha256':sha(q),'bytes':q.stat().st_size}
 if slot=='normal':norm=a.copy()
 if slot=='roughness':rough=a.copy()
pins={'schema':1,'sourceCC0':'Poly Haven red_brick full scan as existing licensed private V7 derivative; source texture files pinned; use source normal convention unchanged','source':src,'files':files,'width':1024,'height':1024,'periodM':[.87,1.44],'brickPitchM':[.145,.072],'stats':stats,'notes':'Source N13/N14 show pale neutral/cool facing and visible gray mortar. Authored source-conditioned material, not measured spectral albedo. Native CC0 grain and joints, normal and roughness preserved exactly decoded. No reference photo pixels.'}
args.pins.write_text(json.dumps(pins,indent=2)+'\n')
# Compare atlas modules at physical aspect; CPU-only material proof, not scene render.
W,H=435,720
out=Image.new('RGB',(3*W+40,H+64),'#20242a');d=ImageDraw.Draw(out)
for i,(title,im) in enumerate([('CC0 source red-brick',orig),('Pale ceramic derived albedo',recolor),('Native tangent-space normal',norm)]):
 x=10+i*(W+10);d.text((x,8),title,fill='#ffffff');out.paste(Image.fromarray(im).resize((W,H),Image.Resampling.LANCZOS),(x,30))
d.text((10,H+39),'0.87m × 1.44m module; 6 bricks × 20 courses | CPU material atlas only',fill='#ffffff');out.save(args.out/'material-proof.png')
print(json.dumps(stats))
