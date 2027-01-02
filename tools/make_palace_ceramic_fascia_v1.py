"""PCF1 source-conditioned ceramic tile atlas from exact CC0 brick analog.
No photograph pixel use. Physical staggered .145 × .072m, .005m joint; scanned individual face grain, subtle authored recessed mortar.
"""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,distance_transform_edt,gaussian_filter
ap=argparse.ArgumentParser();ap.add_argument('source',type=Path);ap.add_argument('out',type=Path);ap.add_argument('--pins',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
e=json.load(open('reference/palace-ceramic-fascia-v1-evidence.json'));old=json.load(open('reference/palace-brick-v1-pins.json'));d={};N=1024;L=np.array([.2126,.7152,.0722]);lin=lambda x:np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4);srgb=lambda x:np.where(x<=.0031308,12.92*x,1.055*x**(1/2.4)-.055);sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
for k,v in old['source'].items():
 p=a.source/v['file'];assert sha(p)==v['sha256'] and p.stat().st_size==v['bytes'];d[k]=np.asarray(Image.open(p).convert('RGB'))/255.;assert d[k].shape==(N,N,3)
orig=d['color'];face=np.clip((255*(orig[:,:,0]-orig[:,:,1])-10)/24,0,1);face=face*face*(3-2*face);valid=face>.85
# Toroidal nearest-face source fallback only for sample locations in old
# cracked mortar: never copy its dark seams into a new narrow ceramic face.
_,idx=distance_transform_edt(~np.tile(valid,(3,3)),return_indices=True);iy,ix=idx[:,N:2*N,N:2*N]%N;del idx,_
# Use a normalized local face filter at unsupported old mortar rather than
# stretching individual nearest pixels into visible stripes. Strong native
# face samples are preserved; farther unsupported areas use nearest only if
# the periodic source neighborhood contains no supported face.
weight=gaussian_filter(valid.astype(float),sigma=3.0,mode='wrap');faceSrc={}
for k,v in d.items():
 filt=np.stack([gaussian_filter(v[:,:,c]*valid,sigma=3.0,mode='wrap')/np.maximum(weight,1e-8) for c in range(3)],axis=-1)
 recovered=np.where(weight[:,:,None]>.015,filt,v[iy,ix]);faceSrc[k]=np.where(valid[:,:,None],v,recovered)
sourceMed=float(np.median((lin(orig)@L)[valid]));assert sourceMed>0
# Exact source 20 courses and 6 bricks source layout. Find source face centers
# by maximizing chroma-supported coverage in a periodic grid. Each target tile
# samples the corresponding old source brick interior, not synthetic noise.
py=N/20;px=N/6;rowMean=face.mean(axis=1)
def samplemask(y,x):return map_coordinates(face,[np.asarray(y),np.asarray(x)],order=1,mode='grid-wrap')
phases=np.arange(0,py,.5);rowPhase=float(max(phases,key=lambda p:np.mean(map_coordinates(rowMean,[p+py*np.arange(20)],order=1,mode='grid-wrap'))));srcCenters=[];srcCoverage=[]
for j in range(20):
 y0=rowPhase+j*py; y0=float(max(y0+np.arange(-5,5.1,.5),key=lambda p:map_coordinates(rowMean,[[p]],order=1,mode='grid-wrap')[0]));
 # Choose a full supported face-interior window, not a single point
 # (similar isolated face-center maxima can otherwise begin at mortar edges).
 best=None;xs=(px*np.arange(6)[:,None]+np.linspace(-.33,.33,9)[None,:]*px).reshape(-1);ys=np.linspace(-.27,.27,7)*py
 for cy in np.arange(y0-4,y0+4.1,2):
  for off in np.arange(0,px,2):
   xx,yy=np.meshgrid(xs+off,ys+cy);score=float(np.mean(samplemask(yy,xx)))
   if best is None or score>best[0]:best=(score,float(cy),float(off))
 score,y0,offset=best;srcCenters.append((y0,offset));srcCoverage.append(score)
y,x=np.indices((N,N),dtype=float);ym=(y+.5)*1.44/N;xm=(x+.5)*.87/N;j=np.floor(ym/.072).astype(int);ymLocal=(ym-j*.072)/.072-.5;i=np.floor(xm/.145-.5*(j%2)).astype(int);xmLocal=xm/.145-.5*(j%2)-i-.5
X=np.empty_like(x);Y=np.empty_like(y)
for row,(sy,sx) in enumerate(srcCenters):
 q=j==row;X[q]=(sx+(i[q]%6)*px+xmLocal[q]*px*.66)%N;Y[q]=(sy+ymLocal[q]*py*.54)%N
