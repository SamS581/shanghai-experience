"""Non-registration diagnostic only. Source sky luminance exposure bracket
and source-native sparse role distributions at actual matched camera.
Never infer physical photometry or claim pixel similarity to N14.
"""
from pathlib import Path
import argparse,json,hashlib
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser();ap.add_argument('--n14',type=Path,required=True);ap.add_argument('--sky',type=Path,required=True);ap.add_argument('--native-mask',type=Path,required=True);ap.add_argument('--baseline',type=Path,required=True);ap.add_argument('--cycles',type=Path,required=True);ap.add_argument('--cycles-ev0',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
lin=lambda z:np.where(z<.04045,z/12.92,((z+.055)/1.055)**2.4)
def stats(z):
 return {'sRGBMedian':np.median(z.reshape(-1,3),axis=0).tolist(),'displayLinearYP10P50P90':np.percentile((lin(z)@np.array([.2126,.7152,.0722])).ravel(),[10,50,90]).tolist()}
def load(p):return np.asarray(Image.open(p).convert('RGB')).astype(np.float64)/255
assert sha(a.n14)=='5d08988bf74759bf6ba4049f18b77bbee3bb7413f2593cce14f614e82c59f8d6'
z=load(a.n14);assert z.shape[:2]==(1366,2048)
box=[1297,228,1548,455];x,y,X,Y=box;target=stats(z[y:Y,x:X]);ref=target['displayLinearYP10P50P90'][1]
rows={};ev=[]
for elev in [20,30,40]:
 for exposure in [0,1,2,3]:
  f=a.sky/f'e{elev}-ev{exposure}.png';q=stats(load(f)[16:48,16:48]);q['sha256']=sha(f);rows[f.name]=q
 y2=rows[f'e{elev}-ev2.png']['displayLinearYP10P50P90'][1];y3=rows[f'e{elev}-ev3.png']['displayLinearYP10P50P90'][1];ev.append(2+(ref-y2)/(y3-y2))
mask=json.loads(a.native_mask.read_text());assert sha(a.baseline)==mask['summary']['rootFrameSha'];hits=mask['hits'];regions={}
for f in [a.baseline,a.cycles_ev0,a.cycles]:
 z=load(f);assert z.shape[:2]==(410,640);s={}
 for role in ['cream','red','trim','fascia']:
  subset=[x['xy'] for x in hits if (x['role']==role and role!='fascia' or role=='fascia' and x['fasciaWeight']>.5) and x['xy'][0]>145 and x['xy'][1]>3]
  # Robust role medians over exact sparse role coordinates, omit big foreground post
  # in web x<145; other unknown occluders remain. No image error gate.
  v=np.stack([z[y,x] for x,y in subset]);s[role]={'sparseNativeRoleSamples':len(v),**stats(v)}
 regions[str(f.name)+'-'+sha(f)[:8]]=s
out={'sourceN14RawSHA256':sha(a.n14),'skyCropXYXY':box,'sourceSky':target,'skyWorldRelativeStrength':1/.45,'skyRenderBrackets':rows,'estimatedEVBracket':ev,'selectedRoundedEV':round(float(np.median(ev)),1),'roleDistributions':regions,'limits':'Uncalibrated source photo weather, exposure and sky direction; display-linear luminance only, not absolute radiance or true chroma/photometric calibration. Sparse native role support estimates omit large root foreground post (x<=145), but not other occluders. Different tone mapping and physical light means these are diagnostic role distributions, not quantitative quality gates.'}
a.out.write_text(json.dumps(out,indent=2));print(json.dumps(out,indent=2))
