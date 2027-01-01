import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import uniform_filter,gaussian_filter,binary_fill_holes,binary_dilation
from scipy.spatial import cKDTree
p=Path('.');src=p/'source';rect=p/'rectified';hull=json.load(open(src/'hero-hull-runtime.json'));rows=json.load(open(src/'pose-split.json'))['views'];by={r['id']:r for r in rows};ever=json.load(open(src/'fit-polygons.json'));W,H,f=1000,600,750.
# T6 smaller rust/bronze deciduous canopy visible to left of evergreen union, approx outer envelope. Distinct from adjacent unqualified individuals.
T6={
'1148021491293071':[(0,260),(18,244),(42,246),(63,257),(85,248),(105,267),(135,273),(159,297),(155,325),(142,349),(133,374),(111,390),(80,408),(51,392),(25,378),(0,371)],
'1656266088674759':[(54,274),(74,261),(103,252),(127,260),(142,249),(162,262),(184,271),(203,265),(223,286),(231,310),(225,340),(207,374),(185,390),(158,408),(123,398),(94,378),(69,357),(55,327)],
'1923943142310508':[(211,279),(228,267),(250,257),(272,264),(289,257),(307,272),(325,266),(342,281),(368,277),(389,295),(398,316),(382,337),(372,360),(352,380),(327,397),(300,402),(272,390),(245,375),(226,359),(210,337)],
'1711232787134265':[(382,292),(399,277),(419,277),(437,266),(455,278),(479,270),(497,282),(518,281),(542,297),(554,319),(548,349),(529,367),(510,387),(486,397),(462,407),(438,395),(419,377),(395,357),(379,332)],
'1813114223314332':[(600,281),(622,267),(647,263),(665,275),(691,271),(711,260),(729,278),(751,285),(770,306),(773,328),(756,352),(739,373),(710,397),(682,410),(658,395),(630,381),(608,359),(591,332)],
'1665430238660150':[(720,290),(740,275),(764,266),(786,277),(807,266),(828,278),(846,269),(864,282),(882,299),(890,323),(880,344),(858,367),(835,388),(811,402),(785,396),(759,379),(737,356),(716,330)]}
def mask(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
# T6 old root position preserved. Fixed horizontal depth prior 3.5m; fit support at least four of six. No reserved pixels.
root=np.array([-16.75477294845441,-3.456357666625274,5.349999999999589]);step=.24
X,Y,Z=np.meshgrid(np.arange(root[0]-3.50,root[0]+3.51,step),np.arange(-.5,6.51,step),np.arange(root[2]-3.50,root[2]+3.51,step),indexing='ij');P=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);yes=np.zeros(len(P),int);obs=yes.copy()
for id,poly in T6.items():
 q=project(P,np.array(by[id]['pose']['cameraLocalM'])).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);obs+=valid;m=mask(poly);yes[valid]+=m[q[valid,1],q[valid,0]]
