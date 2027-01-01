"""Reconstruct source-disjoint day anchors from exact original measured private record.
Never use the 20260417 day photograph/color gain, which stays comparison-only.
Night source1 retained; no claim of independent night camera calibration."""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--record',type=Path,required=True);p.add_argument('--v92',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--summary',type=Path,required=True);a=p.parse_args()
full=json.loads(a.record.read_text());old=json.loads(a.v92.read_text());summary=old['summary']
assert summary['sourceEmbeddedDaySHA256']=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2'
assert len(full['edges'])==len(old['edges'])==41
panes=[(e['edge'],j,i,c) for e in full['edges'] for j,row in enumerate(e['rows']) for i,c in enumerate(row)]
G=np.median([q['day']['rgb'] for _,_,_,q in panes if q['day']],axis=0)
C=np.median([e['crownDay']['rgb'] for e in full['edges'] if e['crownDay']],axis=0)
assert len(panes)==2744
measurements=0;spandrels=0
for e,j,i,c in panes:
 oldCell=old['edges'][e]['rows'][j][i]
 assert bool(c['day'])==bool(oldCell[3]) and bool(c['spandrel'])==bool(oldCell[4])
 if c['day']:
  rgb=np.array(c['day']['rgb']);measurements+=1
 else:
  local=[q['day']['rgb'] for ee,jj,ii,q in panes if q['day'] and ee==e and abs(jj-j)<=2]
  if len(local)<2:local=[q['day']['rgb'] for ee,jj,ii,q in panes if q['day'] and abs(jj-j)<=1]
  rgb=np.median(local,axis=0) if local else G
 if c['spandrel']:
  s=np.array(c['spandrel']['rgb']);spandrels+=1
 else:s=rgb*.95
 # Retain exact observed, unmapped adjacent source color rather than tune contrast to heldout.
 oldCell[0]=np.rint(np.clip(rgb,0,255)).astype(int).tolist()
 oldCell[1]=np.rint(np.clip(s,0,255)).astype(int).tolist()
for e in full['edges']:
 old['edges'][e['edge']]['crownTarget']=np.rint(e['crownDay']['rgb'] if e['crownDay'] else C).astype(int).tolist()
assert (measurements,spandrels)==(494,518)
summary.update({'schema':'mirae-hybrid-v93-source-disjoint','rawDayCalibrationOnly':True,'sourceDayTargetMedianRGB':np.rint(G).astype(int).tolist(),'globalDayGain':[1,1,1],'priorPrivateSHA256':hashlib.sha256(a.v92.read_bytes()).hexdigest(),'privateMeasurementRecordSHA256':hashlib.sha256(a.record.read_bytes()).hexdigest(),'validationDaySourceExcludedSHA256':'e42bd635f209f143c0f0d1e8cf6a9ea0d9f219a87b5614733f74a18fca7d53eb','limitations':'Exact native original day RGB, no DvTor day global gain. Hidden sides source priors; night source1 regional statistics retained, not independently calibrated. Reference atmospheric path is mapped proxy, not surveyed source camera.'})
a.out.write_text(json.dumps(old,separators=(',',':')));a.summary.write_text(json.dumps(summary,indent=2))
print({k:summary[k] for k in ['schema','sourceDayTargetMedianRGB','globalDayGain','observedDayPaneColors','observedDaySpandrelColors','observedDayCrownEdges','privateMeasurementRecordSHA256']})
