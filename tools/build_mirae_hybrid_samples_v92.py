"""Private compact color/illumination statistics, never a source image texture.
Exact native day chart UV triangles are mapped to V9 physical pane coordinates;
a conservative manual Mirae-only source mask excludes silhouettes, hotel,
foreground and sign. Night1 uses its independent visible body mask and local
normalized x/y groups, not a purported surveyed room-to-photo correspondence."""
import argparse,hashlib,io,json,math,struct
from pathlib import Path
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--glb',type=Path,required=True);ap.add_argument('--uv',type=Path,default=Path('reference/pudong-mirae-native-day-uv-v92.json'));ap.add_argument('--ring',type=Path,default=Path('reference/pudong-mirae-native-ring-v9.json'));ap.add_argument('--night',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--proof',type=Path,required=True);a=ap.parse_args()
raw=a.glb.read_bytes();assert hashlib.sha256(raw).hexdigest()=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef';size=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+size]);offset=20+size+8;texture=g['textures'][3];im=g['images'][texture['source']];bv=g['bufferViews'][im['bufferView']];payload=raw[offset+bv.get('byteOffset',0):offset+bv.get('byteOffset',0)+bv['byteLength']];assert hashlib.sha256(payload).hexdigest()=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2';dayImage=Image.open(io.BytesIO(payload)).convert('RGB');D=np.asarray(dayImage).astype('float32');W,H=D.shape[1],D.shape[0];assert (W,H)==(5712,4284)
uv=json.load(open(a.uv));uvs={e['edge']:np.array([e['corners'][n] for n in ('ALow','BLow','BHigh','AHigh')]) for e in uv['edges']};ring=np.array([q['native'] for q in json.load(open(a.ring))['ring']]);count=len(ring);B=-1.3671777817673387;TOP=178.53046313745017;POD=32.5;OFFTOP=146.;rows=28;DY=(OFFTOP-POD)/rows
# Shape marked on private diagnostic crop origin (3700,2140), following only
# identifiable dark glass. The real hotel roof/body occludes lower right;
# source foreground podium occludes lower left. Keep safe inside margin.
r0=np.array([3700,2140]);polys=[np.array([(35,105),(244,105),(253,220),(225,220),(160,226),(120,244),(102,263),(91,300),(84,350),(80,430),(70,478),(34,475),(30,310)])+r0]
# Dark clean crown source strips above/below factual sign, not sign pixels.
crownPolys=[np.array([(31,44),(60,31),(122,18),(190,19),(240,31),(239,45),(185,44),(150,41),(90,49),(39,64)])+r0,np.array([(33,90),(243,87),(244,103),(34,108)])+r0]
mask=Image.new('1',(W,H));draw=ImageDraw.Draw(mask)
for p in polys:draw.polygon(list(map(tuple,p)),fill=1)
mark=np.asarray(mask);cmask=Image.new('1',(W,H));draw=ImageDraw.Draw(cmask)
for p in crownPolys:draw.polygon(list(map(tuple,p)),fill=1)
cm=np.asarray(cmask)
# Preserve original native quad diagonal exactly, piecewise barycentric.
def corners_to_uv(E,x,y):
 return (1-x)*E[0]+(x-y)*E[1]+y*E[2] if y<=x else (1-y)*E[0]+x*E[2]+(y-x)*E[3]
def sample(edge,x0,x1,y0,y1,zone='office'):
 E=uvs.get(edge)
 if E is None:return None
 M=cm if zone=='crown' else mark
 pix=[];cover=0
 for fx in np.linspace(.08,.92,9):
  for fy in np.linspace(.08,.92,9):
   x=x0+(x1-x0)*fx;y=(y0+(y1-y0)*fy-B)/(TOP-B);u,v=corners_to_uv(E,x,y);X=int(round(u*(W-1)));Y=int(round(v*(H-1)))
   if M[Y,X]:
    p=D[Y,X];lum=p@np.array([.2126,.7152,.0722]);
    # Reject nearby foreground/sky/specular/sign color, not ordinary glass.
    if 25<lum<148 and p[1]>=p[0]*.91 and p[2]>=p[0]*.90:pix.append(p);cover+=1
 if cover<53:return None
 p=np.array(pix);med=np.median(p,axis=0);mad=np.median(np.abs(p-med),axis=0)
 if max(mad)>16:return None
 return {'rgb':[int(round(c)) for c in med],'mad':[round(float(c),1) for c in mad],'valid':cover,'confidence':round(cover/81,3)}
