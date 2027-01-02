"""Verify actual exported triangle positions, normals, base UV/PBR texture bytes and NEON mode extras."""
import json,struct,hashlib,sys,numpy as np
from pathlib import Path
def read(p):
 b=Path(p).read_bytes();j,t=struct.unpack_from('<II',b,12);d=json.loads(b[20:20+j]);off=20+j;L,T=struct.unpack_from('<II',b,off);return d,b[off+8:off+8+L]
def arr(d,b,i):
 a=d['accessors'][i];v=d['bufferViews'][a['bufferView']];ct={5121:np.uint8,5123:np.uint16,5125:np.uint32,5126:np.float32}[a['componentType']];n={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];dt=np.dtype(ct);start=v.get('byteOffset',0)+a.get('byteOffset',0);stride=v.get('byteStride',dt.itemsize*n)
 return np.ndarray((a['count'],n),dtype=dt,buffer=b,offset=start,strides=(stride,dt.itemsize))
def imhash(d,b,tex):
 t=d['textures'][tex['index']];i=d['images'][t['source']];v=d['bufferViews'][i['bufferView']];return hashlib.sha256(b[v.get('byteOffset',0):v.get('byteOffset',0)+v['byteLength']]).hexdigest()
def compare(a,aa):
 d,b=read(a);D,B=read(aa);ma={m['name']:m for m in d['meshes']};mb={m['name']:m for m in D['meshes']};assert set(ma)==set(mb)
 tri=uv=norm=0;bad=[];nex=0
 for name in ma:
  A=ma[name]['primitives'];C=mb[name]['primitives'];assert len(A)==len(C),(name,len(A),len(C))
  for p,q in zip(A,C):
   ix=arr(d,b,p['indices']).ravel() if 'indices' in p else np.arange(len(arr(d,b,p['attributes']['POSITION'])))
   iy=arr(D,B,q['indices']).ravel() if 'indices' in q else np.arange(len(arr(D,B,q['attributes']['POSITION'])))
   P=arr(d,b,p['attributes']['POSITION'])[ix];Q=arr(D,B,q['attributes']['POSITION'])[iy];assert np.array_equal(P,Q),(name,'positions',np.max(abs(P-Q)))
   tri+=len(ix)//3
   if 'NORMAL' in p['attributes']:
    assert np.array_equal(arr(d,b,p['attributes']['NORMAL'])[ix],arr(D,B,q['attributes']['NORMAL'])[iy]),(name,'normals');norm+=len(ix)
   pm=d['materials'][p['material']];qm=D['materials'][q['material']];x=pm.get('pbrMetallicRoughness',{});y=qm.get('pbrMetallicRoughness',{})
   for prop in ['baseColorFactor','metallicFactor','roughnessFactor']:
    assert x.get(prop)==y.get(prop),(name,prop)
   for prop in ['baseColorTexture','metallicRoughnessTexture']:
    if prop in x:
     assert prop in y and imhash(d,b,x[prop])==imhash(D,B,y[prop]),(name,prop,'image')
     u='TEXCOORD_'+str(x[prop].get('texCoord',0));v='TEXCOORD_'+str(y[prop].get('texCoord',0));assert np.array_equal(arr(d,b,p['attributes'][u])[ix],arr(D,B,q['attributes'][v])[iy]),(name,prop,'uv');uv+=len(ix)
   if qm['name'].startswith('NEON |'):
    assert qm['extras']['dayIntensity']==0 and qm['extras']['duskIntensity']>0 and qm['extras']['nightIntensity']>qm['extras']['duskIntensity'];nex+=1
 return {'meshNamesExact':len(ma),'expandedTrianglesExact':tri,'expandedNormalsExact':norm,'expandedBaseTextureUVsExact':uv,'neonPrimitives':nex,'baseTextureBytesExact':True,'primitiveBasePBRFactorsExact':True}
h,c,n=map(Path,sys.argv[1:]);r={'hero':compare(h/'Pudong-phase2-hero.glb',n/'Pudong-phase2-hero-neon.glb'),'context':compare(c/'Pudong-phase2-east-context.glb',n/'Pudong-phase2-east-context-neon.glb')}
print(json.dumps(r,indent=2))
