"""Actual native triangle subset and decoded original light atlas. Orthographic
CPU raster + texture colors and approximate Lambert/ACES. No WebGL, calibrated
photometry, normal-mapped lighting, scene reflections, or source-photo pixels."""
import numpy as np,json
from PIL import Image,ImageDraw
from pathlib import Path
src=json.load(open('native-proof-geometry.json'));bs=src['bounds'];xmin,xmax,ymin,ymax=bs['xmin'],bs['xmax'],bs['ymin'],bs['ymax'];scale=47;W=round((xmax-xmin)*scale);H=round((ymax-ymin)*scale)
depth=np.full((H,W),-np.inf,dtype=np.float32);maskid=np.full((H,W),-1,dtype=np.int16);pos=np.zeros((H,W,3),np.float32);nor=np.zeros((H,W,3),np.float32);uv=np.zeros((H,W,2),np.float32);luv=np.zeros((H,W,2),np.float32);glass=np.full((H,W),-np.inf,dtype=np.float32)
for mid,m in enumerate(src['meshes']):
 P=np.array(m['positions']).reshape(-1,3,3);N=np.array(m['normals']).reshape(-1,3,3);U=np.array(m['albedoUV']).reshape(-1,3,2);Q=np.array(m['lightUV']).reshape(-1,3,2)
 keep=(N.mean(axis=1)[:,2]>-.001)|(m['side']==2);P,N,U,Q=P[keep],N[keep],U[keep],Q[keep]
 for p,n,a,b in zip(P,N,U,Q):
  xx=(p[:,0]-xmin)*scale; yy=(ymax-p[:,1])*scale;zz=p[:,2]
  xa=max(0,int(np.floor(xx.min())));xb=min(W-1,int(np.ceil(xx.max())));ya=max(0,int(np.floor(yy.min())));yb=min(H-1,int(np.ceil(yy.max())))
  if xa>xb or ya>yb:continue
  den=(yy[1]-yy[2])*(xx[0]-xx[2])+(xx[2]-xx[1])*(yy[0]-yy[2]);
  if abs(den)<1e-8:continue
  X,Y=np.meshgrid(np.arange(xa,xb+1)+.5,np.arange(ya,yb+1)+.5)
  a0=((yy[1]-yy[2])*(X-xx[2])+(xx[2]-xx[1])*(Y-yy[2]))/den
  a1=((yy[2]-yy[0])*(X-xx[2])+(xx[0]-xx[2])*(Y-yy[2]))/den;a2=1-a0-a1
  bary=np.stack([a0,a1,a2],-1);z=bary@zz;valid=(a0>=-1e-6)&(a1>=-1e-6)&(a2>=-1e-6)
  sl=np.s_[ya:yb+1,xa:xb+1]
  if m['transparent']:
   if m['isGlass']:q=glass[sl];valid &= z>q;q[valid]=z[valid]
   continue
  q=depth[sl];valid &= z>q
  if not valid.any():continue
  q[valid]=z[valid];maskid[sl][valid]=mid;pos[sl][valid]=(bary@p)[valid];nor[sl][valid]=(bary@n)[valid];uv[sl][valid]=(bary@a)[valid];luv[sl][valid]=(bary@b)[valid]
print('pixels',np.sum(maskid>=0),'opaque',W,H)
texfiles=['palace-brick-v1-assets/palace-brick-color.webp','private-assets/heritage-v7/texture/red_brick_color.webp','palace-v37-assets/clay.webp']
textures=[np.array(Image.open(f).convert('RGB'))/255 for f in texfiles];light=np.array(Image.open('palace-light-v2-assets/palace-upper-irradiance.webp').convert('RGBA'))/255
def linear(x):return np.where(x<=.04045,x/12.92,((x+.055)/1.055)**2.4)
def sample(img,p,wrap=True):
 h,w=img.shape[:2];u=p[:,0]%1 if wrap else np.clip(p[:,0],0,1);v=p[:,1]%1 if wrap else np.clip(p[:,1],0,1);return img[np.clip(((1-v)*h).astype(int),0,h-1),np.clip((u*w).astype(int),0,w-1)]
luma=np.array([.2126,.7152,.0722]);warm=np.array([1,.70,.47]);warm/=warm@luma
evidence=json.load(open('reference/palace-grazing-v1.json'));L=evidence['currentFaceLengthM'];source=json.load(open('reference/nanjing-hotel-approach-hn1.json'));centers=np.clip(np.array(source['palace']['approxBayCentersPx'])*L/1500,1.7,L-1.6);widths=np.array([1.64 if i in [6,7] else 1.75 for i in range(len(centers))]);axes=np.r_[0,(centers[:-1]+centers[1:])/2,L,np.array([centers[i]+k*(widths[i]*.5+.27) for i in range(len(centers)) if i not in [6,7,10,11] for k in [-1,1]])];bands=evidence['bandsM']
def smooth(a,b,x):q=np.clip((x-a)/(b-a),0,1);return q*q*(3-2*q)
def lamp(d,aim,n):
 r=np.linalg.norm(d,axis=1);dn=d/np.maximum(r,1e-5)[:,None];return r,smooth(.42,.93,dn@np.array(aim)),np.maximum(0,-(dn*n).sum(axis=1))
