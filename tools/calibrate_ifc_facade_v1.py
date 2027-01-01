"""CPU-only source calibration. Public photos are reference-only, no pixel embedded.
Measure actual mullion/spandrel apparent rhythm and geotag-conditional horizontal alignment;
no unproven full crown pose or surveyed profile claims."""
import argparse,hashlib,json,math
from pathlib import Path
import numpy as np
from scipy.signal import find_peaks,peak_widths
from scipy.optimize import least_squares
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--refs',required=True,type=Path);ap.add_argument('--native',required=True,type=Path);ap.add_argument('--frame',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);a=ap.parse_args()
SHA={'towers-reference-only.jpg':'a66384234bf537562f1875253cc7e7f349df123854fa16bad63dab61bf90f54f','hero-reference-only.jpg':'fe6fe40c39b138ef74e573338c83a1d826157e2df81edf7cacb7cc7b5b7da704','night-reference-only.jpg':'2ab48c5a5cf58fcedc1c89d210f894a0e75cfb3dd8fea3eb5ea2be82845d8d84','cvu-north-outline-reference-only.png':'dc88af0ccb373aafb7f6c03f2abac9b17585d631fcb2e60791666182fd5ee76d','cc0-day-reference-only.jpg':'e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb','cc0-night2-reference-only.jpg':'8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51'}
for n,h in SHA.items():assert hashlib.sha256((a.refs/n).read_bytes()).hexdigest()==h,n
im=np.asarray(Image.open(a.refs/'towers-reference-only.jpg').convert('RGB')).astype(float)@np.array([.2126,.7152,.0722]);assert im.shape==(1000,1500)
# On the actual architect image's right broad face, avoid vents and seams.
rows=[];vr=[];sp=[]
for y in [545,565,588,610,632,654,677,700,721,743]:
 q=im[y-1:y+2,980:1130].mean(0);p,_=find_peaks(q,distance=6,prominence=8);d=np.diff(p);w=peak_widths(q,p,rel_height=.5)[0];valid=(d>=9)&(d<=11)&(w[:-1]>=1)&(w[:-1]<=2.6);sp.extend(d[valid]);vr.extend((w[:-1][valid]/d[valid]).tolist());rows.append({'y':y,'peakX':(p+980).tolist(),'validIntervals':int(valid.sum())})
cols=[];hr=[];vp=[]
for x in [1007,1027,1052,1077,1102]:
 q=im[510:800,x-1:x+2].mean(1);p,_=find_peaks(q,distance=11,prominence=10);d=np.diff(p);w=peak_widths(q,p,rel_height=.5)[0];valid=(d>=17)&(d<=27)&(w[:-1]>=4.8)&(w[:-1]<=8);vp.extend(d[valid]);hr.extend((w[:-1][valid]/d[valid]).tolist());cols.append({'x':x,'peakY':(p+510).tolist(),'validIntervals':int(valid.sum())})
assert len(vr)>100 and len(hr)>20
frame=json.loads(a.frame.read_text());native=json.loads(a.native.read_text());ids=['40778038','10691100','165792123','376075961'];P=np.array([next(x['center'] for x in frame['context'] if x['id']==i) for i in ids]);cameras=[]
for n,gps,marks in [('day',[31.241489,121.486131],[472,846,949,834]),('night2',[31.241667,121.486208],[510,1107,1235,1090])]:
 lat,lon=gps;C=np.array([(lon-121.48613)*111320*math.cos(math.radians(31.2397)),(31.2397-lat)*111125])
 def proj(q,xy):
  ya=np.deg2rad(q[0]);d=np.array(xy)-C;f=d@np.array([np.sin(ya),np.cos(ya)]);rr=d@np.array([-np.cos(ya),np.sin(ya)]);return q[2]+q[1]*rr/f
 q=least_squares(lambda q:np.r_[proj(q,P)-marks,(q[2]-750)/100],[90,850,750],bounds=([60,400,500],[130,2000,1000]),loss='soft_l1').x;e=proj(q,P)-marks;cameras.append({'source':n,'gpsEN':C.tolist(),'conditionalYawFocalCentre':q.tolist(),'anchorXErrorsPx':e.tolist(),'passesHorizontalOnly':bool(np.max(np.abs(e))<=3 and 501<q[2]<999),'projectedMappedRingXPx':{t['id']:proj(q,t['ring']).tolist() for t in native['towers']}})
