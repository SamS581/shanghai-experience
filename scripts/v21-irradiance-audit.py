from pathlib import Path
import numpy as np,json,hashlib,sys
def decode(path):
 with path.open('rb') as f:
  while f.readline()!=b'\n':pass
  dim=f.readline().split();assert dim[0]==b'-Y' and dim[2]==b'+X';h,w=int(dim[1]),int(dim[3]);px=np.empty((h,w,4),dtype=np.uint8)
  for y in range(h):
   head=f.read(4);assert head[:2]==b'\x02\x02' and (head[2]<<8|head[3])==w
   for c in range(4):
    x=0
    while x<w:
     n=f.read(1)[0]
     if n>128:n-=128;px[y,x:x+n,c]=f.read(1)[0]
     else:assert n>0;px[y,x:x+n,c]=np.frombuffer(f.read(n),np.uint8)
     x+=n
  rgb=np.ldexp(px[:,:,:3].astype(np.float32),px[:,:,3:4].astype(np.int32)-136);rgb[px[:,:,3]==0]=0;return rgb

lumWeight=np.array([.2126,.7152,.0722])
def srgb_to_linear(h):
 q=np.array([int(h[k:k+2],16)/255 for k in (0,2,4)]);return np.where(q<=.04045,q/12.92,((q+.055)/1.055)**2.4)
def dirs(h,w):
 u=(np.arange(w)+.5)/w; lat=np.pi*(.5-(np.arange(h)+.5)/h)
 # Three equirect u = (bearing/360+0.75)%1. Root north=+Z,east=-X.
 az=(u-.75)*2*np.pi; y=np.sin(lat)[:,None]+np.zeros((h,w))
 x=-np.cos(lat)[:,None]*np.sin(az)[None,:];z=np.cos(lat)[:,None]*np.cos(az)[None,:]
 return np.stack([x,y,z],axis=-1),np.cos(lat)[:,None]*(2*np.pi/w)*(np.pi/h)
def irradiance(rgb):
 h,w,_=rgb.shape;d,dw=dirs(h,w);normals=np.array([[0,1,0],[1,0,0],[-1,0,0],[0,0,1],[0,0,-1]])
 E=np.stack([np.sum(rgb*np.maximum(0,d@n)[:,:,None]*dw[:,:,None],axis=(0,1)) for n in normals])
 return E

root=Path(sys.argv[1]);out=Path(sys.argv[2]);meta=json.loads((root/'reference/lighting-v30-manifest.json').read_text())['modes'];results={}
for mood in ['day','dusk','night']:
 m=meta[mood];f=root/'private-assets/lighting-v30/derived'/m['file'];assert hashlib.sha256(f.read_bytes()).hexdigest()==m['sha256']
 rgb=decode(f);h,w,_=rgb.shape;d,dw=dirs(h,w)
 # Exhaustive rings of normals, not just 5 normalization anchors.
 normals=[];labels=[]
 for y in [-1,-.8,-.4,0,.4,.8,1]:
  for a in range(0,(360 if abs(y)<1 else 1),15):
   az=np.deg2rad(a);r=np.sqrt(1-y*y);normals.append([-np.sin(az)*r,y,np.cos(az)*r]);labels.append([a,y])
 n=np.array(normals);E=np.stack([np.sum(rgb*np.maximum(0,d@q)[:,:,None]*dw[:,:,None],axis=(0,1)) for q in n]);sky=srgb_to_linear(m['skyHexBaseline']);ground=srgb_to_linear('64605a')
 H=m['originalHemiIntensity']*(ground[None,:]+.5*(n[:,1:2]+1)*(sky-ground)[None,:]);fraction=m['replacedFraction'];new=(1-fraction)*H+E
 prior=.72*H+.72*E
 l=H@lumWeight;nl=new@lumWeight;pl=prior@lumWeight
 anchors=np.array([i for i,(a,y) in enumerate(labels) if (y==1 or (y==0 and a in [0,90,180,270]))]);err=float(np.mean(nl[anchors])/np.mean(l[anchors])-1)
 assert abs(err)<.003,'Root normalized source field is not energy-compatible'
 v=[i for i,(_,y) in enumerate(labels) if y==0];vertical={'baselineLuma':l[v].round(6).tolist(),'correctedLuma':nl[v].round(6).tolist(),'priorOptionalLuma':pl[v].round(6).tolist()}
 rec={'sourceSHA256':m['sha256'],'source':m['source'],'fraction':fraction,'environmentIntensity':1,'hemiRetain':1-fraction,'anchorMeanNativeHemiLuma':float(np.mean(l[anchors])),'anchorMeanCorrectedLuma':float(np.mean(nl[anchors])),'anchorRelativeLumaDelta':err,'oldUncalibratedCrowdOptionalRelativeAnchorDelta':float(np.mean(pl[anchors])/np.mean(l[anchors])-1),'verticalNormalRatioRange':[(nl[v]/l[v]).min().item(),(nl[v]/l[v]).max().item()],'allNormalRatioRange':[(nl/l).min().item(),(nl/l).max().item()],'directionalSamples':len(n),'vertical':vertical,'anchorMeanRGBNativeHemi':H[anchors].mean(axis=0).tolist(),'anchorMeanRGBCorrected':new[anchors].mean(axis=0).tolist()}
 results[mood]=rec
 print(mood,rec['anchorRelativeLumaDelta'],rec['oldUncalibratedCrowdOptionalRelativeAnchorDelta'],rec['verticalNormalRatioRange'])
out.write_text(json.dumps({'modes':results,'limits':'Exact source RGBE decoded, oriented Three equirect and cosine quadrature; same up+4 vertical mean luma normalization as source V30. Only relative irradiance, not radiometric on-location calibration, PMREM browser render, specular rough BRDF or new source photos. Shape of local occluding street walls not in shared HDR.'},indent=2))
