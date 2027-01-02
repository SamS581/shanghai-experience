"""Generate original tiled exterior material maps; no external photographs.
Approximate panel grid/ribs/roughness, not surveyed façade module schedules.
Pixels use a deterministic seed and authored color constants.
"""
from pathlib import Path
import numpy as np
from PIL import Image
import argparse
p=argparse.ArgumentParser();p.add_argument('out');a=p.parse_args();out=Path(a.out);out.mkdir(parents=True,exist_ok=True)
rng=np.random.default_rng(20270102)
W=1024; H=1024; x,y=np.meshgrid(np.arange(W),np.arange(H))
# 16x16 physical bays/tile; glTF repeat; 64px per nominal bay.
def grid(name,base,metal,mullion,cell_x=64,cell_y=64,vertical=2,horizontal=2,spandrel=False,emissive_ratio=.045):
    fx=(x%cell_x)/cell_x;fy=(y%cell_y)/cell_y
    nx=W//cell_x;ny=H//cell_y
    ix=x//cell_x;iy=y//cell_y;r=rng.normal(0,5,(ny,nx));t=r[iy,ix]
    b=np.zeros((H,W,3),float); b[:]=base
    b+=t[:,:,None]
    b+=((.45-fy)*17 + (fx-.5)*3)[:,:,None]
    # Subtle neutral sky brightness variations; no photographic skyline or fake reflection.
    border=(np.minimum(x%cell_x,cell_x-1-x%cell_x)<vertical)|(np.minimum(y%cell_y,cell_y-1-y%cell_y)<horizontal)
    if spandrel:
        strand=(fy>.78)&(fy<.95)
        b[strand]*=.76
    b[border]=mullion
    # Native geometry is massing; grid texture does not pretend at reflected scene content.
    b+=rng.normal(0,.8,(H,W,1))
    Image.fromarray(np.uint8(np.clip(b,0,255)),'RGB').save(out/f'{name}-base.png',optimize=True)
    mr=np.zeros((H,W,3),np.uint8);mr[:,:,0]=255;mr[:,:,1]=np.uint8(255*.24);mr[:,:,2]=np.uint8(255*metal);mr[border,1]=np.uint8(255*.35);mr[border,2]=np.uint8(255*.6)
    Image.fromarray(mr,'RGB').save(out/f'{name}-orm.png',optimize=True)
    # Sparse room lights only used in separately controlled dusk review; exact occupied rooms unknown.
    e=np.zeros((H,W,3),np.uint8)
    occ=rng.random((ny,nx))<emissive_ratio
    win=occ[iy,ix]&~border&(fy<.8)&(fy>.09)&(fx>.11)&(fx<.89)
    e[win]=np.array([174,146,105],np.uint8)
    Image.fromarray(e,'RGB').save(out/f'{name}-emit.png',optimize=True)
grid('swfc',[111,144,157],.20,[76,94,105],vertical=2,horizontal=2,spandrel=True)
grid('jinmao',[117,130,135],.32,[173,180,180],cell_x=64,cell_y=64,vertical=3,horizontal=2,spandrel=True,emissive_ratio=.035)
grid('shanghai',[77,108,124],.16,[109,132,142],vertical=2,horizontal=2,spandrel=True,emissive_ratio=.045)
# Pearl spheres: diagonally staggered triangular lattice inferred from recognizable mirrored red glass panels.
u=x/64.;v=y/64.;q1=np.abs((u+.5*v)%1-.5);q2=np.abs((u-.5*v)%1-.5);q3=np.abs(v%1-.5)
edge=np.minimum(np.minimum(q1,q2),q3)<.045
r=rng.normal(0,5,(16,16));var=r[y//64,x//64]
a=np.zeros((H,W,3),float);a[:]=[122,87,104];a+=var[:,:,None];a[edge]=[151,151,154];a+=rng.normal(0,1,(H,W,1))
Image.fromarray(np.uint8(np.clip(a,0,255)),'RGB').save(out/'pearl-base.png',optimize=True)
