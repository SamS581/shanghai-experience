"""Original source-observed architectural illumination patterns (no image transfer).
Angular/height chart placed in physical native surface UVs."""
from pathlib import Path
import numpy as np
from PIL import Image
import sys
out=Path(sys.argv[1]);out.mkdir(parents=True,exist_ok=True)
W=1536;H=1536;u,v=np.meshgrid((np.arange(W)+.5)/W,1-(np.arange(H)+.5)/H);rng=np.random.default_rng(20270102)
def pulse(f,c,w):return np.clip(1-abs((f-c+.5)%1-.5)/w,0,1)
def band(z,h,w):return np.clip(1-abs(z-h)/w,0,1)
def rgb(a,col):return a[:,:,None]*np.array(col,dtype=float)
def save(n,r):Image.fromarray(np.uint8(np.clip(r,0,255)),'RGB').save(out/(n+'.png'),optimize=True)
def office(h,nx,nz,prob=.10):
 x=np.minimum(nx-1,(u*nx).astype(int));y=np.minimum(nz-1,(v*nz).astype(int));r=rng.random((nz,nx));occ=r[y,x]<prob
 # grouped tenancy makes a coherent patchy facade, not independent speckling
 rr=rng.random((nz//3+1,nx//4+1));occ|=rr[y//3,x//4]<.09
 win=pulse(u*nx,.5,.44)*pulse(v*nz,.46,.39)
 return rgb(occ*win*.48,[220,176,112])
z=v*468
# Red Pearl shaft: repeated dark inset vertical bays surrounded by red wash and bright red edges.
ap=pulse(u*3+.25,.5,.34)*pulse(z/15.6,.53,.42)
inset=pulse(u*3+.25,.5,.20)*pulse(z/15.6,.53,.30)
wash=(.48+.38*(.5+.5*np.cos(6*np.pi*u))**2)*(1-.70*inset)
frame=np.clip(ap-inset,0,1);low=np.clip((105-z)/35,0,1)
shaft=rgb(wash*(.8+.15*low),[250,25,48])+rgb(frame*.48,[255,52,76])
shaft*=np.where(z>405,.45,1)[:,:,None]
save('pearl-wash',shaft)
# Native spherical pane surfaces get regular latitude/azimuth dot arrays and red undersides.
dots=pulse(u*55+.5*np.floor(z/2.45),.5,.20)*pulse(z/2.45,.5,.20)
under=sum(band(z,h,5.5) for h in [80,255,339])
ball=rgb(.16+np.clip(dots,0,1)*.84,[255,29,53])+rgb(np.clip(under,0,1)*.45,[255,74,77])
save('pearl-dots',ball)
trim=rgb(.25+.75*np.clip(sum(band(z,h,2.) for h in [74,92,111,126,148,171,194,216,239,253,274,295,347,406,435]),0,1),[255,50,62])
trim+=rgb(np.clip((z-445)/22,0,1),[255,230,191]);save('pearl-trim',trim)
# Shanghai Tower: actual native twist panel UV. Cyan vertical/spiral seam,
# violet diagonal/crown line in 605-632m top. Sparse tenant windows behind.
z=v*632;base=office(z,144,140,.07)
stripe=pulse(u,.08+.31*np.clip((z-225)/395,0,1)**1.5,.0085)*np.clip((z-205)/14,0,1)*np.clip((620-z)/10,0,1)
crown=(band(z,621+4*np.sin(u*2*np.pi),1.2)+band(z,613-4*np.sin(u*2*np.pi),1.1))*np.clip((z-601)/5,0,1)
save('shanghai-ribbon',base+rgb(stripe,[35,232,255])+rgb(np.clip(crown,0,1),[100,70,255]))
# SWFC native angle/height: blue perimeter and upper aperture frame/horizontal bands.
z=v*492;base=office(z,112,118,.09);edges=pulse(u*4,.5,.035)*np.clip((z-40)/40,0,1)
upper=pulse(z/2.9,.5,.15)*np.clip((z-427)/8,0,1)*np.clip((491-z)/4,0,1)
roof=band(z,487,2.6)+band(z,470,1.8)
save('swfc-blue',base+rgb(np.clip(edges*.72+upper*.58+roof*.65,0,1),[52,148,255]))
z=v*420.5;base=office(z,100,100,.07);tiers=pulse(z/21.7,.5,.08)*np.clip((z-80)/60,0,1);top=np.clip((z-350)/45,0,1)
save('jinmao-gold',base+rgb(tiers*.55+top*.26,[255,182,89]))
# Convention globe real interior luminous horizontal bands observed in night source 2.
level=sum(band(v,h,.037) for h in [.18,.29,.43,.56,.67,.76])
sections=.44+.56*(.5+.5*np.cos(u*2*np.pi+1))**2
window=pulse(u*36,.5,.42)*pulse(v*22,.5,.40)
save('convention-globe-glow',rgb(np.clip(level,0,1)*sections*.8+window*.14,[172,245,219]))
# Neutral source-shaped pinkish cream uplight at hall pilasters, not whole pink blanket.
fade=np.exp(-v*5)*.8+band(v,.57,.07)*.30
save('convention-stone-uplight',rgb(fade*(.66+.34*pulse(u*12,.5,.35)),[255,154,200]))
save('convention-window-light',rgb(pulse(u*12,.5,.41)*pulse(v*8,.5,.38)*.55,[224,212,169]))