# Actual original independent CC0 photo, visible body only. Do not copy pixels.
nightSHA=hashlib.sha256(a.night.read_bytes()).hexdigest();assert nightSHA=='ce60d155982685d5f2d2afe3bb3bd4c41f0fc129debe067d15d462da98454284';N=np.asarray(Image.open(a.night).convert('RGB')).astype('float32');k=N.shape[1]/1167
xp=np.array([655.,675.,700.,720.]);T=np.array([281.,278.,271.5,271.]);Bottom=np.array([459.5,459.,456.8,460.]);groups=18;nightCells=[]
for j in range(rows):
 rr=[]
 for col in range(groups):
  x0=655.+65.*col/groups;x1=655.+65.*(col+1)/groups;arr=[]
  for ix in range(round(x0*k),round(x1*k)):
   x=ix/k;t=np.interp(x,xp,T);b=np.interp(x,xp,Bottom);lo=round((t+(b-t)*j/rows)*k);hi=round((t+(b-t)*(j+1)/rows)*k);arr.append(N[lo:hi,ix])
  p=np.concatenate(arr,axis=0);valid=p[:,0]<1.8*np.maximum(12,p[:,1]);p=p[valid];lux=p@np.array([.2126,.7152,.0722]);lit=p[lux>=85];dark=p[lux<85]
  def stat(z,default):return [int(round(v)) for v in np.median(z,axis=0)] if len(z) else default
  rr.append({'fraction':round(float(len(lit)/len(p)),3),'count':len(p),'lit':stat(lit,[106,127,113]),'dark':stat(dark,[25,36,39]),'bright': [int(round(v)) for v in np.percentile(lit,75,axis=0)] if len(lit) else [106,127,113]})
 nightCells.append(rr)
# Crown source appearance-only sample patches excluding signage: lower red
# vertical line field at two positions, local relative image coordinates.
red=[]
for rect in [(653,239,673,250),(695,220,720,240),(692,243,722,251)]:
 x,y,X,Y=[round(q*k) for q in rect];p=N[y:Y,x:X].reshape(-1,3);q=p[(p[:,0]>p[:,1]*1.35)&(p[:,0]>p[:,2]*1.10)];red.extend(q.tolist())
red=np.array(red);lum=red@np.array([.2126,.7152,.0722]);crownNight={'pixels':len(red),'medianRGB':np.median(red,axis=0).round().astype(int).tolist(),'brightRGB':np.percentile(red,85,axis=0).round().astype(int).tolist(),'darkRGB':np.percentile(red,20,axis=0).round().astype(int).tolist(),'brightRedFraction220':round(float((red[:,0]>=220).mean()),4)}
# Physical exact pane discretization must match JS V9: round(len/2.13).
panes=[];dayValid=[];spandrelValid=[];crownValid=[];edges=[]
for e in range(count):
 L=float(np.linalg.norm(ring[(e+1)%count]-ring[e]));n=max(1,int(math.floor(L/2.13+.5)));pw=L/n;edge={'edge':e,'panesPerFloor':n,'observedNativeUV':e in uvs,'rows':[]};
 for j in range(rows):
  lo=POD+j*DY;hi=lo+DY;bottom=lo+DY*.19;top=hi-DY*.27;cells=[]
  for i in range(n):
   x0=(i*pw+.055)/L;x1=((i+1)*pw-.055)/L;day=sample(e,x0,x1,bottom,top);sp0=sample(e,i/n,(i+1)/n,lo,bottom);sp1=sample(e,i/n,(i+1)/n,top,hi);sx=sp0 if sp0 and not sp1 else sp1 if sp1 and not sp0 else None
   if sp0 and sp1:sx={'rgb':np.median([sp0['rgb'],sp1['rgb']],axis=0).round().astype(int).tolist(),'mad':np.median([sp0['mad'],sp1['mad']],axis=0).tolist(),'valid':max(sp0['valid'],sp1['valid']),'confidence':round((sp0['confidence']+sp1['confidence'])/2,3)}
   if day:dayValid.append(day['rgb'])
   if sx:spandrelValid.append(sx['rgb'])
   # Existing source1 local south-coordinate mapping is approximate, not a
   # claimed exact camera. Map normalized physical S on observed arc to
   # source horizontal population bins; unobserved sides use row-wide data.
   t=(i+.5)/n;en=ring[e]*(1-t)+ring[(e+1)%count]*t;u=float(np.clip((en[1]-246.)/71.,0,.999999));c=int(u*groups);night=nightCells[rows-1-j][c]
   if e not in uvs:
    q=nightCells[rows-1-j];night={'fraction':round(float(np.mean([x['fraction'] for x in q])),3),'lit':np.median([x['lit'] for x in q],axis=0).round().astype(int).tolist(),'dark':np.median([x['dark'] for x in q],axis=0).round().astype(int).tolist(),'bright':np.median([x['bright'] for x in q],axis=0).round().astype(int).tolist(),'count':0}
   cells.append({'day':day,'spandrel':sx,'night':night,'nightBin':c,'nightLocalApprox':e in uvs});panes.append((e,j,i,cells[-1]))
  edge['rows'].append(cells)
 # Actual separate crown color sample along each edge, not source sign.
 ca=sample(e,.12,.88,171.7,176.8,'crown');cb=sample(e,.12,.88,155.7,159.4,'crown');co=ca or cb
 if ca and cb:co={'rgb':np.median([ca['rgb'],cb['rgb']],axis=0).round().astype(int).tolist(),'mad':np.median([ca['mad'],cb['mad']],axis=0).tolist(),'valid':max(ca['valid'],cb['valid']),'confidence':round((ca['confidence']+cb['confidence'])/2,3)}
 edge['crownDay']=co
 if co:crownValid.append(co['rgb'])
 edges.append(edge)