# Actual roof photos constrain opposite rake; not survey heights or proven 3D corner assignment.
# 1500-px image manual marks of visible edge, no antenna/sign. Day photo withheld from prior appearance training.
roof={'dayNorth':[[734,360],[741,358],[752,360],[770,367],[777,376]],'daySouth':[[799,364],[807,362],[842,356]],'nightNorth':[[901,443],[918,439],[954,445],[968,457]],'nightSouth':[[983,432],[1001,424],[1043,414]],'cvuOutline':{'note':'CTBUH north-tower 275x415 paired outline. Left roof rises left-to-right? actual highest left, right slopes down; normalized elevation evidence only, orientation unverified. Right top and mid facade show different rakes and chamfer lines. Three broad paired mechanical bands visible on both. Do not assign outline corners in EN until multi-view camera calibration passes.'}}
metrics={'verticalMullionApparentRatio':float(np.median(vr)),'horizontalSpandrelApparentRatio':float(np.median(hr)),'horizontalSignalPitchPx':float(np.median(sp)),'verticalSignalPitchPx':float(np.median(vp)),'validatedColumnIntervals':len(vr),'validatedRowIntervals':len(hr),'rows':rows,'columns':cols}
towers=[]
for t in native['towers']:
 north=t['id']=='423304682';floors=56 if north else 48;occupied=239.1 if north else 229.8;span=[];lo=min(p[2] for q in t['triangles'] for p in q['vertices']);hi=max(p[2] for q in t['triangles'] for p in q['vertices']);low={tuple(p[:2]) for q in t['triangles'] for p in q['vertices'] if abs(p[2]-lo)<.001};
 for i,p in enumerate(t['ring']):
  q=t['ring'][(i+1)%len(t['ring'])];u=min(low,key=lambda x:math.dist(x,p));v=min(low,key=lambda x:math.dist(x,q));span.append({'edge':i,'lengthM':math.dist(u,v),'actualEndpointsEN':[u,v],'edgeDirectedIncreasingSouth':bool((u[1]-v[1])<0)})
 towers.append({'id':t['id'],'name':('North Tower' if north else 'South Tower'),'publishedArchitecturalM':t['mappedHeight'],'publishedOccupiedM':occupied,'publishedFloorsAboveGrade':floors,'nominalMeanFloorM':occupied/(floors-1),'nativeTopBottomM':[hi,lo],'nativeEnvelopeHeightM':hi-lo,'nativeWholeTriangles':len(t['triangles']),'nativePartialTrianglesUnselected':t['partial'],'nativeSourceMaterialTriangles':t['grouped'],'nativeExactEdges':span,'modulePitchInterpretation':'Only local study: 2.07 m nominal, based on 33.13 m exact south native broad edge divided into an inferred 16 panels. Actual pitch and source face correspondence unverified.'})
report={'sourceHashes':SHA,'sourcePhotoMetrics':metrics,'towers':towers,'conditionalSourceHorizontalFit':cameras,'sourceRakeMarksAt1500px':roof,'modulePrototype':{'nominalPanelWidthM':2.07,'nominalSpandrelHeightFraction':round(float(np.median(hr)),3),'nominalMullionProfileWidthM':.085,'metallicLowEGlassMaterial':'physical low-E dark-backed glass, stainless steel, pale glass-faced spandrel. Apparent width includes reflections; .085m actual modeled profile explicitly inferred. No image texture, no exact interior or light program.'},'decision':'CPU preparation only; full flat native roofs are incorrect, but exact folded upper crown and face registration are unresolved. Do not replace native shells or claim full source-verified geometry. Build a repeatable isolated module as structural look-dev first.'}
a.out.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({'metrics':{k:v for k,v in metrics.items() if k not in ['rows','columns']},'cameras':cameras,'towers':[{'id':t['id'],'nativeEnvelopeHeightM':t['nativeEnvelopeHeightM'],'nominalMeanFloorM':t['nominalMeanFloorM']} for t in towers]},indent=2))
