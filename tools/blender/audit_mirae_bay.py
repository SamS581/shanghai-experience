"""Exact native GLB/UV source support for a real curtain wall bay pilot.
Only numbers/selection go to Git. Visual source patches remain private."""
import argparse,hashlib,io,json,struct
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
p=argparse.ArgumentParser();p.add_argument('--glb',required=True,type=Path);p.add_argument('--out',required=True,type=Path);p.add_argument('--proof',required=True,type=Path);a=p.parse_args()
raw=a.glb.read_bytes();sha=lambda q:hashlib.sha256(q).hexdigest();assert sha(raw)=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
n=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+n]);off=20+n+8;im=g['images'][g['textures'][3]['source']];bv=g['bufferViews'][im['bufferView']];payload=raw[off+bv.get('byteOffset',0):off+bv.get('byteOffset',0)+bv['byteLength']]
assert sha(payload)=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2'
photo=Image.open(io.BytesIO(payload)).convert('RGB');D=np.asarray(photo).astype(float);W,H=photo.size
root=Path(__file__).resolve().parents[2];r=json.loads((root/'reference/pudong-mirae-native-ring-v9.json').read_text());q=json.loads((root/'reference/pudong-mirae-native-day-uv-v92.json').read_text());u={x['edge']:np.array([x['corners'][n] for n in ('ALow','BLow','BHigh','AHigh')]) for x in q['edges']}
ring=np.array([v['native'] for v in r['ring']]);B=-1.3671777817673387;T=178.53046313745017;P=32.5;DY=(146-P)/28
sourcePolys=json.loads((root/'reference/pudong-mirae-v92-measurement-summary.json').read_text())['dayMaskPolygons']
mask=Image.new('1',photo.size);dr=ImageDraw.Draw(mask)
for poly in sourcePolys:dr.polygon([tuple(x) for x in poly],fill=1)
mask=np.asarray(mask)
def uv(e,x,y):
 z=(y-B)/(T-B);E=u[e]
 return (1-x)*E[0]+(x-z)*E[1]+z*E[2] if z<=x else (1-z)*E[0]+x*E[2]+(z-x)*E[3]
def tex(e,x,y):
 U,V=uv(e,x,y);ix=int(round(U*(W-1)));iy=int(round(V*(H-1)));return ix,iy,D[iy,ix],bool(mask[iy,ix])
# Pick a contiguous well-supported entire edge/floor segment, avoid the
# documented hotel silhouette and crown. Existing floor subdivision only
# interpretive; exact ring and sampled actual pixels are measured.
candidates=[]
for e in u:
 L=np.linalg.norm(ring[(e+1)%41]-ring[e]);N=max(1,int(np.floor(L/2.13+.5)))
 for j in range(10,27):
  lo=P+j*DY;hi=lo+DY
  samples=[tex(e,x,y) for x in np.linspace(.03,.97,45) for y in np.linspace(lo+.05,hi-.05,41)]
  uniq={(ix,iy) for ix,iy,c,m in samples if m}
  count=sum(m for ix,iy,c,m in samples);frac=count/len(samples)
  if frac>.985 and N>=2:
   rgb=np.median([c for ix,iy,c,m in samples if m],axis=0)
   # Favor actual west-facing edge35 and high source-pixel support, but
   # evaluate all complete available edges before choosing.
   candidates.append({'edge':e,'floorIndex':j,'edgeLengthM':float(L),'priorPaneCount':N,'supportFraction':frac,'uniqueSourcePixels':len(uniq),'medianRGB':rgb.round().astype(int).tolist(),'sourceXYBounds':[min(x for x,y in uniq),min(y for x,y in uniq),max(x for x,y in uniq),max(y for x,y in uniq)]})
