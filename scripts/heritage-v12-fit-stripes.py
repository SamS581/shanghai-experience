"""Fit transverse stone-band center, width and slope from recovered prior owner-
authorized CC-BY-SA Mapillary training atlas. No source pixels in material.
Independent lateral sample split tests the station-line fit, NOT new photographs.
The source is 7.5 cm and cannot justify survey-level individual slab joints.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image
from scipy.ndimage import map_coordinates, gaussian_filter
from scipy.signal import find_peaks
p=argparse.ArgumentParser();p.add_argument('atlas',type=Path);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
assert hashlib.sha256(a.atlas.read_bytes()).hexdigest()=='99af8fdf4831b99d53e3a21605275729739812c6ecadc3d69f0f69247f6ab169'
im=np.asarray(Image.open(a.atlas).convert('RGBA'));assert im.shape==(6801,1520,4)
gray=im[:,:,:3].mean(axis=-1)/255;valid=im[:,:,3]>250
gray=gaussian_filter(gray,.75)
rows=np.array(json.load(open(Path(__file__).resolve().parents[1]/'reference/bund-heritage-road-v3.json'))['rows'])
def shore(s):return np.interp(s,rows[:,0],rows[:,4])
def fetch(e,s):
    ij=np.array([(s+208)/.075-.5,(e+12)/.075-.5])
    values=map_coordinates(gray,ij,order=1,mode='constant',cval=0)
    validv=map_coordinates(valid.astype('f4'),ij,order=1,mode='constant',cval=0)>.995
    return np.where(validv&(values>.22)&(values<.85),values,np.nan)
# Search trace curves; compare center intensity with neighboring stone, fit
# slopes only on alternating lateral samples, reserve the other half.
s=np.arange(-204,270,.10);e0=shore(s)-9.25
slopes=np.arange(-.50,.501,.025);lateral=np.arange(-4.75,4.76,.50)
ee=np.broadcast_to(e0[:,None,None]+lateral[None,None,:],(len(s),len(slopes),len(lateral)))
ss=s[:,None,None]+slopes[None,:,None]*lateral[None,None,:]
ctr=fetch(ee,ss);back=(fetch(ee,ss-1.6)+fetch(ee,ss+1.6))/2
delta=back-ctr
def med(x):
    import warnings
    with warnings.catch_warnings():
        warnings.simplefilter('ignore');return np.nanmedian(x,axis=-1)
train=med(delta[:,:,::2]);n=(np.isfinite(delta[:,:,::2])).sum(-1);train=np.where(n>=5,train,-1)
idx=train.argmax(axis=1);signal=train[np.arange(len(s)),idx];peaks,_=find_peaks(signal,distance=27,prominence=.018,height=.025)
out=[]
for k in peaks:
   st=float(s[k]);e=float(e0[k]);b=float(slopes[idx[k]])
   h=delta[k,idx[k],1::2];n=int(np.isfinite(h).sum());hmed=float(med(h))
   if n<5 or hmed<.018:continue
   # Robust line-width profile; use independent subsets as a consistency check.
   offsets=np.arange(-1.6,1.601,.075);E=np.broadcast_to(e+lateral[None,:],(len(offsets),len(lateral)))
   S=st+b*lateral[None,:]+offsets[:,None];rgb=fetch(E,S);base=np.nanmedian(np.r_[rgb[:4],rgb[-4:]],axis=0)
   loss=base[None,:]-rgb
   d=med(loss[:,::2]);dh=med(loss[:,1::2]);center=np.argmin(abs(offsets));thr=max(.024,d[center]*.43)
   if not np.isfinite(d[center]) or d[center]<.025:continue
   lo=hi=center
   while lo>1 and d[lo-1]>=thr:lo-=1
   while hi<len(d)-2 and d[hi+1]>=thr:hi+=1
   width=max(.25,min(1.95,(hi-lo+1)*.075));cs=st+float((offsets[hi]+offsets[lo])/2)
   if not np.isfinite(dh[center]) or dh[center]<.018:continue
   contrast=float(max(.045,min(.35,hmed/max(.22,med(back[k,idx[k],1::2])))))
   out.append(dict(e=round(e,4),s=round(cs,4),slope=round(b,4),width=round(width,4),contrast=round(contrast,4),train=round(float(signal[k]),5),reserved=round(hmed,5),supportTrain=int(n if False else np.isfinite(delta[k,idx[k],::2]).sum()),supportReserved=n))
# Suppress duplicate maximum caused by one wide line.
out.sort(key=lambda x:x['s']);clean=[]
for r in out:
    if clean and r['s']-clean[-1]['s']<2.8:
        if r['reserved']>clean[-1]['reserved']:clean[-1]=r
    else:clean.append(r)
a.out.write_text(json.dumps({'source':'Mapillary / andreymaznyak, CC BY-SA 4.0, former project 0a090f1efd29860b18255d3424ed6adf26b099ba public/mapillaryRoute490/ground.webp; source SHA verified.','boundsXZ':[-12,-208,102,302.075],'texelM':.075,'fitLimit':'Source pixels analyzed only; no photograph is embedded. Alternate lateral samples test local stripe continuation, not a held-out source-camera evaluation. Width approximate, individual grout joints unresolved.','stripes':clean},indent=2))
print('accepted',len(clean),'median contrast',np.median([r['contrast'] for r in clean]),'s range',clean[0]['s'],clean[-1]['s'])
print([(r['s'],r['slope'],r['width'],r['contrast']) for r in clean if -145<r['s']<30])
