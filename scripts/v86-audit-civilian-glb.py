#!/usr/bin/env python3
'''Independent source-byte, geometry, skin and exact animation-key audit; no visual claims.'''
import json,struct,hashlib,sys,io
from pathlib import Path
import numpy as np
from scipy.spatial.transform import Rotation
from PIL import Image

def sha(x): return hashlib.sha256(x).hexdigest()

def glb(path):
 b=path.read_bytes(); magic,version,length=struct.unpack_from('<III',b,0)
 assert (magic,version,length)==(0x46546c67,2,len(b))
 n,typ=struct.unpack_from('<II',b,12);assert typ==0x4e4f534a
 j=json.loads(b[20:20+n]);size,typ=struct.unpack_from('<II',b,20+n);assert typ==0x004e4942
 D=b[28+n:28+n+size];assert len(D)==size and len(b)==28+n+size
 assert len(j['buffers'])==1 and j['buffers'][0]['byteLength']<=size
 return b,j,D

def report(path,source,assets):
 b,j,D=glb(path)
 def buf(v):
  q=j['bufferViews'][v];s=q.get('byteOffset',0); e=s+q['byteLength']; assert q['buffer']==0 and 0<=s<e<=len(D); return D[s:e]
 def acc(i):
  a=j['accessors'][i];q=j['bufferViews'][a['bufferView']]; dt={5126:'<f4',5123:'<u2',5125:'<u4',5121:'u1'}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16}[a['type']]
  assert not a.get('sparse') and not q.get('byteStride')
  x=np.frombuffer(buf(a['bufferView']),dtype=dt,count=a['count']*k,offset=a.get('byteOffset',0)).reshape(a['count'],k)
  assert np.isfinite(x).all(); return x
 prim=j['meshes'][0]['primitives'];assert len(j['meshes'])==1 and j['nodes'][0]['mesh']==0 and j['nodes'][0]['skin']==0
 attrs=prim[0]['attributes'];assert all(q['attributes']==attrs for q in prim)
 P=acc(attrs['POSITION']);N=acc(attrs['NORMAL']);UV=acc(attrs['TEXCOORD_0']); J=acc(attrs['JOINTS_0']);W=acc(attrs['WEIGHTS_0']); V=len(P)
 assert len(J)==len(W)==len(N)==len(UV)==V and np.isfinite(P).all()
 assert W.min()>=0 and np.abs(W.sum(axis=1)-1).max()<2e-5
 skin=j['skins'][0];bones=skin['joints'];n=len(bones);assert J.max()<n
 normals=np.linalg.norm(N,axis=1);assert normals.min()>.9 and np.abs(normals-1).max()<1e-4
 assert P[:,1].min()>=-.00001 and 1.45<=P[:,1].max()<=1.95
 mats=[];shoes=None;tris=0;degens=0
 for q in prim:
  assert q['mode']==4
  i=acc(q['indices']).reshape(-1).astype(int);assert len(i)%3==0 and i.min()>=0 and i.max()<V
  p=P[i.reshape(-1,3)];a=np.linalg.norm(np.cross(p[:,1]-p[:,0],p[:,2]-p[:,0]),axis=1)
  degens+=int(np.sum(a<1e-10));tris+=len(i)//3
  m=j['materials'][q['material']];assert 'emissiveFactor' not in m and 'KHR_materials_unlit' not in m.get('extensions',{})
  assert m['pbrMetallicRoughness']['metallicFactor']==0
  mats.append(dict(name=m['name'],triangles=len(i)//3,alpha=m.get('alphaMode','OPAQUE'),normal='normalTexture'in m,rough_map='metallicRoughnessTexture'in m['pbrMetallicRoughness']))
  if m['name']=='Shoes':shoes=np.unique(i)
 assert shoes is not None and degens/tris<.02
 # Direct byte proof for every embedded image: official CC0 files or explicit generated local derivations.
 # Index only selected mapped native files by SHA (scan six small source subsets).
 native={}
 for pat in ['skins/young_asian_male/*png','skins/young_caucasian_female/*png','clothes/male_casualsuit02/*png','clothes/female_casualsuit01/*png','clothes/shoes01/*png','clothes/shoes02/*png','hair/short02/*png','hair/bob02/*png','eyebrows/eyebrow001/*png','eyelashes/eyelashes01/*png','eyes/materials/*png','teeth/teeth_base/*png','tongue/tongue01/*png']:
  for f in source.glob(pat):native[sha(f.read_bytes())]=str(f.relative_to(source))
 images=[]
 for im in j['images']:
  raw=buf(im['bufferView']); h=sha(raw); imf=Image.open(io.BytesIO(raw)); imf.verify(); imf=Image.open(io.BytesIO(raw));
  local=assets/'textures'/im['name']; assert local.exists() and sha(local.read_bytes())==h or im['name'].startswith(('look_','skin_roughness'))
  native_path=native.get(h); derived=im['name'].startswith(('look_','skin_roughness'))
  assert native_path or derived,(im['name'],'unapproved texture bytes')
  images.append(dict(name=im['name'],width=imf.width,height=imf.height,mode=imf.mode,bytes=len(raw),sha256=h,native_source=native_path,derived=derived))
 assert sum(not x['derived'] for x in images)>=10
 # Independent glTF matrix and animation skinning (keyframes only, not a render).
 IBM=acc(skin['inverseBindMatrices']).reshape(n,4,4).transpose(0,2,1).astype(np.float64)
 nodes=j['nodes']; parent={c:i for i,q in enumerate(nodes) for c in q.get('children',[])};order=[]
 def visit(k):
  if k in order:return
  if k in parent:visit(parent[k])
  order.append(k)
 for k in range(len(nodes)):visit(k)
 T0=np.array([q.get('translation',[0,0,0]) for q in nodes],float); Q0=np.array([q.get('rotation',[0,0,0,1]) for q in nodes],float);S0=np.array([q.get('scale',[1,1,1]) for q in nodes],float)
 def world(T,Q,S):
  M=np.tile(np.eye(4),(len(nodes),1,1));M[:,:3,:3]=Rotation.from_quat(Q).as_matrix()*S[:,None,:];M[:,:3,3]=T
  for k in order:
   if k in parent:M[k]=M[parent[k]]@M[k]
  return M
 M=world(T0,Q0,S0)[bones]@IBM; rest_err=np.abs(M-np.eye(4)).max();assert rest_err<2e-6
 Ph=np.concatenate([P,np.ones((V,1))],axis=1)
 inds=shoes[np.argsort(P[shoes,0])];split=(P[shoes,0]>0);left=shoes[split];right=shoes[~split];assert len(left)>20 and len(right)>20
 # Sole samples defined by bottom 1cm of native shoe vertices; use actual skinned meshes, not bone pivots.
 sole=lambda ids:ids[P[ids,1]<=P[ids,1].min()+.01];leftsole=sole(left);rightsole=sole(right)
 NAMES=['Relaxed walk','Brisk walk','Stand at ease','Stand tall'];assert [x['name'] for x in j['animations']]==NAMES
 anim=[]
 for a in j['animations']:
  data=[];time=None
  for ch in a['channels']:
   s=a['samplers'][ch['sampler']]; assert s['interpolation']=='LINEAR'; t=acc(s['input'])[:,0]; assert np.all(np.diff(t)>0)
   time=t if time is None else time; assert np.array_equal(time,t)
   z=acc(s['output']);assert len(z)==len(t)
   k=ch['target']['node'];p=ch['target']['path'];assert k in bones and p in ('rotation','translation','scale');
   if p=='rotation': assert np.abs(np.linalg.norm(z,axis=1)-1).max()<1e-5
   data.append((k,p,z))
  frames=[];root=[];ls=[];rs=[];sole_centers=[];bounds=[];body_y=[];support=[];qstart=None;qend=None
  assert len(time)>15 and 0.9<time[-1]<5
  for f in range(len(time)):
   T=T0.copy();Q=Q0.copy();S=S0.copy()
   for k,p,z in data: {'translation':T,'rotation':Q,'scale':S}[p][k]=z[f]
   if f==0:qstart=Q.copy()
   if f==len(time)-1:qend=Q.copy()
   MM=world(T,Q,S)[bones]@IBM
   # 21k vertices x4 weighted; all geometry not only the shoes.
   p=np.einsum('vijk,vk->vij',MM[J],Ph);v=np.sum(p*W[:,:,None],axis=1)[:,:3];assert np.isfinite(v).all()
   root.append(T[bones[0]])
   ls.append(v[leftsole,1].min());rs.append(v[rightsole,1].min());
   sole_centers.append((v[leftsole].mean(axis=0),v[rightsole].mean(axis=0)))
   bmin=v.min(axis=0);bmax=v.max(axis=0);bounds.append([bmin,bmax]);body_y.append([bmin[1],bmax[1]])
   support.append(min(v[left,1].min(),v[right,1].min()))
  root=np.asarray(root);S=np.asarray(sole_centers);body_y=np.asarray(body_y);support=np.asarray(support);ls=np.array(ls);rs=np.array(rs);travel=root[-1]-root[0]
  # Grounded support readout; dynamic contact intentionally NOT assumed merely from clip name.
  foot=np.stack([ls,rs],axis=1);vel=np.linalg.norm(np.diff(S[:,:,[0,2]],axis=0),axis=-1)/np.diff(time)[:,None]
  active=(foot[1:]<.035)&(foot[:-1]<.035)
  active_v=vel[active];max_loop_deg=float(np.max(2*np.arccos(np.clip(np.abs(np.sum(qstart*qend,axis=1)),0,1)))*180/np.pi)
  anim.append(dict(name=a['name'],frames=len(time),duration_s=float(time[-1]),root_travel_m=travel.tolist(),forward_speed_mps=float(abs(travel[2])/time[-1]),shoe_support_y_m=[float(support.min()),float(np.median(support)),float(support.max())],sole_contact_y_m=[float(foot.min()),float(np.median(foot.min(axis=1))),float(foot.min(axis=1).max())],grounded_fraction=float(np.mean(foot.min(axis=1)<.035)),penetration_below_3cm_fraction=float(np.mean(support<-.03)),body_low_y_m=[float(body_y[:,0].min()),float(body_y[:,0].max())],body_high_y_m=[float(body_y[:,1].min()),float(body_y[:,1].max())],contact_avg_sole_speed_mps=float(active_v.mean()) if len(active_v) else None,contact_p90_sole_speed_mps=float(np.percentile(active_v,90)) if len(active_v) else None,rotational_loop_delta_max_deg=max_loop_deg,world_bounds_m=[np.min(np.array(bounds)[:,0,:],axis=0).tolist(),np.max(np.array(bounds)[:,1,:],axis=0).tolist()]))
 # Fail closed: source and glTF validate, but skin-to-ground must be further solved unless native support within 3cm.
 return dict(file=path.name,bytes=len(b),sha256=sha(b),vertices=V,triangles=tris,degenerate_triangles=degens,bones=n,normal_error=float(np.abs(normals-1).max()),skin_weight_sum_error=float(np.abs(W.sum(axis=1)-1).max()),inverse_bind_rest_error=float(rest_err),bounds_m=[P.min(axis=0).tolist(),P.max(axis=0).tolist()],materials=mats,images=images,left_sole_vertices=len(leftsole),right_sole_vertices=len(rightsole),animations=anim,geometry_pass=True,source_ownership_pass=True,contact_autopass=all(x['penetration_below_3cm_fraction']==0 and x['grounded_fraction']>.95 for x in anim))

if __name__=='__main__':
 out,source,assets=map(Path,sys.argv[1:]);result=[report(p,source,assets) for p in sorted(out.glob('civilian_*.glb'))];assert len(result)==2
 (out/'native-audit.json').write_text(json.dumps(result,indent=2,allow_nan=False));
 for r in result: print(r['file'],r['bytes'],r['sha256'],r['vertices'],'verts',r['triangles'],'tris','contact pass',r['contact_autopass']);print(*r['animations'],sep='\n')
