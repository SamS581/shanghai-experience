"""Original context panel maps, approximate module spacing and no photography."""
from pathlib import Path
import numpy as np
from PIL import Image
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(20270102);S=1024;x,y=np.meshgrid(np.arange(S),np.arange(S))
def panels(name,base,frame,rough,metal,band=.15,vertical=2,horizontal=2,lights=.055):
 u=x%64/64.;v=y%64/64.;cell=(x//64,y//64)
 c=rng.normal(0,6,(16,16));var=c[cell[1],cell[0]]
 rgb=np.zeros((S,S,3),float);rgb[:]=base;rgb+=var[:,:,None];rgb+=((.50-v)*12)[:,:,None]
 rib=(np.minimum(x%64,63-x%64)<vertical)|(np.minimum(y%64,63-y%64)<horizontal)
 sp=(v>1-band);rgb[sp]*=.77;rgb[rib]=frame
 rgb+=rng.normal(0,.7,(S,S,1));Image.fromarray(np.uint8(np.clip(rgb,0,255)),'RGB').save(out/f'{name}-base.png',optimize=True)
 orm=np.zeros((S,S,3),np.uint8);orm[:,:,0]=255;orm[:,:,1]=int(rough*255);orm[:,:,2]=int(metal*255);orm[rib,1]=int(.38*255);orm[rib,2]=int(.6*255)
 Image.fromarray(orm,'RGB').save(out/f'{name}-orm.png',optimize=True)
 e=np.zeros((S,S,3),np.uint8);occ=rng.random((16,16))<lights;w=occ[cell[1],cell[0]]&~rib&(u>.12)&(u<.88)&(v>.12)&(v<.80);e[w]=[159,134,94]
 Image.fromarray(e,'RGB').save(out/f'{name}-emit.png',optimize=True)
panels('context-blue',[62,92,111],[111,127,137],.31,.16,vertical=2,horizontal=2)
panels('context-silver',[98,119,128],[126,137,141],.36,.26,vertical=3,horizontal=2)
panels('context-dark',[45,60,74],[74,87,98],.30,.16,vertical=2,horizontal=2)
panels('context-gold',[107,89,61],[141,126,101],.34,.30,vertical=3,horizontal=2)
panels('context-hotel',[83,97,105],[153,151,140],.43,.10,vertical=4,horizontal=5,band=.22)
# Spherical glazed ribbon: subdued steel/grey-blue transparent appearance with
# narrow floor strip, no map continents or photo projection.
fx=(x%64)/64;fy=(y%64)/64;r=np.zeros((S,S,3),float);r[:]=[80,109,120];r+=rng.normal(0,3,(S,S,1))
rib=(np.minimum(x%64,63-x%64)<1)|(np.minimum(y%64,63-y%64)<1);r[rib]=[139,150,152];r[(fy>.77)&(fy<.86)]*=.78
Image.fromarray(np.uint8(np.clip(r,0,255)),'RGB').save(out/'convention-globe-base.png',optimize=True)