G=np.median(np.array(dayValid),axis=0).round().astype(int);S=np.median(np.array(spandrelValid),axis=0).round().astype(int);cp=D[cm];cl=cp@np.array([.2126,.7152,.0722]);cp=cp[(cl>25)&(cl<148)&(cp[:,1]>=cp[:,0]*.91)&(cp[:,2]>=cp[:,0]*.90)];C=np.median(np.array(crownValid),axis=0).round().astype(int) if crownValid else np.median(cp,axis=0).round().astype(int)
# Source chart is a real different-day appearance not de-lit albedo; apply
# a global source-normalized median toward the contemporary independent
# visible DvTor day source [72,86,100]. Preserve per-pane relative variation.
# Directly sampled RGB retained only in this private numeric artifact.
target=np.array([72,86,100]);gain=target/np.maximum(G,1)
for e,j,i,cell in panes:
 d=cell['day'];s=cell['spandrel'];
 if d:
  rgb=np.clip(np.array(d['rgb'])*gain,0,255);support=1
 else:
  # Inferred prior from nearest observed row/face-level samples, never
  # labelled as actually observed. Avoid projecting occluded photo pixels.
  local=[q['day']['rgb'] for ee,jj,ii,q in panes if q['day'] and (ee==e and abs(jj-j)<=2)]
  if len(local)<2:local=[q['day']['rgb'] for ee,jj,ii,q in panes if q['day'] and abs(jj-j)<=1]
  rgb=np.clip((np.median(local,axis=0) if local else G)*gain,0,255);support=0
 cell['dayTarget']=np.round(rgb).astype(int).tolist();cell['daySupport']=support
 # Spandrel is physically opaque/different, but day contrast is subtle in
 # actual photograph. Source robust adjacent-surface statistic limited to
 # small contrast, not generic harsh floor stripes.
 q=np.array(s['rgb'])*gain if s else rgb*.95
 q=np.clip(q,rgb-10,rgb+10);cell['spandrelTarget']=np.round(q).astype(int).tolist();cell['spandrelSupport']=1 if s else 0
 # Night source per-cell measured distribution: full row includes actual
 # dark spandrels, convert to window occupancy probability; assign a stable
 # correlated suite group with measured relative row/x-cell probabilities.
 v=cell['night'];fraction=v['fraction'];p=float(np.clip(fraction/.54,.06,.93));u=(math.sin((e*97+int(i/3)*31+j*19)*12.9898)*43758.5453)%1;small=(math.sin((e*83+i*67+j*11)*4.1414)*32719.9182)%1;occ=(u*.77+small*.23)<p
 if occ:
  nRGB=np.array(v['lit'])*(1-small*.35)+np.array(v['bright'])*(small*.35)
 else:nRGB=np.array(v['dark'])*.92
 cell['nightTarget']=np.round(np.clip(nRGB,0,255)).astype(int).tolist();cell['nightOccupied']=bool(occ);cell['nightProbability']=round(p,3)
