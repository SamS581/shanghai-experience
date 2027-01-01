"""Reproduce the *private* streetscape controls from owner-authorized recovery zips.
No raw photos are exported. Source geometry/derived controls remain private.
"""
from pathlib import Path
import argparse,zipfile,json,io,hashlib
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--archives',type=Path,default=Path('private/old-control'));p.add_argument('--output',type=Path,default=Path('private/v4-sources/street-controls.json'));a=p.parse_args()
def find(archive, suffix):
 z=zipfile.ZipFile(a.archives/archive)
 files=[x for x in z.namelist() if x.endswith(suffix)]
 assert len(files)==1,files
 return z.read(files[0])
def j(archive,suffix):return json.loads(find(archive,suffix))
f561='Bund-recovery-561-private.zip';f592='Bund-recovery-592-private.zip';f555='Bund-CP555-canopy-road-private.zip';f559='Bund-recovery-559-private.zip'
trees=[]
for r in j(f561,'street-inner-trees-758/tree-row-fit-private.json')['rows']:
 trees.append(dict(group='central',center=r['centerXYZ'],h=r['heightM'],radius=r['canopyRadiusM'],cameraSupport=min(r['lowIndependentCameras'],r['upperIndependentCameras'])))
for r in j(f592,'ornamental-centers-879-public.json')['rows']:
 trees.append(dict(group='southern',center=[r['centerXZ'][0],r['groundEstimateY'],r['centerXZ'][1]],h=r['modeledHeightM'],radius=r['modeledCrownRadiusM'],cameraSupport=r['medianIndependentCameras']))
# 3 of 6 old trunk triangulations were accepted for further validation.
# Only these become tree centers; the first three failed checks.
for r in j(f561,'triangulated-trunk-757-private.json'):
 if r['acceptedForFurtherValidation']:
  trees.append(dict(group='central-conditional',center=r['baseWorldM'],h=7.1,radius=2.3,cameraSupport=len(r['trainingObservations']),errorPx=r['maxErrorPx']))
road=j(f555,'existing-road-720-private.json')['roadFaces']
roadRows={}
for f in road:
 for e,y,s in f['vertsWorldM']:roadRows.setdefault(s,[]).append((e,y))
roadRows=[[s,min(x[0] for x in v),max(x[0] for x in v),float(np.mean([x[1] for x in v]))] for s,v in sorted(roadRows.items())]
profile=np.load(io.BytesIO(find(f561,'rear-guard-profile-760-private.npz')))['profile']
cover=np.load(io.BytesIO(find(f561,'low-cover-756-private.npz')))['rows']
# Ground origin central deck per actual fitted planter/guard profile. Southern
# deck height estimated from two registered camera heights (eye 1.65m), not surveyed.
camera=j(f592,'south-plaza-trees-882-actual/cases-private.json')
seat=np.load(io.BytesIO(find(f559,'seat-profile-748-private.npz')))['profile']
width=np.load(io.BytesIO(find(f561,'bed-width-756-private.npz')))['width']
shrubs=j(f559,'central-garden-747/row-750-private.json')['rows']
lamps=j(f559,'street-lights-755/anchors-private.json')['rows'][:3]
result=dict(seatProfile=np.round(seat,5).tolist(),bedWidth=np.round(width,5).tolist(),shrubs=shrubs,lamps=lamps,sourceArchives={f:hashlib.sha256((a.archives/f).read_bytes()).hexdigest() for f in [f561,f592,f555,f559]},trees=trees,roadRows=roadRows,centralGuard=np.round(profile,5).tolist(),coverCells=np.round(cover,5).tolist(),southCamera=[c['C'] for c in camera],limits='Road prior mapped reconstruction not surveyed. Central guard elevations measured; south camera height assumes 1.65m. Tree positions and extents are conditional source support, not exact trunks, species or branch structures.')
a.output.write_text(json.dumps(result,separators=(',',':')))
print(len(trees),len(roadRows),len(profile),len(cover))
