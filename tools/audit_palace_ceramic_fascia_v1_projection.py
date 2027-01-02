"""PCF1 source-native first-hit visual support audit on actual legal V89 viewpoint. No photo registration, rendered prediction or nonheritage occlusion claim."""
import argparse,json,sys,math,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
ap=argparse.ArgumentParser();ap.add_argument('--native',type=Path,required=True);ap.add_argument('--report',type=Path,required=True);ap.add_argument('--frame',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--view',choices=['start','mid'],required=True);ap.add_argument('--step',type=int,default=3);args=ap.parse_args();args.out.mkdir(parents=True,exist_ok=True)
D=args.native;ref=json.loads((D/'native-source.json').read_text());rr=json.loads(args.report.read_text());row=next(q for q in rr['frames'] if q['name']==args.view);view=row['view'];W,H=rr['size'];assert [W,H]==[640,410],'PCF1 actual exact native 640x410 root only';assert hashlib.sha256(args.frame.read_bytes()).hexdigest()==row['sha256'];pos=np.array(view['camera']);A,U,N,grade=[np.array(ref['frame'][k]) for k in ['A','U','N','grade']];
ps=[];ns=[];tags=[]
for j,t in enumerate(ref['target']):
 assert hashlib.sha256((D/t['localPositionFile']).read_bytes()).hexdigest()==t['localPositionSHA256'];assert hashlib.sha256((D/t['localNormalFile']).read_bytes()).hexdigest()==t['localNormalSHA256'];p=np.fromfile(D/t['localPositionFile'],'<f4').reshape(-1,3,3);n=np.fromfile(D/t['localNormalFile'],'<f4').reshape(-1,3,3);ps.append(p);ns.append(n);tags.append(np.full(len(p),j))
assert hashlib.sha256((D/'occluders.pos').read_bytes()).hexdigest()==ref['occluders']['sha256'];p=np.fromfile(D/'occluders.pos','<f4').reshape(-1,3,3);ps.append(p);ns.append(np.zeros_like(p));tags.append(np.full(len(p),-1));local=np.concatenate(ps);nn=np.concatenate(ns);tags=np.concatenate(tags);world=A+local[:,:,0,None]*U-local[:,:,1,None]*N;world[:,:,1]=local[:,:,2]+grade
az,el=np.deg2rad([78 if args.view=='start' else 195,4]);fwd=np.array([-np.sin(az)*np.cos(el),np.sin(el),np.cos(az)*np.cos(el)]);right=np.cross(fwd,[0,1,0]);right/=np.linalg.norm(right);up=np.cross(right,fwd);scale=np.tan(np.deg2rad(51/2));
delta=world-pos;z=delta@fwd;x=(delta@right)/np.maximum(z,1e-8)/scale/(W/H);y=(delta@up)/np.maximum(z,1e-8)/scale;project=np.stack(((x+1)*W/2,(1-y)*H/2),axis=-1);low=project.min(axis=1);high=project.max(axis=1);clip=(z.min(axis=1)<=.05)&(z.max(axis=1)>.05);front=z.max(axis=1)>.05;low[clip]=-1e9;high[clip]=1e9
v0=world[:,0];e1=world[:,1]-v0;e2=world[:,2]-v0;hits=[]
step=args.step;assert 2<=step<=8;x0=390 if args.view=='start' else 0;y1=230 if args.view=='start' else 260
for py in range(step//2,y1,step):
 for px in range(x0+step//2,W-2,step):
  sel=np.where(front&(low[:,0]<=px+.5)&(high[:,0]>=px+.5)&(low[:,1]<=py+.5)&(high[:,1]>=py+.5))[0]
  if not sel.size:continue
  ray=fwd+right*((2*(px+.5)/W-1)*(W/H)*scale)+up*((1-2*(py+.5)/H)*scale);ray/=np.linalg.norm(ray)
  h=np.cross(ray,e2[sel]);det=np.einsum('ij,ij->i',e1[sel],h);ok=np.abs(det)>1e-12;sel=sel[ok];h=h[ok];det=det[ok];s=pos-v0[sel];a=np.einsum('ij,ij->i',s,h)/det;q=np.cross(s,e1[sel]);b=(q@ray)/det;dist=np.einsum('ij,ij->i',e2[sel],q)/det;ok=(a>=0)&(b>=0)&(a+b<=1)&(dist>.05);dist[~ok]=np.inf;j=np.argmin(dist) if len(dist) else -1
  if j<0 or not np.isfinite(dist[j]) or tags[sel[j]]<0:continue
  i=sel[j];weights=np.array([1-a[j]-b[j],a[j],b[j]]);loc=weights@local[i];norm=weights@nn[i];norm/=max(1e-9,np.linalg.norm(norm));
  if loc[2]>5.2:hits.append(dict(xy=[px,py],role=['cream','red','trim'][tags[i]],local=loc.tolist(),normal=norm.tolist(),tri=int(i),distance=float(dist[j])))
# Match exact module's PCF1 native band mask and physically excluded sill spans.
e=json.load(open('reference/palace-engineering-v76.json'));L=e['mappedStraightLengthM'];A0,B0=e['normalizedDrawingStraightX'];xs=(np.array(e['upperBayCentersPx'])-A0)*L/(B0-A0);widths=np.array([1.52 if j in [6,7] else 1.75 for j in range(len(xs))]);axes=np.concatenate(([0],(xs[:-1]+xs[1:])/2,[L]));ex=[(x-w*.5-.28,x+w*.5+.28) for x,w in zip(xs,widths)]+[(x-.275,x+.275) for x in axes];trimStart=ref['target'][2]['start']//3;ids=[57480,57481,57696,57697,57912,57913,58128,58129];sm=lambda a,b,x:(lambda t:t*t*(3-2*t))(max(0,min(1,(x-a)/(b-a))))
def fascia(p):
 if p['role']!='trim' or p['tri']-trimStart not in ids:return 0.
 x=p['local'][0];q=sm(.02,.08,x)*(1-sm(L-.08,L-.02,x));return min(q,*[1-sm(a-.02,a+.02,x)*(1-sm(b-.02,b+.02,x)) for a,b in ex])
for p in hits:p['fasciaWeight']=fascia(p)
im=Image.open(args.frame).convert('RGB');draw=ImageDraw.Draw(im);summary={'view':args.view,'scope':'sparse source-native exact camera projection and local opaque native occluders, excludes actual street props and reflected regions; no render effect prediction','step':step,'roi':[x0,0,W,y1],'rootFrameSha':row['sha256'],'sourceHits':len(hits),'creamSamples':0,'trimSamples':0,'fasciaSamples':0,'fasciaEquivalentSamples':0.,'redUnmodifiedSamples':0}
for h in hits:
 x,y=h['xy'];f=h['fasciaWeight'];role=h['role'];
 if role=='cream':summary['creamSamples']+=1;col='#87eafa'
 elif role=='red':summary['redUnmodifiedSamples']+=1;continue
 else:
  summary['trimSamples']+=1;summary['fasciaEquivalentSamples']+=f
  if f>.5:summary['fasciaSamples']+=1;col='#ffffff'
  else:col='#e99a5c'
 draw.point((x,y),fill=col)
summary['affectedEstimatedPreOcclusionPixels']=(summary['creamSamples']+summary['trimSamples'])*step**2;summary['fasciaEquivalentEstimatedPreOcclusionPixels']=summary['fasciaEquivalentSamples']*step**2;im.save(args.out/'PCF1-native-material-role-mask.png');json.dump({'summary':summary,'hits':hits},open(args.out/'PCF1-native-material-role-mask.json','w'),indent=2);print(json.dumps(summary,indent=2))
