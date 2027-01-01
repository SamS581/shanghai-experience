import json,numpy as np
from pathlib import Path
from PIL import Image,ImageDraw
from scipy.ndimage import binary_dilation
p=Path('private'); rows=json.load(open(p/'source/pose-split.json'))['views']; by={r['id']:r for r in rows}
# Manually traced outer envelope of dark-green overlapping T4/5 crowns only.
# Offscreen accepts unknown, never positive evidence. Other adjacent brown crowns are excluded.
fit={
'1148021491293071':[(178,144),(206,106),(244,101),(260,84),(307,68),(342,84),(369,64),(392,83),(414,115),(393,141),(411,168),(396,193),(408,222),(387,250),(391,278),(372,302),(353,330),(347,374),(311,409),(273,396),(239,368),(209,344),(187,319),(191,275),(171,250),(179,208),(169,180)],
'1656266088674759':[(238,150),(251,118),(292,92),(328,86),(359,69),(392,85),(418,76),(456,103),(470,132),(474,173),(501,195),(482,230),(481,268),(459,291),(446,329),(437,367),(416,402),(379,407),(337,390),(302,363),(275,335),(253,306),(225,269),(229,231),(227,194)],
'1923943142310508':[(390,158),(418,121),(452,109),(478,95),(504,75),(545,78),(571,70),(606,81),(635,99),(653,135),(668,165),(646,197),(661,232),(648,273),(621,304),(633,332),(608,354),(593,396),(553,428),(515,405),(480,394),(445,367),(412,340),(398,311),(376,278),(381,245),(377,212)],
'1711232787134265':[(559,176),(579,128),(618,110),(640,92),(674,77),(710,78),(746,65),(784,72),(816,91),(828,110),(853,105),(883,147),(886,178),(861,208),(882,239),(863,276),(846,311),(825,355),(786,386),(747,414),(709,395),(667,369),(626,341),(597,324),(572,292),(554,260),(540,221)],
'1813114223314332':[(747,177),(762,135),(796,120),(826,101),(860,87),(892,77),(927,80),(963,72),(995,84),(1000,86),(1000,391),(965,418),(926,401),(884,382),(844,357),(809,331),(780,306),(762,274),(743,239)],
'1665430238660150':[(871,182),(896,148),(922,116),(952,99),(980,110),(1000,84),(1000,386),(975,406),(945,394),(920,369),(896,333),(877,305),(861,270),(852,227)]}
W,H,f=1000,600,750.
def mask(poly):
 m=Image.new('1',(W,H));ImageDraw.Draw(m).polygon(poly,fill=1);return np.asarray(m)
def project(q,C):
 d=q-C;return np.stack([W/2-d[:,2]/(-d[:,0])*f,H/2-d[:,1]/(-d[:,0])*f],1)
step=.36
# source root e/s remain fixed; bounds generous for overlapping crown, not adopted as measurements
X,Y,Z=np.meshgrid(np.arange(-26,-12.1,step),np.arange(.2,14.01,step),np.arange(-9,8.1,step),indexing='ij');P=np.stack([X.ravel(),Y.ravel(),Z.ravel()],1);yes=np.zeros(len(P),int);obs=yes.copy()
for id,poly in fit.items():
 q=project(P,np.array(by[id]['pose']['cameraLocalM'])).round().astype(int);valid=(q[:,0]>=0)&(q[:,0]<W)&(q[:,1]>=0)&(q[:,1]<H);obs+=valid;m=mask(poly);yes[valid]+=m[q[valid,1],q[valid,0]]
# Require 4 source sightlines and fraction 0.83, permits small outline disagreement. No held-out input.
keep=(yes>=4)&(yes>=np.ceil(obs*.83));P=P[keep];print('occupied',len(P),'bounds',P.min(0),P.max(0),'percentiles',np.percentile(P,[5,50,95],axis=0))
# 3D occupancy grouped by 0.72m coarse bins, preserving all supported sectors. Compact runtime data.
B=np.round(P/.72).astype(int);keys,inv=np.unique(B,axis=0,return_inverse=True);counts=np.bincount(inv);sums=np.zeros((len(keys),3));np.add.at(sums,inv,P);centers=sums/counts[:,None]
# Freeze source fit result; independent reserved evaluation authored only after.
out={'method':'six fit-only manually traced evergreen union silhouettes, four+ support at 0.83 visible fit camera fraction; ambiguous T4/T5, coarse visual hull proxy not botanical truth','fitIds':list(fit),'stepM':step,'rawOccupied':len(P),'rawBounds':P.min(0).tolist()+P.max(0).tolist(),'cells':[[*np.round(q,3),int(n)] for q,n in zip(centers,counts)]};(p/'source'/'hero-hull.json').write_text(json.dumps(out,separators=(',',':')));(p/'source'/'fit-polygons.json').write_text(json.dumps(fit));np.save(p/'source'/'hero-hull-fit.npy',P)
