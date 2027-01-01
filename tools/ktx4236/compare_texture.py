"""Numerical original encoded RGB vs Khronos RGBA8 transcode, no ICC conversion.
Original glTF ImageBitmapLoader disables conversion. All proof images private."""
import argparse,hashlib,io,json,math
from pathlib import Path
from PIL import Image,ImageCms,ImageDraw
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--original',type=Path,required=True);p.add_argument('--decoded',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--proof',type=Path,required=True);a=p.parse_args()
orig=Image.open(a.original);dec=Image.open(a.decoded);assert orig.size==dec.size==(5712,4284);icc=ImageCms.getProfileDescription(ImageCms.ImageCmsProfile(io.BytesIO(orig.info['icc_profile']))).strip()
# Exact encoded numeric data, not a P3-to-sRGB transform.
orig=orig.convert('RGB');dec=dec.convert('RGB');W,H=orig.size
def metric(rect):
 x0,y0,x1,y1=rect;hist=np.zeros(256,dtype=np.int64);sumabs=0;sumsq=0;pixels=0;above8=0;above16=0;bias=np.zeros(3);ss=0.;ssn=0
 for y in range(y0,y1,64):
  end=min(y1,y+64);o=np.array(orig.crop((x0,y,x1,end))).astype('int16');d=np.array(dec.crop((x0,y,x1,end))).astype('int16');diff=d-o;absdiff=np.abs(diff);count=o.shape[0]*o.shape[1];pixels+=count;sumabs+=int(absdiff.sum(dtype=np.int64));sumsq+=int(np.square(diff.astype('int32')).sum(dtype=np.int64));hist+=np.bincount(absdiff.ravel(),minlength=256);bias+=diff.sum(axis=(0,1));mx=absdiff.max(-1);above8+=int((mx>8).sum());above16+=int((mx>16).sum())
  h=o.shape[0]//8*8;w=o.shape[1]//8*8
  if h and w:
   # 8x8 window luminance SSIM, no edge weighting; actual RGB PSNR separate.
   ox=(o[:h,:w,0]*.2126+o[:h,:w,1]*.7152+o[:h,:w,2]*.0722).reshape(h//8,8,w//8,8);dx=(d[:h,:w,0]*.2126+d[:h,:w,1]*.7152+d[:h,:w,2]*.0722).reshape(h//8,8,w//8,8)
   mu1=ox.mean((1,3));mu2=dx.mean((1,3));v1=(ox*ox).mean((1,3))-mu1**2;v2=(dx*dx).mean((1,3))-mu2**2;co=(ox*dx).mean((1,3))-mu1*mu2;c1=(.01*255)**2;c2=(.03*255)**2;vals=(2*mu1*mu2+c1)*(2*co+c2)/((mu1**2+mu2**2+c1)*(v1+v2+c2));ss+=vals.sum();ssn+=vals.size
 mse=sumsq/(pixels*3);return {'rect':rect,'pixels':pixels,'rgbMAECode':sumabs/(pixels*3),'rgbPSNRdB':10*math.log10(255**2/max(mse,1e-20)),'luminanceSSIM8x8':ss/max(1,ssn),'signedMeanRGBBiasCode':(bias/pixels).tolist(),'pixelFractionMaxChannelAbove8':above8/pixels,'pixelFractionMaxChannelAbove16':above16/pixels,'p95ChannelAbsoluteError':int(np.searchsorted(np.cumsum(hist),.95*pixels*3)),'p99ChannelAbsoluteError':int(np.searchsorted(np.cumsum(hist),.99*pixels*3))}
# Whole image and previously source-observed skyline area (not heldout).
regions={'full':(0,0,W,H),'miraeKnownSourceCrop':(3700,2140,3980,2810),'centralSkylineContext':(2800,1850,4550,2850),'fineFacadeCrop':(3730,2250,3930,2440)}
report={'sourceSHA256':hashlib.sha256(a.original.read_bytes()).hexdigest(),'decodedSHA256':hashlib.sha256(a.decoded.read_bytes()).hexdigest(),'dimensions':[W,H],'sourceICC':icc,'comparison':'encoded numeric RGB, orientation same; no P3 gamut conversion. Khronos rgba8 CPU transcode, not actual GPU compressed target.','regions':{k:metric(v) for k,v in regions.items()}}
a.out.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
# Diagnostic visual crops only (actual original/decoded native pixels).
rect=regions['fineFacadeCrop'];w,h=rect[2]-rect[0],rect[3]-rect[1];out=Image.new('RGB',(w*3*2,h*3+30),'#1b2028');draw=ImageDraw.Draw(out)
for i,(label,img) in enumerate([('Original JPEG encoded RGB',orig),('Actual Khronos RGBA8 transcode',dec)]):
 out.paste(img.crop(rect).resize((w*3,h*3),Image.Resampling.NEAREST),(i*w*3,30));draw.text((i*w*3+8,8),label,fill='white')
out.save(a.proof,quality=95)
