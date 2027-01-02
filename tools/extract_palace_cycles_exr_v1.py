"""Conservative single-part FLOAT ZIP-scanline EXR parser for actual Cycles
feature passes. Use only declared 640x410 render. No denoising/rendering.
Outputs raw HDR PFMs for independently tested OIDN command line.
"""
from pathlib import Path
import struct,zlib,io,argparse,hashlib,json
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('exr',type=Path);ap.add_argument('out',type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
def cstr(f):
 r=bytearray()
 while True:
  c=f.read(1);assert c
  if c==b'\0':return r.decode('ascii')
  r.extend(c)
with a.exr.open('rb') as f:
 magic,version=struct.unpack('<II',f.read(8));assert magic==20000630 and version==1026
 attrs={}
 while (name:=cstr(f)):
  kind=cstr(f);n=struct.unpack('<I',f.read(4))[0];attrs[name]=f.read(n)
 assert attrs['compression']==b'\x03' and attrs['lineOrder']==b'\0'
 x0,y0,x1,y1=struct.unpack('<4i',attrs['dataWindow']);assert [x0,y0,x1,y1]==[0,0,639,409]
 W,H=x1+1,y1+1;ch=io.BytesIO(attrs['channels']);channels=[]
 while (name:=cstr(ch)):
  typ,pl,_,xs,ys=struct.unpack('<iB3sii',ch.read(16));assert typ==2 and xs==ys==1;channels.append(name)
 count=len(channels);offsets=struct.unpack('<'+str((H+15)//16)+'Q',f.read(8*((H+15)//16)));data=np.empty((H,count,W),'<f4');coverage=np.zeros(H,bool)
 for off in offsets:
  f.seek(off);y,n=struct.unpack('<ii',f.read(8));encoded=f.read(n);h=min(16,H-y);assert 0<=y<H and not coverage[y:y+h].any();size=h*count*W*4
  if len(encoded)==size:buf=encoded
  else:
   v=np.frombuffer(zlib.decompress(encoded),np.uint8);assert len(v)==size
   d=v.astype(np.int64);d[1:]-=128;p=(np.cumsum(d,dtype=np.int64)&255).astype(np.uint8)
   raw=np.empty(size,np.uint8);half=(size+1)//2;raw[::2]=p[:half];raw[1::2]=p[half:];buf=raw.tobytes()
  data[y:y+h]=np.frombuffer(buf,dtype='<f4').reshape(h,count,W);coverage[y:y+h]=True
 assert coverage.all()
def get(prefix,order='RGB'):
 return np.stack([data[:,channels.index('ViewLayer.'+prefix+'.'+k),:] for k in order],axis=-1)
hdr=get('Combined');diff=get('DiffCol');gloss=get('GlossCol');norm=get('Normal','XYZ')
assert np.isfinite(hdr).all() and np.min(hdr)>=0 and np.isfinite(diff).all() and np.isfinite(gloss).all() and np.isfinite(norm).all()
# Raw normal pass and native color passes are not Cycles dedicated
# denoising guides (OIDN unsupported in installed build). Optional composite
# diffuse + glossy color estimated first-hit albedo is explicitly approximate.
albedo=np.clip(diff+gloss,0,1);length=np.linalg.norm(norm,axis=-1,keepdims=True)
normal=np.divide(norm,length,out=np.zeros_like(norm),where=length>1e-8)
def write(name,z):
 p=a.out/name
 with p.open('wb') as f:f.write(f'PF\n{W} {H}\n-1.0\n'.encode());f.write(np.flipud(z).astype('<f4').tobytes())
 return {'name':name,'sha256':hashlib.sha256(p.read_bytes()).hexdigest(),'bytes':p.stat().st_size,'min':float(z.min()),'max':float(z.max()),'median':float(np.median(z))}
report={'sourceEXRSHA256':hashlib.sha256(a.exr.read_bytes()).hexdigest(),'channels':channels,'width':W,'height':H,'features':[write('color-linear.pfm',hdr),write('diffuse-color-linear.pfm',diff),write('glossy-color-linear.pfm',gloss),write('albedo-approx-linear.pfm',albedo),write('normal-raw.pfm',norm),write('normal-normalized.pfm',normal)],'scope':'Raw Cycles combined linear HDR and exact exported render passes only. Diffuse+glossy approximation is not dedicated denoising albedo. Normal is normalized world-space pass, no geometry change.'}
(a.out/'EXR-features-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
