"""Create private source-specific emissive charts from CC0 #2.
Actual native material visibility from WebGL (depth-tested) intersects hand-
bounded visible regions of the reference. Source pose is conditional, not a
survey: do not infer missing views, project sky, or assign foreground pixels to
a different building. Alpha is feathered only in the supported interior.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import map_coordinates,distance_transform_edt
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--view',type=int,choices=[2,3],default=2);ap.add_argument('--coverage',type=Path,required=True);ap.add_argument('--camera',type=Path,required=True);ap.add_argument('--output',type=Path,required=True);a=ap.parse_args()
assert hashlib.sha256(a.source.read_bytes()).hexdigest()=={2:'8f8e3f708113c9de77c909881994006e72e2b38debd144df6be52904c4e9aa51',3:'5b4b23998d64c376d7f5fa9645acfe158ba29ca8d43bf10e928f6ba634e6e5ef'}[a.view]
im=Image.open(a.source).convert('RGB');raw=np.array(Image.open(a.coverage).convert('RGB'));cam=json.loads(a.camera.read_text());w,h=cam['width'],cam['height'];assert raw.shape[:2]==(h,w)
# Exact prior camera model uses single radial coefficient. Invert it at each
# photo pixel to sample the undistorted depth-tested WebGL material ID mask.
yy,xx=np.mgrid[:h,:w];cx,cy=cam['centre'];f=cam['focal'];k=cam['radialUnapplied'];xd=(xx-cx)/f;yd=(yy-cy)/f;xu=xd.copy();yu=yd.copy()
for i in range(7):
 t=1+k*(xu*xu+yu*yu);xu=xd/t;yu=yd/t
ids=np.where((raw[:,:,1]==0)&(raw[:,:,2]==0)&(raw[:,:,0]<=8),raw[:,:,0],0)
ids=map_coordinates(ids,[yu*f+cy,xu*f+cx],order=0,mode='constant',cval=0)
# Bounds chosen in 1200px reference. Group 4 only upper tower, not the
# Convention Centre below (newer separate physical spheres). Group 5 IFC
# two roofs/facades separately; include unoccluded area above mall.
groups=[
 ('Ping An finance dome and west facade',[(457,452),(476,446),(477,429),(487,416),(498,407),(508,410),(521,425),(528,441),(536,511),(456,509)]),
 ('BOC rounded tower upper facade',[(599,415),(614,406),(625,404),(632,411),(626,440),(625,484),(619,509),(596,507)]),
 ('BOCOM sloping west facade',[(533,437),(551,427),(563,416),(565,443),(555,474),(562,492),(561,504),(532,505),(531,466)]),
 ('North tower upper glass and roof',[(97,424),(105,410),(118,403),(130,411),(143,426),(142,476),(81,482),(86,450)]),
 ('IFC twin distinct upper glass',[
   [(720,356),(740,349),(763,354),(777,369),(783,428),(774,434),(719,430)],
   [(788,350),(809,337),(834,336),(845,353),(852,440),(797,444),(788,424)]
 ]),
 ('Shanghai Tower upper lighting',[(962,190),(980,182),(995,184),(1001,204),(1005,248),(1010,282),(1024,326),(1035,365),(993,375),(981,326),(970,277),(965,235)]),
 ('SWFC aperture and upper illuminated facade',[(858,311),(905,303),(909,334),(913,375),(888,381),(876,350),(857,350)]),
 ('Jin Mao illuminated crown',[(851,349),(858,337),(864,334),(871,345),(884,355),(886,382),(850,383)])
]
if a.view==3:
 # Second source is a different lens/exposure and variable tower LED program.
 # Only stable occupied warm/gold IFC/Ping An, not alternate Shanghai Tower
 # animation or weak/misaligned BOCOM, north or BOC identity.
 groups=[
 ('Ping An finance dome and north facade',[(600,441),(613,434),(618,411),(630,401),(641,401),(655,411),(660,434),(672,440),(676,555),(600,558)]),
 ('BOC rounded tower upper facade',[]),
 ('BOCOM sloping west facade',[]),
 ('North tower upper glass and roof',[]),
 ('IFC upper north glass',[(756,410),(774,397),(793,399),(802,415),(812,550),(798,564),(763,559)]),
 ('Shanghai Tower upper lighting',[]),
 ('SWFC aperture and upper illuminated facade',[]),
 ('Jin Mao illuminated crown',[])
 ]
W,H=512,1024;P=8;atlas=Image.new('RGBA',(4*W,2*H));meta={'source':f'CC0 source {a.view}; DvTor8303; 2026-04-17; conditional pose', 'sourceSHA256':hashlib.sha256(a.source.read_bytes()).hexdigest(),'camera':cam,'tile':[W,H],'grid':[4,2],'padding':P,'groups':[]}
overlay=im.resize((w,h)).convert('RGBA')
truth=np.array(overlay);colors=[(255,215,0),(0,255,255),(255,0,255),(255,128,20),(125,255,125),(70,140,255),(255,255,255),(180,140,255)]
for i,(name,poly) in enumerate(groups,1):
 if not poly:
  meta['groups'].append({'id':i,'name':name,'boundingXYXY':[0,0,1,1],'handRegionPixels':0,'visibleNativeSupportPixels':0,'fullyOpaquePixels':0,'supportRatio':0,'polygons':[]});continue
 if isinstance(poly[0][0],int):poly=[poly]
 pm=Image.new('L',(w,h));d=ImageDraw.Draw(pm)
 for q in poly:d.polygon(q,fill=255)
 known=(np.asarray(pm)>0);visible=(ids==i);support=known&visible
 # 2px smooth feather only inside intersection; no extrapolating pixels.
 alpha=np.minimum(distance_transform_edt(support)/2.5,1.0)*255
 alpha=alpha.astype('uint8')
 coords=np.argwhere(known);y0,x0=coords.min(0);y1,x1=coords.max(0)+1
 x0=int(max(0,x0-2));y0=int(max(0,y0-2));x1=int(min(w,x1+2));y1=int(min(h,y1+2))
 # RGB resampled from high-res original; alpha derived at source diagnostic pixels.
 box=tuple(round(q*im.width/w) for q in (x0,y0,x1,y1))
 rgb=im.crop(box).resize((W-2*P,H-2*P),Image.Resampling.LANCZOS)
 mask=Image.fromarray(alpha).crop((x0,y0,x1,y1)).resize(rgb.size,Image.Resampling.BILINEAR)
 rgb.putalpha(mask);tile=np.pad(np.asarray(rgb),((P,P),(P,P),(0,0)),mode='edge');atlas.paste(Image.fromarray(tile),(((i-1)%4)*W,((i-1)//4)*H))
 g={'id':i,'name':name,'boundingXYXY':[x0,y0,x1,y1],'handRegionPixels':int(known.sum()),'visibleNativeSupportPixels':int(support.sum()),'fullyOpaquePixels':int((alpha==255).sum()),'supportRatio':float(support.sum()/known.sum()),'polygons':poly}
 meta['groups'].append(g);print(name,g['visibleNativeSupportPixels'],round(g['supportRatio'],3))
 use=support;truth[use,:3]=(truth[use,:3]*.58+np.array(colors[i-1])*.42).astype('uint8')
a.output.parent.mkdir(exist_ok=True,parents=True);atlas.save(a.output,lossless=False,quality=95,method=6)
a.output.with_suffix('.json').write_text(json.dumps(meta,indent=2)+'\n')
Image.fromarray(truth).convert('RGB').save(a.output.with_name(a.output.stem+'-source-support.jpg'),quality=94)
