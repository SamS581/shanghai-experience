"""Reference-only evidence (no source pixels shipped). Deterministic stripe/rail
projection and photometric relationships. Inputs are exact locally observed files;
this script does not fetch or distribute photographs. Photos may be uncalibrated.
"""
import argparse, hashlib, json, math, random
from pathlib import Path
from statistics import median

MAP_RATIO=1.248 # ST1 frontal photograph, not measured metres
SOURCES={
 'st1-859':{'size':[1024,683],'sha256':'ebb4ed0d951b861c006313a91311f97b697ac10176e1e5b339e2053417641dea','map':[[326,230],[688,227],[689,519],[326,519]],'rails':[[[89,268],[253,397]],[[757,411],[897,306]]]},
 'whb24-07':{'size':[1707,1280],'sha256':'2d348dfcd771ffe2e03c75e3018811f4536a0e8f33b9a9e93981a170861fac5b','map':[[133,503],[385,510],[398,655],[153,671]],'rails':[[[56,562],[136,604]],[[426,590],[493,541]]]},
 'whb24-06':{'size':[1707,1280],'sha256':'9b9028fc2c6d40f81c54a028f1a2edcaa0c323559b9773108872bac566a58102','thumb':[840,630],'patches':{'ceiling':[[284,39,338,62],[390,112,426,132]],'wall':[[797,173,827,204]],'floor':[[405,487,480,544],[230,564,280,614]],'redDisplay':[[31,361,47,411],[431,328,442,360]],'silverInset':[[90,371,170,395],[235,368,303,385]],'whiteSeat':[[696,467,747,510]]}},
 'whb24-05':{'size':[1707,1280],'sha256':'9dca4b6865b45b66b6c1506593e976114b34ad4c4a58240db99b8e67557b5ab7','thumb':[840,630],'patches':{'roofCrossBeam':[[174,128,305,150],[561,127,671,146]],'roofGlassDark':[[263,16,372,45],[520,15,610,44]],'windowPerimeter':[[40,182,105,203],[710,192,775,213]],'floor':[[351,457,410,517],[451,538,510,594]],'orangeUpholstery':[[163,347,217,362],[644,354,697,366]],'whiteSeat':[[157,402,214,419],[674,425,714,441]]}},
 'above-08':{'size':[1672,941],'sha256':'af482e4ddcadf6febb719af71a6478f3a19fa29e5aa1f20215fab3fa70ca1adc','thumb':[840,473],'patches':{'roofCrossBeam':[[472,133,518,153],[607,288,647,310]],'roofGlassSky':[[74,53,128,88],[638,207,696,227]],'windowPerimeter':[[206,290,258,307],[334,323,390,340]],'rubberGasket':[[240,411,264,415]]}},
 'above-09':{'size':[1672,941],'sha256':'6f3af42259fce800c7e0b1f050ca8cb7275bf36c401d62591f084d5aa3e352a4','thumb':[840,473],'patches':{'neutralUpholstery':[[235,135,290,169],[327,137,374,171]],'whiteSeat':[[223,334,272,362],[322,318,367,344]],'floor':[[503,372,574,409],[670,348,731,376]],'greenSeatBand':[[425,311,440,331],[772,288,795,306]],'greenWindowSeat':[[628,177,683,194]]}},
 'labour26-03':{'size':[1707,1280],'sha256':'9bfc7acb6f9f19a30cccab6b4b0b6dc578dfe50a1e78b0d3a52016ed1157d96c'},
 'labour26-04':{'size':[1706,1280],'sha256':'040a39e5a04592e9427c8468cd0cfd5b941c2c3b65d5b694f1e3ea9fff423aa3'},
 'gov25-07':{'size':[600,355],'sha256':'422063c7f614025bfb39b46c27134eba647dad6a739aadf3b1f5395f6ec8ec34'},
 'jfd26-17':{'size':[1080,1920],'sha256':'df90f188fa3009623aa5e29bcdefb35e29d4f41b63ae3faf65c455b699c0d26a'},
 'jfd26-23':{'size':[1080,1609],'sha256':'11a99ae95e3dbbdd1cf4bfc02f4d800c097ab869955dc2da2181417bf479f2ff'}
}