# Source data compact runtime uses actual RGB numerical attributes only;
# full measurement record remains private. All real support counts explicit.
for E in edges:
 c=E['crownDay'];E['crownTarget']=np.round(np.clip((np.array(c['rgb']) if c else C)*gain,0,255)).astype(int).tolist();E['crownSupport']=1 if c else 0
summary={'schema':'mirae-hybrid-v92-sampled-appearance','sourceNativeGLBSHA256':'71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef','sourceEmbeddedDaySHA256':'a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2','sourceNight1SHA256':nightSHA,'dayChartSize':[W,H],'physicalPanes':len(panes),'observedDayPaneColors':len(dayValid),'observedDaySpandrelColors':len(spandrelValid),'observedDayCrownEdges':len(crownValid),'observedNativeEdges':18,'dayMaskPolygons': [p.tolist() for p in polys],'crownMaskPolygons':[p.tolist() for p in crownPolys],'observedDayMedianRGB':G.tolist(),'observedSpandrelMedianRGB':S.tolist(),'observedCrownMedianRGB':C.tolist(),'sourceDayTargetMedianRGB':target.tolist(),'globalDayGain':gain.tolist(),'sourceNightCrownStats':crownNight,'nightCellsMeasured':rows*groups,'nightOccupiedPanes':sum(q['nightOccupied'] for _,_,_,q in panes),'nightLocalApproxPanes':sum(q['nightLocalApprox'] for _,_,_,q in panes),'limitations':'Numerical source-appearance statistics, not de-lit albedo, no raw runtime photo. Day exact original UV triangles; support mask excludes source occlusion/sign. Inferred pane colors remain labelled. Night source1 is different unregistered view; normalized row / approximate south coordinate local statistics, not exact real room identity.'}
# Runtime per-pane arrays keyed exact source ring edge, rows bottom-up.
compact={'summary':summary,'edges':[{'edge':e['edge'],'panesPerFloor':e['panesPerFloor'],'crownTarget':e['crownTarget'],'crownSupport':e['crownSupport'],'rows':[[[c['dayTarget'],c['spandrelTarget'],c['nightTarget'],c['daySupport'],c['spandrelSupport'],int(c['nightOccupied']),int(c['nightLocalApprox']),c['night']['dark']] for c in row] for row in e['rows']]} for e in edges]}
a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps(compact,separators=(',',':')));a.proof.mkdir(parents=True,exist_ok=True);(a.proof/'mirae-hybrid-v92-measurement-summary.json').write_text(json.dumps(summary,indent=2));(a.proof/'mirae-hybrid-v92-full-private-record.json').write_text(json.dumps({'summary':summary,'edges':edges,'nightCells':nightCells},separators=(',',':')))
# Private support proof: source image with conservative polygon and all
# actual sampled pane centres; no public/source assets in Git.
vis=dayImage.crop((3700,2140,3980,2810)).convert('RGB').resize((560,1340));dr=ImageDraw.Draw(vis);pol=lambda p:[tuple(((q-r0)*2).tolist()) for q in p];
for p in polys:dr.line(pol(p)+[pol(p)[0]],fill='#55ff70',width=3)
for p in crownPolys:dr.line(pol(p)+[pol(p)[0]],fill='#55cfff',width=3)
for e,j,i,c in panes:
 if not c['daySupport']:continue
 edge=edges[e];n=edge['panesPerFloor'];lo=POD+j*DY;hi=lo+DY;u,v=corners_to_uv(uvs[e],(i+.5)/n,((lo+hi)*.5-B)/(TOP-B));xx=(u*(W-1)-3700)*2;yy=(v*(H-1)-2140)*2;dr.ellipse((xx-2,yy-2,xx+2,yy+2),fill='#f8cc30')
vis.save(a.proof/'mirae-hybrid-v92-day-support.jpg',quality=93)
print(json.dumps(summary,indent=2))
