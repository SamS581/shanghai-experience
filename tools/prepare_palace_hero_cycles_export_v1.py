"""Rehydratable PHB1 patch to exact source-native PCF Cycles export.
No render or Blender process. Preserve unmodified source meshes/assets.
"""
import argparse,json,hashlib,copy,os
from pathlib import Path
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--hero',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();d=a.source.resolve();h=a.hero.resolve();o=a.out.resolve();o.mkdir(parents=True,exist_ok=True)
src=json.loads((d/'scene.json').read_text());q=json.loads((h/'audit.json').read_text());assert src['sourceRoot']=='a2e835baffa5b17f4d5d20556eae417d431e5f0c' and len(src['meshes'])==114 and sum(m['triangles'] for m in src['meshes'])==847383
for dirname in ['assets','geometry']:
 t=o/dirname
 if dirname=='assets' and not t.exists():t.symlink_to(d/dirname,target_is_directory=True)
 elif dirname=='geometry':t.mkdir(exist_ok=True);[(t/f.name).symlink_to(f) for f in (d/dirname).iterdir() if not (t/f.name).exists()]
def sha(path):return hashlib.sha256(path.read_bytes()).hexdigest()
def load(p):
 f=h/p['file'];assert sha(f)==p['sha256'];return np.fromfile(f,'<f4').reshape(-1,p['itemSize'])
def write(name,ar):
 f=o/'geometry'/('PHB1-'+name+'.bin');ar.astype('<f4').tofile(f);return {'file':str(f.relative_to(o)),'sha256':sha(f),'bytes':f.stat().st_size}
A,U,N,org=[np.array(src['frame'][k]) for k in ['A','U','N','origin']]
tileU=np.array([N[2],0,-N[0]]);tileU/=np.linalg.norm(tileU)
if (tileU[0] if abs(tileU[0])>=abs(tileU[2]) else tileU[2])<0:tileU*=-1
old={m['role']:m for m in src['meshes'] if m['role'] in ['cream','red','trim']}
materials=src['materials'];maps={k:copy.deepcopy(materials[old[k]['material']]) for k in old}
newM={}
for role,base in [('clay','trim'),('ceramic','cream'),('frame','cream')]:
 m=copy.deepcopy(maps[base]);m['id']=len(materials);m['key']='PHB1-'+role;m['label']='PHB1 '+role;m['maps']['lightMap']=None;m['maps']['aoMap']=None
 if role=='clay':m['color']=(np.array(m['color'])*np.array(src['pcf1']['tint'])).tolist()
 if role=='frame':
  c=np.array([0x61,0x4d,0x39])/255;m['color']=np.where(c<.04045,c/12.92,((c+.055)/1.055)**2.4).tolist();m['roughness']=.65;m['metalness']=.02;m['maps']={k:None for k in m['maps']};m['normalScale']=[1,1]
 newM[role]=m['id'];materials.append(m)
new=[]
for m in q['geometry']:
 role,kind=m['role'].rsplit('-',1);p=load(m['position']);n=load(m['normal']);v=len(p);assert len(n)==v and v%3==0
 transformed=np.stack([p[:,0]-org[0],-(p[:,2]-org[2]),p[:,1]],axis=-1);nn=np.stack([n[:,0],-n[:,2],n[:,1]],axis=-1)
 if kind=='retained':z=copy.deepcopy(old[role]);z['sourceBeforePHB1']=z['sourceTriangles'];z['role']=None
 else:z={'id':max(x['id'] for x in src['meshes'])+1+len(new),'name':'PHB1 '+role,'tag':'hero-bay','role':None,'material':newM[role]}
 z.update(triangles=v//3,sourceTriangles=v//3,positions=write(m['role']+'-position',transformed),normals=write(m['role']+'-normal',nn),uvs={})
 for key in ['uv','uv1','uv2','uv3']:
  if key in m:z['uvs'][key]=write(m['role']+'-'+key,load(m[key]))
 if kind=='retained' and role=='trim':
  assert 'pcf1Band' in m
  displacement=p-np.array([98.48070808333019,0,-333.13434999993893]);tile=np.stack([displacement@tileU/.87,displacement[:,1]/1.44],axis=1);mask=np.stack([((p-A)@U)/(src['frame']['L']/src['pcf1']['mask']['scale']),load(m['pcf1Band']).ravel()],axis=1)
  z['uvs']['fasciaMetric']=write(m['role']+'-fasciaMetric',tile);z['uvs']['fasciaMask']=write(m['role']+'-fasciaMask',mask)
 if kind=='new':assert 'uv2' not in z['uvs'],'New hero geometry must NOT inherit source baked UV'
 new.append(z)
src['meshes']=[m for m in src['meshes'] if m['role'] not in ['red','trim']]+new
src['PHB1']={'sourceAudit':q['audit'],'untouchedSourceGeometry':True,'newGeometryNoSourceLightUV':True,'fixturePlan':'First compare physical source fixture rig unchanged. Separate apply_phb1_fixture_v1.py experimental equal-power aimed local segment variant only after original path-traced proof.'}
src['scope']+='; PHB1 exact retained source red/trim spans, two local fascia profiles and three calibrated upper window wraps. No old V85 for new geometry.'
(o/'scene.json').write_text(json.dumps(src,indent=2));print(json.dumps({'meshes':len(src['meshes']),'triangles':sum(m['triangles'] for m in src['meshes']),'newMeshes':len(new),'newMaterials':newM,'newHeroTriangles':sum(m['triangles'] for m in new if m['tag']=='hero-bay'),'sourceSceneSHA256':sha(d/'scene.json'),'modifiedSceneSHA256':sha(o/'scene.json'),'noNewUV2':True}))
