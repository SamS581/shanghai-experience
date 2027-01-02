"""Separate actual physical raw Cycles transport vs source and PHB1.
Not photo matching or a claim that role-corresponding pixels represent
identical physical material in earlier geometry.
"""
import argparse,json,hashlib
from pathlib import Path
import numpy as np
import OpenEXR
from PIL import Image,ImageDraw
from scipy.ndimage import binary_erosion
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--phb1',type=Path,required=True);ap.add_argument('--phb2',type=Path,required=True);ap.add_argument('--visibility',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
report={'scope':'actual same camera and physical source fixtures raw multilayer Cycles; relative authored units, not photometric/photo accuracy or full route visual proof','sources':{},'roleDiagnostics':{}}
w=np.array([.2126,.7152,.0722]);data={}
for label,directory in [('original',a.source),('phb1',a.phb1),('phb2',a.phb2)]:
 p=directory/'mid195.exr';h=sha(p)
 if label=='original':assert h=='f77c88d00cf8ef6c4144bc18e8cd2450a06769f50d85d2ef6d044dc18943f2a5'
 if label=='phb1':assert h=='b36cf57fc33329ac22bd5838d5233eff4cbb812287cf6dea874691ceecdb1eb7'
 if label=='phb2':assert h==next(z['sha256'] for z in json.loads((directory/'render-settings-report.json').read_text())['artifacts'] if z['filename']=='mid195.exr')
 x=OpenEXR.File(str(p),separate_channels=True).channels()
 def rgb(role):return np.stack([x['ViewLayer.'+role+'.'+c].pixels for c in 'RGB'],axis=-1).astype(np.float64)
 color=rgb('Combined');diffdirect=rgb('DiffCol')*rgb('DiffDir');diffindirect=rgb('DiffCol')*rgb('DiffInd');gloss=rgb('GlossCol')*(rgb('GlossDir')+rgb('GlossInd'));emit=rgb('Emit');env=rgb('Env')
 d={'combined':color,'diffuseDirect':diffdirect,'diffuseIndirect':diffindirect,'glossy':gloss,'emission':emit,'environment':env,'diffuseColor':rgb('DiffCol'),'depth':x['ViewLayer.Depth.Z'].pixels}
 assert color.shape==(410,640,3) and np.isfinite(color).all()
 resid=np.abs((diffdirect+diffindirect+gloss+emit+env-color)@w)
 report['sources'][label]={'rawEXRSHA256':h,'recombinedLuminanceMaxAbsResidual':float(resid.max()),'recombinedLuminanceMAE':float(resid.mean())}
 data[label]=d
native=np.load(a.visibility);role=native['roles'];z=data['phb2']['depth'];physical=(role>=0)&(z<399.)&np.isfinite(z)
depth_errors={k:np.abs(native[k][physical]-z[physical]) for k in ['depthRayM','depthForwardM']}
best=min(depth_errors,key=lambda k:float(np.median(depth_errors[k])))
report['visibility']={'sha256':sha(a.visibility),'depthConvention':best,'depthErrorsM':{k:np.percentile(v,[50,90,95,99]).tolist() for k,v in depth_errors.items()},'depthGateM':.07,'erodePixels':1,'note':'Center-ray native role, not exact coverage of stochastic Cycles samples; excludes depth mismatch and one-pixel role boundaries.'}
valid=physical&(np.abs(native[best]-z)<.07)
# One-pixel erosion only on role continuity, not arbitrary image brightness.
def summarize(m):
 out={}
 for name,d in data.items():
  values=d['combined'][m];y=values@w;components={k:float((v[m]@w).mean()) for k,v in d.items() if k not in ['combined','diffuseColor','depth']}
  out[name]={'linearYMean':float(y.mean()),'linearYMedian':float(np.median(y)),'linearYP95':float(np.percentile(y,95)),'aggregateColorRtoG':float(values[:,0].sum()/max(1e-12,values[:,1].sum())),'diffuseAlbedoMeanRGB':d['diffuseColor'][m].mean(axis=0).tolist(),'componentMeanY':components,'componentFractionsOfCombinedY':{k:v/max(1e-12,float(y.mean())) for k,v in components.items()}}
 return {'pixels':int(m.sum()),'relativeSourceToPHB2MeanY':out['phb2']['linearYMean']/max(1e-12,out['original']['linearYMean']),'relativePHB1ToPHB2MeanY':out['phb2']['linearYMean']/max(1e-12,out['phb1']['linearYMean']),'frames':out}
for key,name in [(1,'new-clay'),(2,'new-ceramic'),(3,'new-frame')]:
 mask=binary_erosion(role==key,structure=np.ones((3,3),bool))&valid
 report['roleDiagnostics'][name]=summarize(mask) if mask.any() else {'pixels':0}
dep0=data['original']['depth'];dep1=data['phb1']['depth'];same=(role==0)&valid&(dep0<399)&(dep1<399)&(np.abs(dep0-z)<.01)&(np.abs(dep1-z)<.01);same=binary_erosion(same)
report['roleDiagnostics']['stable-source-depth']=summarize(same)
report['scopeCaveat']='Pixel roles in the candidate only; earlier images correspond to the same eye rays, not guaranteed same geometry. Mean and pass fractions are diagnostics; raw Monte Carlo noise and source assumptions remain.'
(a.out/'phb2-transport-diagnostic.json').write_text(json.dumps(report,indent=2))
# Raw comparison, all displays exact same AgX/EV; crop is not resized independently.
images=[Image.open(d/'mid195.png').convert('RGB') for d in [a.source,a.phb1,a.phb2]]
im=Image.new('RGB',(640*3,410+32),'#181c24');draw=ImageDraw.Draw(im)
for i,(img,label) in enumerate(zip(images,['Original source physical scene','PHB1 single-bay source geometry','PHB2 continuous regular geometry'])):
 im.paste(img,(i*640,32));draw.text((i*640+8,8),label,fill='white')
im.save(a.out/'PHB2-Cycles-raw-matched-comparison.jpg',quality=95)
# Role mask plate for reproducible interpretation, not a radiance image.
cols=np.array([[25,29,37],[104,110,114],[172,90,57],[225,211,167],[106,71,51]],dtype=np.uint8)
img=cols[role+1].copy();img[~valid&(role>=0)]=[30,30,30];Image.fromarray(img).save(a.out/'PHB2-native-role-mask.png')
print(json.dumps({'visibility':report['visibility'],'roles':{k:{'pixels':v['pixels'],'originalToPHB2Y':v.get('relativeSourceToPHB2MeanY'),'PHB1ToPHB2Y':v.get('relativePHB1ToPHB2MeanY')} for k,v in report['roleDiagnostics'].items()}},indent=2))