sampled={k:np.stack([map_coordinates(v[:,:,c],[Y,X],order=1,mode='grid-wrap') for c in range(3)],axis=-1) for k,v in faceSrc.items()};oldFaceCoverage=float(np.mean(samplemask(Y,X)>.85));srcL=lin(sampled['color'])@L
# Keep the verified original pale face luminance exactly at median, only
# adjust relative chroma from same-orientation source relationship. Grain
# comes from actual scanned per-brick interior; subdued .60 exponent.
faceRGB=np.array(e['candidateCreamFaceLinearRGB']);grain=np.power(np.maximum(.025,srcL/np.median(srcL)),.60);grain=np.clip(grain,.62,1.50);grain/=np.median(grain);faceCol=faceRGB*grain[:,:,None]
# Nominal authored narrow 5 mm joint from earlier architectural source pitch.
# anti-aliased transition centered at 2.5 mm from each shared edge.
dist=np.minimum((.5-np.abs(xmLocal))*.145,(.5-np.abs(ymLocal))*.072);m=np.clip((dist-(.0025-.00075))/.0015,0,1);m=m*m*(3-2*m)
# Existing mortar palette retained in luminance, slight source-relative
# neutral warm hue. Subtle scanned underlying grain only, no procedural noise.
mortar0=lin(np.array([116.,119.,118.])/255);warm=mortar0*np.array([1.07,1.,.88]);mortar=warm*(mortar0@L)/(warm@L);mgrain=np.clip((srcL/sourceMed)**.18,.88,1.12);mortarCol=mortar*mgrain[:,:,None]
color=np.clip(faceCol*m[:,:,None]+mortarCol*(1-m[:,:,None]),0,1)
# Physical shallow 0.7 mm authored recess with metric derivatives (not
# measured geometry); add only attenuated native face normal slopes.
height=m*.0007;dx=(np.roll(height,-1,axis=1)-np.roll(height,1,axis=1))/(2*.87/N);dy=(np.roll(height,-1,axis=0)-np.roll(height,1,axis=0))/(2*1.44/N)
n=sampled['normal']*2-1;nz=np.maximum(.25,n[:,:,2]);normal=np.stack((-dx+.28*m*n[:,:,0]/nz,dy+.28*m*n[:,:,1]/nz,np.ones_like(dx)),axis=-1);normal/=np.linalg.norm(normal,axis=-1)[...,None]
roughSource=sampled['roughness'][:,:,1];roughFace=np.clip(.78+(roughSource-np.median(roughSource))*.55,.68,.86);roughMort=np.clip(.89+(roughSource-np.median(roughSource))*.25,.85,.94);rough=roughFace*m+roughMort*(1-m)
assets={'color':np.rint(np.clip(srgb(color),0,1)*255).astype('u1'),'normal':np.rint((normal*.5+.5)*255).astype('u1'),'roughness':np.rint(np.repeat(rough[:,:,None],3,axis=2)*255).astype('u1')};files={}
for k,v in assets.items():
 p=a.out/f'pcf1-ceramic-{k}.webp';Image.fromarray(v).save(p,lossless=True,method=6);assert np.array_equal(v,np.array(Image.open(p).convert('RGB')));files[k]={'file':p.name,'bytes':p.stat().st_size,'sha256':sha(p)}
# source-image pixel readouts not used here; report physical map metrics.
Yc=color@L;faceMed=np.median(color[m>.95],axis=0);mortMed=np.median(color[m<.05],axis=0);newNormal=assets['normal']/127.5-1;stats={'nativeSourceFaceCenterCoverageMean':float(np.mean(srcCoverage)),'nativeSourcePreFallbackFaceCoverage':oldFaceCoverage,'sourceCourseCenterPx':[list(map(float,c)) for c in srcCenters],'authoredTileCount':120,'targetPhysicalJointAreaApprox':1-(1-.005/.145)*(1-.005/.072),'effectiveJointFraction':float(np.mean(1-m)),'hardMortarFraction':float(np.mean(m<.05)),'oldHardMortarFraction':old['stats']['mortarPixels']/N**2,'faceMedianLinearRGB':faceMed.tolist(),'faceMedianY':float(faceMed@L),'sourceTargetFaceY':float(faceRGB@L),'mortarMedianLinearRGB':mortMed.tolist(),'mortarMedianY':float(mortMed@L),'mapYQuantiles':np.quantile(Yc,[.1,.5,.9]).tolist(),'faceP10P90Ratio':float(np.quantile(Yc[m>.95],.1)/np.quantile(Yc[m>.95],.9)),'normalFaceXYRMS':np.sqrt(np.mean(newNormal[m>.95,:2]**2,axis=0)).tolist(),'normalUnitLengthMaxError':float(np.max(np.abs(np.linalg.norm(newNormal,axis=-1)-1))),'faceRoughnessMedian':float(np.median(rough[m>.95])),'mortarRoughnessMedian':float(np.median(rough[m<.05]))}
assert abs(stats['effectiveJointFraction']-stats['targetPhysicalJointAreaApprox'])<.003 and .95<=stats['faceMedianY']/stats['sourceTargetFaceY']<=1.05 and stats['oldHardMortarFraction']>stats['hardMortarFraction'] and stats['normalUnitLengthMaxError']<.02 and .65<stats['faceRoughnessMedian']<.85
pins={'schema':1,'source':'Exact existing CC0 source red_brick analog through verified V58 source pins, source-adjusted color/normal/roughness only, no photo pixels.','sourceFiles':old['source'],'width':N,'height':N,'periodM':[.87,1.44],'pitchM':[.145,.072],'jointM':.005,'recessM':.0007,'files':files,'stats':stats};a.pins.write_text(json.dumps(pins,indent=2)+'\n')
oldColor=Path('palace-brick-v1-assets')/'palace-brick-color.webp';w,h=435,720;sheet=Image.new('RGB',(3*w+40,h+50),'#171b20');draw=ImageDraw.Draw(sheet)
for k,(name,im) in enumerate([('Existing V58 derived gray brick',Image.open(oldColor).convert('RGB')),('PCF1 source-relative ceramic',Image.fromarray(assets['color'])),('PCF1 physical shallow-joint normals',Image.fromarray(assets['normal']))]):
 x=10+k*(w+10);draw.text((x,8),name,fill='white');sheet.paste(im.resize((w,h),Image.Resampling.LANCZOS),(x,24))
draw.text((10,h+30),'Native 0.87m × 1.44m module; actual generated atlas, not browser appearance',fill='white');sheet.save(a.out/'pcf1-atlas-proof.jpg',quality=95);print(json.dumps(stats,indent=2))
