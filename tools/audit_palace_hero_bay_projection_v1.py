"""Actual native first-hit depth/normal/material-role diagram.
Not photometric, not a WebGL/Cycles image. Exact V89 Mid195 pose and
translated native path75 floor-supported eye probe; source geometry SHA.
"""
import argparse,json,hashlib,math
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw,ImageFont
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--hero',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--mid-only',action='store_true');ap.add_argument('--distinct-new-clay',action='store_true');args=ap.parse_args();d=args.source;h=args.hero;o=args.out;o.mkdir(parents=True,exist_ok=True)
s=json.loads((d/'scene.json').read_text());q=json.loads((h/'audit.json').read_text());assert s['camera']['eyeHeight']==1.65 and s['camera']['bearing']==195
design=q['audit']['source'];X0,X1=design['bounds'];A,U,N,origin=[np.array(s['frame'][k]) for k in ['A','U','N','origin']];grade=s['frame']['grade']
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
def load(base,p):f=base/p['file'];assert sha(f)==p['sha256'];return np.fromfile(f,'<f4').reshape(-1,3,3).astype(np.float64)
def toworld(p):return np.stack([p[:,:,0]+origin[0],p[:,:,2],-p[:,:,1]+origin[2]],axis=-1)
def normalworld(p):return np.stack([p[:,:,0],p[:,:,2],-p[:,:,1]],axis=-1)
def local(p):z=p-A;return np.stack([z@U,z[:,:,1]-grade,z@N],axis=-1)
def subset(p,n,role):
 l=local(p);lo=l.min(axis=1);hi=l.max(axis=1);sel=(hi[:,0]>=X0-3)&(lo[:,0]<=X1+3)&(hi[:,1]>=5.4)&(lo[:,1]<=19.0)&(hi[:,2]>=-1.6)&(lo[:,2]<=1.2)
 return p[sel],n[sel],np.full(sel.sum(),role,dtype=np.int16)
# 0 stable cream, 1 old/new red, 2 trim, 3 other dark frame, 4 new cream,
# 5 new brown frame; categorical roles for native visibility only.
old=[];new=[];floor=[]
for m in s['meshes']:
 if m['tag'] in ['street','nanjingFloor']:
  p=toworld(load(d,m['positions']));floor.append(p)
 if m['tag']!='heritage':continue
 p=toworld(load(d,m['positions']));n=normalworld(load(d,m['normals']))
 role={'cream':0,'red':1,'trim':2}.get(m['role'],3);part=subset(p,n,role);old.append(part)
 if m['role'] not in ['red','trim']:new.append(part)
for m in q['geometry']:
 role={'red-retained':1,'trim-retained':2,'clay-new':6 if args.distinct_new_clay else 1,'ceramic-new':4,'frame-new':5}[m['role']];new.append(subset(load(h,m['position']),load(h,m['normal']),role))
def combine(a):return tuple(np.concatenate([x[i] for x in a]) for i in range(3))
old=combine(old);new=combine(new);floor=np.concatenate(floor)
# Exact native source projection of retained support (actual path index75
# generated from source V40 path). Probes only, not a new navigation claim.
def floor_at(x,z):
 v=floor[:,:, [0,2]];p=np.array([x,z]);lo=v.min(1);hi=v.max(1);sel=np.where(np.all(lo<=p+1e-8,axis=1)&np.all(hi>=p-1e-8,axis=1))[0];g=floor[sel];a=v[sel,1]-v[sel,0];b=v[sel,2]-v[sel,0];q=p-v[sel,0];det=a[:,0]*b[:,1]-a[:,1]*b[:,0];ok=np.abs(det)>1e-10;a,b,q,g,det=a[ok],b[ok],q[ok],g[ok],det[ok];u=(q[:,0]*b[:,1]-q[:,1]*b[:,0])/det;v=(a[:,0]*q[:,1]-a[:,1]*q[:,0])/det;good=(u>=-1e-7)&(v>=-1e-7)&(u+v<=1+1e-7);assert good.any();return float(np.max(g[good,0,1]+u[good]*(g[good,1,1]-g[good,0,1])+v[good]*(g[good,2,1]-g[good,0,1])))
p80=np.array(s['camera']['sourceCamera']);p75=np.array([133.0560863548451,0.,-325.081169674852]);p75[1]=floor_at(p75[0],p75[2])+1.65
assert abs(floor_at(p80[0],p80[2])+1.65-p80[1])<.003
W,H=s['camera']['size'];az,el=np.deg2rad([195,4]);fwd=np.array([-np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]);right=np.cross(fwd,[0,1,0]);right/=np.linalg.norm(right);up=np.cross(right,fwd);scale=np.tan(np.deg2rad(51/2))
def world(x,y,z):return A+x*U+z*N+np.array([0,y+grade,0])
def project(p,cam):
 delta=p-cam;z=delta@fwd;x=(delta@right)/np.maximum(z,1e-8)/scale/(W/H);y=(delta@up)/np.maximum(z,1e-8)/scale;return np.stack(((x+1)*W/2,(1-y)*H/2),axis=-1),z
def perspective_crop(cam):
 p=np.array([world(x,y,z) for x in [X0-.2,X1+.2] for y in [5.8,18.7] for z in [0,.6]])
 v,z=project(p,cam);assert np.min(z)>0;lo=np.floor(v.min(0)).astype(int);hi=np.ceil(v.max(0)).astype(int);return [max(0,lo[0]-10),max(0,lo[1]-10),min(W,hi[0]+10),min(H,hi[1]+10)]