def model(role,P,N,T):
 x,y,z=P.T;dx=x-axes[np.argmin(abs(x[:,None]-axes[None,:]),axis=1)];raw=T[:,:3]**2;rawY=raw@luma;valid=smooth(.2,.8,T[:,3]);old=raw*12*.5*np.pi*valid[:,None]*.74*smooth(5.10,5.40,y)[:,None];Y=old@luma
 front=np.maximum(0,N[:,2]);side=np.abs(N[:,0]);bounce=np.maximum(0,.84*front+.38*side);line=np.zeros(len(x));point=line.copy();rise=line.copy();base=line.copy();strip=line.copy();srise=line.copy();wallrise=line.copy()
 for h in bands:
  dy=y-h;gate=smooth(-.14,.10,dy)*(1-smooth(4.05,4.55,dy))
  r,beam,inc=lamp(np.c_[np.zeros(len(x)),dy+.10,z-.68],[0,.82,-.572],N);line+=gate*np.minimum(1.6,beam*inc/np.sqrt(r*r+.16))
  r,beam,inc=lamp(np.c_[dx,dy+.09,z-.70],[0,.964,-.266],N);point+=gate*np.minimum(1.2,beam*inc/(r*r+.25))
  rise+=gate*np.exp(-np.maximum(0,dy)/3.2)*np.exp(-(dx/.48)**2);base+=gate*np.exp(-np.maximum(0,dy)/2.)
  strip=np.maximum(strip,np.exp(-np.abs(y-h+.035)/.36));srise=np.maximum(srise,np.exp(-np.abs(y-h-.35)/.92));wallrise=np.maximum(wallrise,(y>=h-.12)*np.exp(-np.maximum(0,y-h)/.98))
 direct=[.50,.22,.07][role]*front*(.60+.40*np.minimum(1,base))+[.78,.65,.38][role]*line+[1.05,3.8,.60][role]*point+[.17,1.55,.28][role]*rise*bounce
 scale=[.95,.92,.72][role]+[1.5,4.2,.60][role]/(1+Y/.50);vis=(.26+.74*smooth(0,.018,rawY))*valid;mask=smooth(0,.12,x)*(1-smooth(L-.12,L,x))*smooth(5.25,5.50,y)*(1-smooth(28.55,28.80,y))*(1-smooth(.70,1.10,np.abs(z)))
 candidate=old*(1+mask[:,None]*(scale[:,None]-1))+warm[None,:]*(.74*vis*direct*mask)[:,None]
 shaft=np.exp(-(dx/.38)**2)*wallrise;under=np.maximum(0,-N[:,1]);legacy=(.42*front+5.5*strip*(.78*front+.45*under+.20*side)+1.65*srise*(.39*front+.58*side)+3*shaft*(.53*front+.65*side))*(1-.12*np.abs(np.cos(x*1.13)))*[.66,.95,1.10][role]*.74*.1
 # approximate existing source V39 legacy mix and fixed cool ambient incident light.
 add=np.array([1,.64,.255])*legacy[:,None];return old+add,candidate+add
img0=np.full((H,W,3),[.055,.046,.039],np.float64);img1=img0.copy();roleMap=np.full((H,W),-1,dtype=np.int8)
for mid,m in enumerate(src['meshes']):
 M=maskid==mid;ifalse=M.sum()
 if not ifalse:continue
 P=pos[M];N=nor[M];N=N/np.maximum(np.linalg.norm(N,axis=1),1e-5)[:,None];role=m['role'];albedo=np.tile(np.array(m['color'],dtype=float),(ifalse,1));ambient=np.array([.12,.14,.17])*(.65+.35*np.maximum(0,N[:,2]))[:,None];emissive=np.array(m['emissive'])*m['emissiveIntensity']
 if role>=0:
  roleMap[M]=role;albedo*=linear(sample(textures[role],uv[M]));A,B=model(role,P,N,sample(light,luv[M],False));img0[M]=albedo*(ambient+A/np.pi)+emissive;
  candidateAlbedo=albedo.copy()
  if role==0:
   x,y,z=P.T;w=.85*smooth(0,.12,x)*(1-smooth(L-.12,L,x))*smooth(5.25,5.50,y)*(1-smooth(28.55,28.80,y))*(1-smooth(.70,1.10,np.abs(z)));Y=albedo@luma;target=.34338046*np.maximum(.02,Y/.34338046)**.62;candidateAlbedo*= (1+w*(np.clip(target/np.maximum(Y,1e-8),.68,1.85)-1))[:,None]
  img1[M]=candidateAlbedo*(ambient+B/np.pi)+emissive
 else:
  c=albedo*ambient+emissive;img0[M]=c;img1[M]=c
for V in [img0,img1]:
 g=glass>depth+1e-5;V[g]=V[g]*.82+np.array([.09,.12,.15])*.18
def display(a):
 a=a*1.08;a=np.clip(a*(2.51*a+.03)/(a*(2.43*a+.59)+.14),0,1);return np.round(np.where(a<=.0031308,12.92*a,1.055*np.maximum(a,0)**(1/2.4)-.055)*255).astype(np.uint8)
im0,im1=map(display,[img0,img1]);out=Image.new('RGB',(2*W+28,H+62),(232,233,231));d=ImageDraw.Draw(out);d.text((8,8),'Baseline: native authored V2 bake, gain 12',fill=(30,35,38));d.text((W+18,8),'PGL1: broader source-conditioned grazing light',fill=(30,35,38));out.paste(Image.fromarray(im0),(8,25));out.paste(Image.fromarray(im1),(W+18,25));d.text((8,H+33),'CPU exact native geometry + decoded light atlas / approximate diffuse & material color. Not WebGL, real PBR, photometry, or matched photograph.',fill=(30,35,38));out.save('palace-grazing-native-cpu-proof.png')