keep=(yes>=4)&(yes>=np.ceil(obs*.83))&(np.linalg.norm(P[:,[0,2]]-root[None,[0,2]],axis=1)<=3.5);P=P[keep];print('T6 coarse hull',len(P),P.min(0),P.max(0));np.save('T6-fit-voxels.npy',P)
B=np.round(P/.54).astype(int);keys,inv=np.unique(B,axis=0,return_inverse=True);counts=np.bincount(inv);sums=np.zeros((len(keys),3));np.add.at(sums,inv,P);centers=sums/counts[:,None];cells=[[2,*np.round(q,3),int(n)] for q,n in zip(centers,counts)];allcells=np.array(hull['cells']+cells,float)
# Optical density proxy: for each fit view, use local 19x19 dark foliage fraction inside annotated union, robust median over contributing image pixels.
# Source exposure normalization per view; broad morphology not radiance tomography. Strong lights/bright architecture omitted from color statistics.
pts=allcells[:,1:4];dens=np.full((len(pts),6),np.nan);vL=dens.copy();vRG=dens.copy();vBR=dens.copy();fitIds=list(ever)
for i,id in enumerate(fitIds):
 im=np.asarray(Image.open(rect/(id+'.png')).convert('RGB')).astype(float);Y=im@np.array([.2126,.7152,.0722]);q=project(pts,np.array(by[id]['pose']['cameraLocalM'])).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H)
 for j,pol in enumerate([ever[id],T6[id]]):
  m=mask(pol);qual=m&(Y>=7)&(Y<110);dark=m&(Y<80);mask2=uniform_filter(m.astype(float),size=19);d=uniform_filter(dark.astype(float),size=19)/np.maximum(mask2,.04);w=uniform_filter(qual.astype(float),size=19);
  L=uniform_filter(Y*qual,size=19)/np.maximum(w,.03);RG=uniform_filter((im[:,:,0]/np.maximum(im[:,:,1],5))*qual,size=19)/np.maximum(w,.03);BR=uniform_filter((im[:,:,2]/np.maximum(im[:,:,0],5))*qual,size=19)/np.maximum(w,.03);
  ind=np.where(valid&((allcells[:,0]<2) if j==0 else (allcells[:,0]==2)))[0];ind=ind[m[q[ind,1],q[ind,0]]];y,x=q[ind,1],q[ind,0];dens[ind,i]=d[y,x];vL[ind,i]=L[y,x];vRG[ind,i]=RG[y,x];vBR[ind,i]=BR[y,x]
# Shape variation from source-conditioned local proxy, smoothed in actual world metric to avoid isolated source pixels. All averages are aggregate descriptor, not photo UV.
D=np.nanmedian(dens,axis=1);L=np.nanmedian(vL,axis=1);rg=np.nanmedian(vRG,axis=1);br=np.nanmedian(vBR,axis=1);obs=np.sum(np.isfinite(dens),axis=1);D=np.nan_to_num(D,nan=.60);L=np.nan_to_num(L,nan=28);rg=np.nan_to_num(rg,nan=1.35);br=np.nan_to_num(br,nan=.38)
out=[];reports=[]
for j in range(3):
 take=np.where(allcells[:,0]==j)[0];coords=pts[take];tree=cKDTree(coords);N=tree.query_ball_point(coords,1.25 if j<2 else .90);sm=[]
 for k,near in enumerate(N):
  ix=take[np.array(near)];w=np.exp(-np.linalg.norm(pts[ix]-coords[k],axis=1)**2/(.9 if j<2 else .50));sm.append(np.array([np.average(a[ix],weights=w) for a in [D,L,rg,br]]))
 sm=np.asarray(sm);report={'tree':j+4,'count':int(len(take)),'support':np.percentile(obs[take],[0,25,50,100]).tolist(),'densityQuantiles':np.percentile(sm[:,0],[5,25,50,75,95]).tolist(),'lumaQuantiles':np.percentile(sm[:,1],[5,25,50,75,95]).tolist(),'redGreen':np.percentile(sm[:,2],[5,50,95]).tolist(),'blueRed':np.percentile(sm[:,3],[5,50,95]).tolist()};reports.append(report)
 for i,k in enumerate(take):
  out.append([int(allcells[k,0]),*np.round(allcells[k,1:4],3),int(allcells[k,4]),*np.round(sm[i],3),int(obs[k])])
result={'method':'V14 evergreen geometry preserved and fit-only 19px dark foliage occupancy and luminance/color ratio descriptor, metric smoothed. Separate T6 rough fit of smaller sparse deciduous envelope, fixed 3.5m root depth prior. Independent reserved source analysis after freeze.','fitSourceIds':fitIds,'sourceV14Runtime':'2b9bf5853293da33afc1602408f0a342402e3f48e7ec074269cfb0f9b9962f29','T6Root':root.tolist(),'T6Bounds':P.min(0).tolist()+P.max(0).tolist(),'T6Voxels':len(P),'cells':out,'reports':reports};Path('hero-canopy-v15.json').write_text(json.dumps(result,separators=(',',':')));Path('T6-fit-polygons.json').write_text(json.dumps(T6));print(json.dumps(reports,indent=2))
