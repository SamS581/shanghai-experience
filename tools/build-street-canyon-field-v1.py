"""Generate mapped low-frequency urban sky/wall/ground view-factor field.
No photographic pixels or claimed surveyed geometry. Use exact source
footprint rings/nominal heights and original route rows. Requires numpy.
Run from project checkout; output is small reproducible numeric data."""
import json,hashlib,base64,math,sys
from pathlib import Path
import numpy as np
root=Path(sys.argv[1] if len(sys.argv)>1 else '.')
files=['reference/bund-frame.json','.slice-hn1/reference/bund-heritage-source.json','reference/nanjing-east-approach-v1.json','reference/nanjing-inland-context-v1.json','reference/nanjing-west-facades-v1.json','reference/nanjing-south-facades-v1.json','reference/west-terminus-v1-map.json']
data=[json.loads((root/f).read_text()) for f in files]
frame,heritage,native,inland,north,south,terminus=data
rows=native['rows']+[r for r in inland['rows'] if r['arc']>native['selectedArcM']]
rows=sorted(rows,key=lambda r:r['center'][0])
es=np.array([r['center'][0]for r in rows]);s0=np.array([r['center'][1]for r in rows]);nS=np.array([abs(r['normal'][1])for r in rows]);lim=np.array([r['limits']for r in rows])
eMin=math.ceil(es[0]);eMax=math.floor(es[-1]);N=int(math.ceil((eMax-eMin)/6))+1;esGrid=np.linspace(eMin,eMax,N)
# Query at fixed eastings (source curved centerline interpolated in EN).
centers=np.interp(esGrid,es,s0)
limN=np.clip(np.interp(esGrid,es,lim[:,1])*np.interp(esGrid,es,nS)-.65,2.4,14.)
limS=np.clip(-np.interp(esGrid,es,lim[:,0])*np.interp(esGrid,es,nS)-.65,2.4,14.)
# Source map union and explicit current model nominal heights. Heritage roof
# crowns and rear setback volumes are conservative envelope approximations.
by={}
for b in frame['context']:
 if b['bank']=='west':by[str(b['id'])]=dict(b,category='neutral')
heroH={'177995050':49.,'177998982':31.31,'177998986':41.2,'178405872':22.,'178405874':23.4,'178405875':17.8,'178407318':44.3,'178407325':36.,'1196704496':22.2,'1196704497':28.7,'1196704498':22.45}
for b in heritage['buildings']:by[str(b['id'])]=dict(b,height=heroH.get(str(b['id']),b['height']),category='warm')
for b in inland['buildings']:by[str(b['id'])]=dict(b,category='warm' if b.get('kind') in ['central','meilun','cian','cichang'] else 'neutral')
for b in north['buildings']:by[str(b['id'])]=dict(b,height=b['interpretedHeight'],category='warm')
for b in south['buildings']:by[str(b['id'])]=dict(b,height=45 if str(b['id'])=='1196704492' else b['nativeHeight'],category='warm')
# Terminus source map shape may contain exact ring/height or derive from root
# source context; only recognized numeric ring+height entries included.
for b in terminus.get('buildings',[]):
 if isinstance(b,dict) and b.get('ring') and isinstance(b.get('height'),(float,int)):by[str(b['id'])]=dict(b,category='neutral')
edges=[];rings=[];buildings=[]
for id,b in by.items():
 ring=np.array(b['ring'],float)
 if ring[:,0].max()<eMin-180 or ring[:,0].min()>eMax+100 or ring[:,1].max()<min(centers)-180 or ring[:,1].min()>max(centers)+180:continue
 H=float(b.get('height',15));cat=1 if b['category']=='warm' else 2
 buildings.append({'id':id,'heightM':H,'category':b['category']});rings.append(ring)
 for a,v in zip(ring,np.roll(ring,-1,axis=0)):edges.append([*a,*(v-a),H,cat])
A=np.array(edges);p0=A[:,:2];seg=A[:,2:4];height=A[:,4];category=A[:,5].astype(int)
def inside(p,r):
 x,y=p;u=r[:,0];v=r[:,1];j=np.roll(np.arange(len(r)),1);return bool(np.sum(((v>y)!=(v[j]>y))&(x<(u[j]-u)*(y-v)/(v[j]-v+1e-12)+u))%2)
