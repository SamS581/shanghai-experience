"""Private source-backed model-clearance and optional-feature locality audit.
This is a diagnostic camera/seat boundary check, never a full route collision test.
"""
import json,argparse
from pathlib import Path
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--proofs',type=Path,default=Path('private/v4-proofs'));p.add_argument('--controls',type=Path,default=Path('private/v4-sources/street-controls.json'));args=p.parse_args()
d=json.loads(args.controls.read_text());R=np.array(json.loads(Path('reference/bund-heritage-road-v3.json').read_text())['rows']);S=np.array(sorted([[t['center'][2],t['center'][0]+t['radius']+2] for t in d['trees'] if t['group']=='southern']));G=np.array(d['centralGuard']);Q=np.array(d['seatProfile'])
def edge(r):
 s=r[0];orig=r[3];shore=r[4];w=max(0,min((s+45)/14,(86-s)/14,1),min((s-148)/13,(290-s)/13,1));new=orig
 if -10<=s<=76:new=np.interp(s,G[:,0],G[:,1])-.18
 if 150<=s<=281:new=min(shore-3.8,max(orig,max(S[:,1]-.30*np.abs(S[:,0]-s))))
 return orig+(new-orig)*w
edges=np.array([edge(r) for r in R]);cases=[]
for name,e,s in [('central0',9.4,7),('central1',7.4,12),('southern0',45.4,194),('southern1-legacy',43.2,199.2),('southern1-corrected',46.4,199.2)]:
 w=np.interp(s,R[:,0],edges);east=np.interp(s,R[:,0],R[:,4]);obs=max(w,np.interp(s,Q[:,0],Q[:,1])) if -10<=s<=76 else w+.36 if 164<=s<=261 else w;mar=min(e-w,east-e);foot=min(e-obs,east-e)
 cases.append({'name':name,'eastM':e,'southM':s,'edgeMarginM':float(mar),'seatCorrectedMarginM':float(foot),'validProvisional':bool(foot>=.6)})
assert [x['validProvisional'] for x in cases]==[True,True,True,False,True]
a=np.array(Image.open(args.proofs/'streetsouth-0-v6.png').convert('RGB')).astype('int16');b=np.array(Image.open(args.proofs/'streetsouth-0-v6-no-installation.png').convert('RGB')).astype('int16')
diff=np.abs(a-b).max(2);ys,xs=np.where(diff>8);locality={'changedPixelsOver8':len(xs),'totalPixels':int(diff.size),'fractionPct':100*len(xs)/diff.size,'bboxXYXY':[int(xs.min()),int(ys.min()),int(xs.max()),int(ys.max())],'upper400RowsExact':bool(np.array_equal(a[:400],b[:400]))}
assert locality['upper400RowsExact'] and locality['fractionPct']<10
out={'limits':'Only same-frame difference and provisional model edge/seat clearance, not source photo error or real-world route/collision validation. Legacy southern translated pose is rejected; all four final poses valid against modeled boundary.','cases':cases,'installationAblation':locality}
(args.proofs/'v6-clearance-locality-audit.json').write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