candidates.sort(key=lambda c:(c['uniqueSourcePixels'],c['edgeLengthM']),reverse=True)
# Use widest strongly supported segment (measured ring, not claim actual
# individual mullion alignment). Keep 2 adjacent tiers for meaningful profile.
best=next(c for c in candidates if any(d['edge']==c['edge'] and d['floorIndex']==c['floorIndex']+1 for d in candidates))
e,j,L,N=best['edge'],best['floorIndex'],best['edgeLengthM'],best['priorPaneCount'];lo=P+j*DY
# 2-floor rectified texture diagnostic only; not used for runtime material.
ww=round(L*120);hh=round(2*DY*120);patch=np.zeros((hh,ww,3),dtype=np.uint8)
for iy in range(hh):
 y=lo+2*DY*(1-iy/(hh-1))
 for ix in range(ww):
  _,_,c,m=tex(e,ix/(ww-1),y);patch[iy,ix]=c if m else [255,50,50]
# Accurate color/local surface profiles by row; photo resolution cannot
# resolve gasket/mullion bevel depth or exact aperture glazing boundary.
lum=patch@np.array([.2126,.7152,.0722]);vp=np.median(lum[:,round(.2*ww):round(.8*ww)],axis=1)
vpx=[]
for k in range(64):
 z=vp[round(k*hh/64):round((k+1)*hh/64)];vpx.append(round(float(np.median(z)),3))
# Distinct source pane vs spandrel medians at prior interpreted locations.
rows=[]
for k in range(2):
 for i in range(N):
  yy=lo+k*DY
  def med(x0,x1,y0,y1):
   vals=[tex(e,x,y) for x in np.linspace(x0,x1,15) for y in np.linspace(y0,y1,15)]
   valid=[c for _,_,c,m in vals if m];return {'rgb':np.median(valid,axis=0).round().astype(int).tolist(),'support':len(valid)/len(vals),'uniqueSourcePixels':len({(ix,iy) for ix,iy,c,m in vals if m})}
  rows.append({'row':k,'pane':i,'glass':med((i+.15)/N,(i+.85)/N,yy+.23*DY,yy+.68*DY),'spandrel':med((i+.10)/N,(i+.90)/N,yy+.78*DY,yy+.95*DY)})
report={'nativeGLBSHA256':sha(raw),'sourcePayloadSHA256':sha(payload),'sourceImageSize':[W,H],'exactNativeWorldPlan':True,'edge':e,'priorFloorIndex':j,'edgeEndpointsEN':ring[[e,(e+1)%41]].tolist(),'edgeLengthM':L,'twoTierHeightM':2*DY,'tierHeightM':DY,'physicalBottomY':lo,'priorPaneCountPerTier':N,'priorPaneWidthM':L/N,'priorGlassInsetM':.12,'priorMullionHalfWidthM':.055,'priorGlassLowerFraction':.19,'priorGlassUpperFraction':.73,'selection':best,'secondTier':next(d for d in candidates if d['edge']==e and d['floorIndex']==j+1),'sourceColorRows':rows,'sourceVerticalLumaProfile64':vpx,'limitations':'Native UV is affine/trial projection, not independent camera survey. Actual photo provides glass/spandrel appearance and local real band rhythm, but subpixel gasket/mullion cross-section and exact pane pitch/phase not independently resolved. Tier and prior pane division retain existing inferred architecture; new bevel/recess profile is conservative modeled, not surveyed. No raw image pixels exported/runtime.'}
a.out.write_text(json.dumps(report,indent=2)+'\n');a.proof.mkdir(parents=True,exist_ok=True)
Image.fromarray(patch).save(a.proof/'source-rectified-bay-private.png')
x0,y0,x1,y1=best['sourceXYBounds'];d2=report['secondTier']['sourceXYBounds'];x0,y0,x1,y1=min(x0,d2[0]),min(y0,d2[1]),max(x1,d2[2]),max(y1,d2[3])
crop=photo.crop((x0-20,y0-20,x1+20,y1+20)).resize(((x1-x0+40)*7,(y1-y0+40)*7),Image.Resampling.NEAREST);crop.save(a.proof/'source-crop-native-resolution-private.png')
print(json.dumps(report,indent=2))