def solve(a,b):
 a=[list(r)+[v] for r,v in zip(a,b)]; n=len(a)
 for i in range(n):
  pivot=max(range(i,n),key=lambda j:abs(a[j][i]));a[i],a[pivot]=a[pivot],a[i]
  d=a[i][i]
  if abs(d)<1e-12:raise ValueError('degenerate')
  a[i]=[x/d for x in a[i]]
  for j in range(n):
   if i!=j:
    q=a[j][i]; a[j]=[x-q*y for x,y in zip(a[j],a[i])]
 return [r[-1] for r in a]

def homography(points):
 a=[];b=[]
 for (x,y),(u,v) in zip(points,[(0,0),(MAP_RATIO,0),(MAP_RATIO,1),(0,1)]):
  a.extend([[x,y,1,0,0,0,-u*x,-u*y],[0,0,0,x,y,1,-v*x,-v*y]]);b.extend([u,v])
 return solve(a,b)+[1]

def warp(p,h):
 x,y=p;d=h[6]*x+h[7]*y+h[8];return [(h[0]*x+h[1]*y+h[2])/d,(h[3]*x+h[4]*y+h[5])/d]

def slopes(ds):
 h=homography(ds['map']);out=[]
 for rail in ds['rails']:
  a,b=[warp(p,h) for p in rail];out.append(abs((b[1]-a[1])/(b[0]-a[0])))
 return out

def percentile(data,p):
 data=sorted(data); return data[round((len(data)-1)*p)]

def geometry_report(samples=3000):
 rng=random.Random(24333)
 out={}
 for name in ['st1-859','whb24-07']:
  s=SOURCES[name]; values=[[],[]]
  for _ in range(samples):
   jitter=lambda p:[x+rng.uniform(-5,5) for x in p]
   ss={'map':[jitter(p) for p in s['map']], 'rails':[[jitter(p) for p in r] for r in s['rails']]}
   for i,x in enumerate(slopes(ss)):values[i].append(x)
  out[name]={'conditionalRectifiedSlope':slopes(s),'interval95':[ [percentile(a,.025),percentile(a,.975)] for a in values], 'intervalDefinition':'uniform independent +/-5px each manual map and rail ordinate; not total physical uncertainty'}
 return out

def srgb(c):
 c/=255;return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4

def material_report(folder):
 if folder is None:return {}
 from PIL import Image
 out={}
 for name,s in SOURCES.items():
  path=folder/(name+'.img')
  if not path.exists():raise FileNotFoundError(path)
  if hashlib.sha256(path.read_bytes()).hexdigest()!=s['sha256']:raise ValueError(f'{name}: source mismatch')
  im=Image.open(path).convert('RGB')
  if list(im.size)!=s['size']:raise ValueError('resolution mismatch')
  if 'patches' not in s:continue
  ratios=[im.width/s['thumb'][0],im.height/s['thumb'][1]]; row={}
  for tag,patches in s['patches'].items():
   px=[]
   for p in patches:
    r=[round(p[i]*ratios[i%2]) for i in range(4)];crop=im.crop(r);px.extend(crop.get_flattened_data() if hasattr(crop,'get_flattened_data') else crop.getdata())
   rgb=[median([x[i] for x in px]) for i in range(3)]
   y=median([.2126*srgb(r)+.7152*srgb(g)+.0722*srgb(b) for r,g,b in px]); row[tag]={'medianRgb':rgb,'medianLinearY':y,'sampleCount':len(px)}
  out[name]=row
 return out

if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('--image-directory',type=Path);args=p.parse_args()
 r={'sourceObservations':SOURCES,'geometry':geometry_report(),'materialImageRelationships':material_report(args.image_directory),'allowNativeRouteMutation':False,'limitations':['Map-plane rail rectification is conditional: rails are not demonstrated coplanar with the map; no exact camera, position, stair run/rise or upper landing observed.','Patch RGB is photographer-processed image appearance, not measured albedo, luminance, roughness or illumination.','No photo bytes, licensed artwork or identifiable people reproduced.']}
 # Deterministic evidence gate: both rails rise outward; independently
 # rectified slope agreement is robust enough to retain a conditional
 # transverse-flight hypothesis, not enough to cut a deck opening.
 a,b=[r['geometry'][name] for name in ['st1-859','whb24-07']]
 for i in range(2):
  assert abs(a['conditionalRectifiedSlope'][i]-b['conditionalRectifiedSlope'][i])<.05
  assert max(a['interval95'][i][0],b['interval95'][i][0])<min(a['interval95'][i][1],b['interval95'][i][1])
 assert r['allowNativeRouteMutation'] is False
 print(json.dumps(r,indent=2))