palette=np.array([[179,166,146],[158,86,60],[179,100,67],[67,66,61],[223,207,166],[91,62,43],[158,86,60]],dtype=float)
# Actual source-native first-hit rasterization. Normals are a neutral geometry
# visualization; lighting not computed. Perspective-correct interpolated depth.
def draw(data,cam,roi,ortho=False):
 p,n,r=data
 if ortho:
  lok=local(p);v=np.stack(((lok[:,:,0]-X0+.35)*90,(18.85-lok[:,:,1])*90),axis=-1);z=3-lok[:,:,2]
  width=roi[2];height=roi[3]
 else:v,z=project(p,cam);width=roi[2]-roi[0];height=roi[3]-roi[1];v-=np.array(roi[:2])
 lo=np.floor(v.min(1)).astype(int);hi=np.ceil(v.max(1)).astype(int);active=np.where((z.min(1)>.05)&(hi[:,0]>=0)&(lo[:,0]<width)&(hi[:,1]>=0)&(lo[:,1]<height))[0]
 depth=np.full((height,width),np.inf);roles=np.full((height,width),-1,dtype=np.int16);norm=np.zeros((height,width,3))
 for i in active:
  a,b,c=v[i];xx=np.arange(max(0,lo[i,0]),min(width,hi[i,0]+1));yy=np.arange(max(0,lo[i,1]),min(height,hi[i,1]+1))
  if not len(xx) or not len(yy):continue
  bx,by=b-a;cx,cy=c-a;det=bx*cy-by*cx
  if abs(det)<1e-9:continue
  X,Y=np.meshgrid(xx+.5-a[0],yy+.5-a[1]);u=(X*cy-Y*cx)/det;v0=(Y*bx-X*by)/det;w=1-u-v0;inside=(u>=-1e-7)&(v0>=-1e-7)&(w>=-1e-7)
  bary=np.stack([w,u,v0],axis=-1)
  if ortho:dd=bary@z[i];weights=bary
  else:inv=bary/z[i];dd=1/np.maximum(inv.sum(axis=-1),1e-9);weights=inv*dd[:,:,None]
  view=depth[yy[0]:yy[-1]+1,xx[0]:xx[-1]+1];ok=inside&(dd<view);view[ok]=dd[ok];roles[yy[0]:yy[-1]+1,xx[0]:xx[-1]+1][ok]=r[i]
  nn=weights@n[i];nn/=np.maximum(1e-9,np.linalg.norm(nn,axis=-1,keepdims=True));norm[yy[0]:yy[-1]+1,xx[0]:xx[-1]+1][ok]=nn[ok]
 # neutral geometry visual: no ray-traced light, no actual texture
 light=N*.65+np.array([0,.6,0])+U*.35;light/=np.linalg.norm(light);gain=.58+.42*np.clip(norm@light,0,1)
 img=np.full((height,width,3),[26,31,37],np.float64);valid=roles>=0;img[valid]=palette[roles[valid]]*gain[valid,None];return np.clip(img,0,255).astype(np.uint8),depth,roles
report={'scope':'native geometry first-hit role/normal diagram, no actual lighting/material or route quality claim','sourceTriangleSubset':len(old[0]),'candidateTriangleSubset':len(new[0]),'views':[]}
font=ImageFont.truetype('/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf',14)
def comparison(name,cam,roi,ortho=False):
 aa,da,ra=draw(old,cam,roi,ortho);bb,db,rb=draw(new,cam,roi,ortho);h,w=ra.shape;im=Image.new('RGB',(2*w,h+44),(19,23,29));d0=ImageDraw.Draw(im);im.paste(Image.fromarray(aa),(0,24));im.paste(Image.fromarray(bb),(w,24));d0.text((3,4),'Native V76',font=font,fill='white');d0.text((w+3,4),'PHB1 authored relief',font=font,fill='white');d0.text((3,h+27),'Role + neutral surface normal diagram, not a visual render',font=font,fill='white');im.save(o/f'{name}-native-geometry.png');np.savez_compressed(o/f'{name}-native-role-depth.npz',sourceRoles=ra,candidateRoles=rb,sourceDepth=da,candidateDepth=db,crop=np.array(roi,dtype=np.int32));valid=np.isfinite(da)&np.isfinite(db);delta=np.abs(da[valid]-db[valid]);report['views'].append({'name':name,'camera':None if ortho else cam.tolist(),'crop':[int(v) for v in roi],'commonFirstHitPixels':int(valid.sum()),'depthChangedGreaterThan1cm':int((delta>.01).sum()),'depthDeltaMPercentiles':np.percentile(delta,[50,90,95,99,100]).tolist(),'roleChangedPixels':int((ra!=rb).sum()),'candidateOnlyFirstHits':int((~np.isfinite(da)&np.isfinite(db)).sum()),'sourceOnlyFirstHits':int((np.isfinite(da)&~np.isfinite(db)).sum())})
comparison('mid195',p80,perspective_crop(p80));
if not args.mid_only:
 comparison('translated75',p75,perspective_crop(p75));comparison('orthographic',None,[0,0,int((X1-X0+.7)*90),int((18.85-5.8)*90)],True)
(o/'projection-report.json').write_text(json.dumps(report,indent=2));print(json.dumps(report,indent=2))
