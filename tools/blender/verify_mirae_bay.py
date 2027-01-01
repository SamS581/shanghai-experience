"""Verify original Blender UV triangles and artifact glTF semantics."""
import argparse,hashlib,io,json,struct,itertools,math
from pathlib import Path
from PIL import Image
import numpy as np
p=argparse.ArgumentParser();p.add_argument('--assets',type=Path,required=True);p.add_argument('--out',type=Path,required=True);a=p.parse_args()
A=a.assets
def sha(p):return hashlib.sha256(p.read_bytes()).hexdigest()
# Read actual exported raw GLB, not Blender RNA references which may become
# stale after edit-mode UV packing.
b=(A/'mirae-edge36-two-tier.glb').read_bytes();n=struct.unpack_from('<I',b,12)[0];g0=json.loads(b[20:20+n]);off=n+28
def accessor(i):
 a=g0['accessors'][i];v=g0['bufferViews'][a['bufferView']];dtype={5126:'<f4',5125:'<u4',5123:'<u2',5121:'u1'}[a['componentType']];dim={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];assert v.get('byteStride',dim*np.dtype(dtype).itemsize)==dim*np.dtype(dtype).itemsize
 return np.frombuffer(b,dtype=dtype,count=a['count']*dim,offset=off+v.get('byteOffset',0)+a.get('byteOffset',0)).reshape(a['count'],dim)
raw=[]
for m in g0['meshes']:
 for prim in m['primitives']:
  attr=prim['attributes'];pos=accessor(attr['POSITION']).astype(float);uv0=accessor(attr['TEXCOORD_0']).astype(float);uv1=accessor(attr['TEXCOORD_1']).astype(float);ix=accessor(prim['indices']).reshape(-1,3)
  for t in ix:
   q=pos[t];ar=np.linalg.norm(np.cross(q[1]-q[0],q[2]-q[0]))*.5
   raw.append({'uv0':uv0[t].tolist(),'uv1':uv1[t].tolist(),'area':float(ar)})

def cross(a,b,c):return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
def area(poly):return abs(sum(poly[i][0]*poly[(i+1)%len(poly)][1]-poly[(i+1)%len(poly)][0]*poly[i][1] for i in range(len(poly))))*.5 if len(poly)>2 else 0
def clip(subject,tri):
 if cross(*tri)<0:tri=tri[::-1]
 for k in range(3):
  u,v=tri[k],tri[(k+1)%3];out=[]
  if not subject:break
  b=subject[-1];cb=cross(u,v,b)
  for e in subject:
   ce=cross(u,v,e)
   if (ce>=-1e-14)!=(cb>=-1e-14):
    d=cb-ce
    if abs(d)>1e-20:
     f=cb/d;out.append((b[0]+f*(e[0]-b[0]),b[1]+f*(e[1]-b[1])))
   if ce>=-1e-14:out.append(e)
   b,cb=e,ce
  subject=out
 return area(subject)
# Uniform bins, exact convex overlap positive area (shared edges allowed).
bins={};uvs=[[(float(v[0]),float(v[1])) for v in x['uv1']] for x in raw];s=96;outside=0;bad=0;total=0;uv0Ratios=[]
for i,t in enumerate(uvs):
 u=np.array(t);outside+=int(np.min(u)<-1e-6 or np.max(u)>1+1e-6)
 ar=area(t);total+=ar;bad+=int(ar<1e-13)
 uv0Ratios.append(area(raw[i]['uv0'])/max(raw[i]['area'],1e-20))
 for x in range(max(0,min(s-1,int(min(v[0] for v in t)*s))),max(0,min(s-1,int(max(v[0] for v in t)*s)))+1):
  for y in range(max(0,min(s-1,int(min(v[1] for v in t)*s))),max(0,min(s-1,int(max(v[1] for v in t)*s)))+1):bins.setdefault((x,y),[]).append(i)
assert outside==0 and bad==0,(outside,bad)
seen=set();overlap=[];maxOverlap=0
for ids in bins.values():
 for i,j in itertools.combinations(ids,2):
  key=(i,j)
  if key in seen:continue
  seen.add(key);o=clip(uvs[i],uvs[j]);maxOverlap=max(maxOverlap,o)
  if o>1e-9:overlap.append([i,j,o])
def glb(p):
 b=p.read_bytes();n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);off=n+28
 mats=[]
 for m in g['materials']:
  pr=m.get('pbrMetallicRoughness',{});ao=m.get('occlusionTexture');assert ao and ao.get('texCoord',0)==1
  for k in ['baseColorTexture','metallicRoughnessTexture']:
   if k in pr:assert pr[k].get('texCoord',0)==0
  mats.append({'name':m['name'],'occlusionTexCoord':ao.get('texCoord'),'pbr':pr,'extensions':list(m.get('extensions',{}))})
 prims=[q for m in g['meshes'] for q in m['primitives']]
 assert all(set(['POSITION','NORMAL','TEXCOORD_0','TEXCOORD_1']).issubset(q['attributes']) for q in prims)
 tris=sum(g['accessors'][q['indices']]['count']//3 for q in prims)
 images=[]
 for im in g['images']:
  v=g['bufferViews'][im['bufferView']];payload=b[off+v.get('byteOffset',0):off+v.get('byteOffset',0)+v['byteLength']]
  i=Image.open(io.BytesIO(payload));images.append({'name':im.get('name'),'size':i.size,'sha256':hashlib.sha256(payload).hexdigest()})
 return {'file':p.name,'bytes':len(b),'sha256':sha(p),'extensions':g.get('extensionsUsed',[]),'triangles':tris,'primitives':len(prims),'materials':mats,'images':images}
base=glb(A/'mirae-edge36-two-tier.glb');compressed=glb(A/'mirae-edge36-two-tier-meshopt.glb')
assert base['triangles']==compressed['triangles']==len(raw)
assert 'EXT_meshopt_compression' in compressed['extensions']
ao=np.asarray(Image.open(A/'mirae-contact-ao-linear.png').convert('L'))
report={'uvAudit':{'triangles':len(raw),'outsideUV1':outside,'degenerateUV1':bad,'pairChecks':len(seen),'positiveAreaOverlapPairs':len(overlap),'maxOverlapArea':maxOverlap,'overlapExamples':overlap[:10],'totalPackedUV1TriangleArea':total,'metricUV0ProjectionAreaRatioMin':min(uv0Ratios),'metricUV0ProjectionAreaRatioMedian':float(np.median(uv0Ratios)),'metricUV0ProjectionAreaRatioMax':max(uv0Ratios)},'ao':{'resolution':list(ao.shape),'minimum':int(ao.min()),'maximum':int(ao.max()),'uniqueValues':len(np.unique(ao)),'pixelsBelow230':int((ao<230).sum()),'sha256':sha(A/'mirae-contact-ao-linear.png')},'rawGLB':base,'compressedGLB':compressed,'compressionReduction':1-compressed['bytes']/base['bytes'],'verifiedGLTFTransformVersion':'4.3.0'}
a.out.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report['uvAudit'],indent=2));print('raw/compressed bytes',base['bytes'],compressed['bytes'],'triangles',base['triangles'],'AO distinct',report['ao']['uniqueValues'])
assert outside==0 and bad==0 and not overlap,report['uvAudit']
assert min(uv0Ratios)>.50 and max(uv0Ratios)<1.001
assert report['ao']['uniqueValues']>20
