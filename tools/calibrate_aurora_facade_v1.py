"""Private source measurement: local repeated facade band duty, not camera triangulation or albedo."""
import argparse,hashlib,json
from pathlib import Path
import numpy as np
from PIL import Image,ImageOps,ImageDraw
from scipy.signal import find_peaks
p=argparse.ArgumentParser()
for n in ['refs','native','out']:p.add_argument('--'+n,required=True,type=Path)
a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
N=json.loads(a.native.read_text());assert N['sourceTriangles']==14 and abs(N['arcLengthM']-57.6438834562794)<1e-8
files=[
 ("Aurora_Plaza.jpg","Baycrest; CC BY-SA 2.5","https://commons.wikimedia.org/wiki/File:Aurora_Plaza.jpg","train-local-band",600,900,[282,298,258,765],[16,22]),
 ("Aurora_Plaza_Shanghai_20051010.jpg","Shizhao; CC BY-SA 3.0","https://commons.wikimedia.org/wiki/File:Aurora_Plaza_Shanghai_20051010.jpg","independent-local-band",675,900,[337,358,223,493],[19,27]),
 ("Aurora_Plaza_on_2022-07-16.jpg","北纬的星空; CC BY-SA 4.0","https://commons.wikimedia.org/wiki/File:Aurora_Plaza_on_2022-07-16.jpg","night-media-local",675,900,[200,240,302,618],[3.8,7])]
rows=[]
for fn,author,url,role,w,h,rect,span in files:
 f=a.refs/fn;im=ImageOps.exif_transpose(Image.open(f).convert('RGB'));I=np.array(im).astype(float);sx,sy=I.shape[1]/w,I.shape[0]/h;x0,x1,y0,y1=rect;Z=I[int(y0*sy):int(y1*sy),int(x0*sx):int(x1*sx)];night=role.startswith('night')
 g=np.mean(Z[:,:,2],axis=1) if night else np.median(Z[:,:,2]-(Z[:,:,0]+Z[:,:,1])*.5,axis=1)
 peaks,_=find_peaks(g,prominence=25 if night else 8,distance=(4 if night else 11)*sy);samples=[]
 for j in range(1,len(peaks)-1):
  k=peaks[j];pa,pb=(k-peaks[j-1])/sy,(peaks[j+1]-k)/sy
  if not(span[0]<=pa<=span[1] and span[0]<=pb<=span[1]):continue
  l,r=round((peaks[j-1]+k)*.5),round((peaks[j+1]+k)*.5);z=np.percentile(g[l:r],20) if night else np.median(g[l:r]);mid=(g[k]+z)*.5;c,d=k,k
  while c>l and g[c-1]>mid:c-=1
  while d<r-1 and g[d+1]>mid:d+=1
  samples.append({'centerYPreviewPx':float(y0+k/sy),'periodPreviewPx':float((pa+pb)*.5),'fractionFWHM':float((d-c+1)/((peaks[j+1]-peaks[j-1])*.5)),'stripeRGB':np.median(Z[k],axis=0).tolist(),'fieldRGB':np.median(Z[l],axis=0).tolist()})
 def med(k):return np.median([s[k] for s in samples],axis=0).tolist()
 r={'name':fn,'source':url,'authorLicense':author,'sha256':hashlib.sha256(f.read_bytes()).hexdigest(),'byteSize':f.stat().st_size,'role':role,'previewWH':[w,h],'stripXYXY':rect,'peakCount':len(peaks),'acceptedAdjacentBandCount':len(samples),'medianPeriodPreviewPx':med('periodPreviewPx'),'medianStripeDutyFWHM':med('fractionFWHM'),'stripeRGB':med('stripeRGB'),'fieldRGB':med('fieldRGB'),'samples':samples};rows.append(r)
 v=im.resize((w,h));dr=ImageDraw.Draw(v);dr.rectangle((x0,y0,x1,y1),outline='yellow',width=1)
 for q in samples:
  yy=q['centerYPreviewPx'];dr.line((x0-18,yy,x1+18,yy),fill='cyan',width=1)
 v.save(a.out/(fn+'.bands-private.jpg'),quality=92)
# Train and independent source duty agreeing within 3 percentage points.
assert rows[0]['acceptedAdjacentBandCount']>=20 and rows[1]['acceptedAdjacentBandCount']>=8 and abs(rows[0]['medianStripeDutyFWHM']-rows[1]['medianStripeDutyFWHM'])<.03
assert rows[2]['peakCount']>=60 and rows[2]['acceptedAdjacentBandCount']>=55
F=158.2/36
# Actual 2019 roof center near y62 and stone podium upper y782. Ground obscured.
# Approximate 14.5m to146m band center range, consistent with nominal occupied floor pitch.
# Physical glass width is based on observed independent central pane spacing, not an engineering schedule.
report={'status':'local source pattern qualified; native exact alignment; whole-building geolocation and BRDF not newly surveyed','sourceNativeSHA256':N['sourceSHA256'],'nativeScopeSHA256':N['nativeScopeSHA256'],'sources':rows,'primary':{'CVU':'https://www.skyscrapercenter.com/shanghai/aurora-plaza-pudong/2145','heightM':185,'occupiedTopM':158.2,'floorsAboveGround':37,'contractor':'https://www.hkexnews.hk/listedco/listconews/sehk/2011/0420/ltn20110420049.pdf#page=152','mediaFloors':[19,33],'mediaAreaM2GreaterThan':3000,'construction':'structural-silicone unitized curtain wall'},'authoredInferred':{'floorPitchM':F,'blueBandDuty':rows[0]['medianStripeDutyFWHM'],'mainBandLowestCenterM':14.5,'mainBandHighestCenterM':14.5+30*F,'paneWidthM':1.68,'roofMechanicalBandRangeM':[146,160],'crownBaseM':160,'mediaRangeM':[18*F,33*F],'mediaLineCount':rows[2]['peakCount'],'mediaLinePitchM':15*F/rows[2]['peakCount'],'mediaDuty':rows[2]['medianStripeDutyFWHM'],'mediaArcMarginEachFraction':.035},'rights':'All photos private reference only; measurement values and independently authored material/geometry only, no source image pixels in runtime.'}
(a.out/'aurora-facade-profile-v1.json').write_text(json.dumps(report,indent=2)+'\n');print(json.dumps({k:v for k,v in report.items() if k!='sources'},indent=2));print([(r['name'],r['peakCount'],r['acceptedAdjacentBandCount'],r['medianStripeDutyFWHM']) for r in rows])