# 32 azimuths x 12 equal-solid-angle elevation samples, both hemispheres.
az=np.arange(32)*2*np.pi/32;D=np.stack([np.cos(az),np.sin(az)],1)
ys=(np.arange(12)+.5)*2/12-1;cs=np.sqrt(1-ys**2);slopes=ys/cs
directions=np.array([[a[0]*c,y,a[1]*c]for a in D for y,c in zip(ys,cs)])
normals=np.array([[1,0,0],[-1,0,0],[0,0,1],[0,0,-1],[0,1,0],[0,-1,0]])
weights=np.maximum(normals@directions.T,0);weights/=weights.sum(axis=1,keepdims=True)
heights=[.35,5.,10.,17.,27.,42.]
probes=np.zeros((N,3,len(heights),6,4),float);moved=0;bad=0;points=[]
for k,e in enumerate(esGrid):
 for j,off in enumerate([-limN[k],0,limS[k]]):
  q=np.array([e,centers[k]+off]);start=q.copy()
  for z in range(25):
   if not any(inside(q,r) for r in rings):break
   q[1]+=(centers[k]-q[1])*.15
  else:bad+=1
  if np.linalg.norm(q-start)>.1:moved+=1
  rel=p0-q
  den=D[:,0,None]*seg[None,:,1]-D[:,1,None]*seg[None,:,0]
  with np.errstate(divide='ignore',invalid='ignore'):
   t=(rel[:,0]*seg[:,1]-rel[:,1]*seg[:,0])[None,:]/den
   u=(rel[None,:,0]*D[:,None,1]-rel[None,:,1]*D[:,None,0])/den
  t=np.where((t>.05)&(u>=0)&(u<=1)&np.isfinite(t),t,np.inf)
  for h,y in enumerate(heights):
   hitY=y+t[:,None,:]*slopes[None,:,None]
   valid=(hitY>=0)&(hitY<=height[None,None,:])
   td=np.where(valid,t[:,None,:],np.inf)
   nearest=np.argmin(td,axis=2);nearD=np.min(td,axis=2)
   hit=np.isfinite(nearD)
   C=np.where(hit,category[nearest],np.where(ys[None,:]>0,0,3)).reshape(-1)
   f=weights@np.eye(4)[C];probes[k,j,h]=f
   points.append([float(q[0]),float(q[1]),y,j,k])
# Texture X easting, Y axis-height-lateral. RGBA sky/warm/neutral/ground.
packed=np.transpose(probes,(3,2,1,0,4)).reshape(6*len(heights)*3,N,4)
packed=np.clip(np.rint(packed*255),0,255).astype(np.uint8)
meta=np.zeros((N,4),np.uint8);v=np.rint((centers+160)/200*65535).astype(int);meta[:,0]=v//256;meta[:,1]=v%256;meta[:,2]=np.rint(limN/16*255);meta[:,3]=np.rint(limS/16*255)
sha=lambda p:hashlib.sha256((root/p).read_bytes()).hexdigest()
out={'schema':1,'version':'UCF1-field','sourceFiles':{f:sha(f)for f in files},'width':N,'height':int(packed.shape[0]),'eMin':eMin,'eMax':eMax,'heights':heights,'lateralCount':3,'axes':['+east','-east','+south','-south','+up','-up'],'category':['sky','warm wall','neutral wall','ground'],'viewFactorsBase64':base64.b64encode(packed.tobytes()).decode(),'pathMetadataBase64':base64.b64encode(meta.tobytes()).decode(),'metadataDecode':{'centerSRange':[-160,40],'limitMax':16},'buildingEnvelopeCount':len(buildings),'edgeCount':len(edges),'buildings':buildings,'sampleDirections':len(directions),'probeCount':len(points),'probesMovedInward':moved,'probeFallbackCount':bad,'sourceLimits':'Exact mapped footprints and current model nominal heights / conservative rear-roof bounds, not surveyed façade visibility or measured radiance. Equal-solid-angle sphere sampled 384 directions and cosine-normalized axis weights. Sky versus first wall/ground hit. Quantized 8-bit view factors.'}
Path('street-canyon-field-v1.json').write_text(json.dumps(out,separators=(',',':'))+'\n')
audit={'probeCount':len(points),'buildingEnvelopeCount':len(buildings),'edgeCount':len(edges),'moved':moved,'bad':bad,'sampleDirections':len(directions),'textureBytes':int(packed.nbytes+meta.nbytes),'maxCategoryPartitionError':float(np.max(abs(probes.sum(axis=-1)-1))),'quantizedMaxPartitionError':float(np.max(abs(packed.astype(float).sum(axis=-1)/255-1))),'axisMedian':np.median(probes,axis=(0,1,2)).round(4).tolist(),'upGroundCenterSky':probes[:,1,0,4,0].round(4).tolist(),'upRoofCenterSky':probes[:,1,-1,4,0].round(4).tolist()}
Path('street-canyon-field-v1-audit.json').write_text(json.dumps(audit,indent=2)+'\n');print(json.dumps(audit,indent=2))
