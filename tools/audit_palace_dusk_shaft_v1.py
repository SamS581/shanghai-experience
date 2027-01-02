"""Source-native V76 first-hit sparse role audit of an actual V89 Start78 screenshot. No photo registration or render."""
import argparse,json,sys,math,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--native',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);ap.add_argument('--frame',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
D=args.native;ref=json.loads((D/'native-source.json').read_text());rr=json.loads(args.report.read_text());row=next(q for q in rr['frames'] if q['name']=='start');view=row['view'];W,H=rr['size'];assert [W,H]==[640,410],'DVB1 proof targets actual exact 640x410 Start78 only';assert hashlib.sha256(args.frame.read_bytes()).hexdigest()==row['sha256'];pos=np.array(view['camera']);A,U,N,grade=[np.array(ref['frame'][k]) for k in ['A','U','N','grade']];
ps=[];ns=[];tags=[]
for j,t in enumerate(ref['target']):
 assert hashlib.sha256((D/t['localPositionFile']).read_bytes()).hexdigest()==t['localPositionSHA256'];assert hashlib.sha256((D/t['localNormalFile']).read_bytes()).hexdigest()==t['localNormalSHA256'];p=np.fromfile(D/t['localPositionFile'],'<f4').reshape(-1,3,3);n=np.fromfile(D/t['localNormalFile'],'<f4').reshape(-1,3,3);ps.append(p);ns.append(n);tags.append(np.full(len(p),j))
assert hashlib.sha256((D/'occluders.pos').read_bytes()).hexdigest()==ref['occluders']['sha256'];p=np.fromfile(D/'occluders.pos','<f4').reshape(-1,3,3);ps.append(p);ns.append(np.zeros_like(p));tags.append(np.full(len(p),-1));local=np.concatenate(ps);nn=np.concatenate(ns);tags=np.concatenate(tags);world=A+local[:,:,0,None]*U-local[:,:,1,None]*N;world[:,:,1]=local[:,:,2]+grade
az,el=np.deg2rad([78,4]);fwd=np.array([-np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]);right=np.cross(fwd,[0,1,0]);right/=np.linalg.norm(right);up=np.cross(right,fwd);scale=np.tan(np.deg2rad(51/2));
delta=world-pos;z=delta@fwd;x=(delta@right)/np.maximum(z,1e-8)/scale/(W/H);y=(delta@up)/np.maximum(z,1e-8)/scale;project=np.stack(((x+1)*W/2,(1-y)*H/2),axis=-1);low=project.min(axis=1);high=project.max(axis=1);clip=(z.min(axis=1)<=.05)&(z.max(axis=1)>.05);front=z.max(axis=1)>.05;low[clip]=-1e9;high[clip]=1e9
v0=world[:,0];e1=world[:,1]-v0;e2=world[:,2]-v0;hits=[]
for py in range(3,197,3):
 for px in range(404,W-2,3):
  sel=np.where(front&(low[:,0]<=px+.5)&(high[:,0]>=px+.5)&(low[:,1]<=py+.5)&(high[:,1]>=py+.5))[0]
  if not sel.size:continue
  ray=fwd+right*((2*(px+.5)/W-1)*(W/H)*scale)+up*((1-2*(py+.5)/H)*scale);ray/=np.linalg.norm(ray)
  h=np.cross(ray,e2[sel]);det=np.einsum('ij,ij->i',e1[sel],h);ok=np.abs(det)>1e-12;sel=sel[ok];h=h[ok];det=det[ok];s=pos-v0[sel];a=np.einsum('ij,ij->i',s,h)/det;q=np.cross(s,e1[sel]);b=(q@ray)/det;dist=np.einsum('ij,ij->i',e2[sel],q)/det;ok=(a>=0)&(b>=0)&(a+b<=1)&(dist>.05);dist[~ok]=np.inf;j=np.argmin(dist) if len(dist) else -1
  if j<0 or not np.isfinite(dist[j]) or tags[sel[j]]<0:continue
  i=sel[j];weights=np.array([1-a[j]-b[j],a[j],b[j]]);loc=weights@local[i];norm=weights@nn[i];norm/=max(1e-9,np.linalg.norm(norm));
  if 6.25<loc[2]<28.2:hits.append(dict(xy=[px,py],role=['cream','red','trim'][tags[i]],local=loc.tolist(),normal=norm.tolist(),tri=int(i),barycentric=weights.tolist(),distance=float(dist[j])))
img=np.array(Image.open(args.frame).convert('RGB'))/255;rgb_to_linear=lambda x:np.where(x<.04045,x/12.92,((x+.055)/1.055)**2.4);Y=rgb_to_linear(img)@[.2126,.7152,.0722];out=Image.fromarray(np.rint(img*255).astype('uint8'));draw=ImageDraw.Draw(out);palette={'cream':'blue','red':'green','trim':'white'};summary={}
for role in palette:
 r=[x for x in hits if x['role']==role and -x['normal'][1]>.8 and abs(x['normal'][2])<.2];allr=[x for x in hits if x['role']==role];vals=[]
 for q in r:
  x,y=q['xy'];q['encodedY']=float(Y[y,x]);vals.append(Y[y,x]);draw.point((x,y),fill=palette[role]);
 summary[role]={'frontSamples':len(r),'allSamples':len(allr),'quantiles':np.quantile(vals,[.1,.25,.5,.75,.9]).tolist() if vals else []}
print(summary);out=out.crop((400,0,640,220)).resize((960,880));out.save(args.out/'native-role-mask.png');
json.dump({'source':'native V76 existing geometry, sampled first hit with local source opaque occluders, unmatched view/source photometry', 'summary':summary,'hits':hits,'rootFrameSha':row['sha256'],'nativeSourceSHA':hashlib.sha256((D/'native-source.json').read_bytes()).hexdigest()},open(args.out/'native-role-mask.json','w'),indent=2)
