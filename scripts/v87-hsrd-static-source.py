#!/usr/bin/env python3
"""Convert approved clothed HSRD-100 LOD2 OBJ to neutral static glTF, preserve source image bytes.
No subject metadata, no photos, no biometric processing. Source-native stationary pose only."""
import argparse,hashlib,io,json,struct,zipfile
from pathlib import Path,PurePosixPath
import numpy as np
from PIL import Image

def sha(x):return hashlib.sha256(x).hexdigest()
ATTR='HSRD-100 by Digital Reality Lab (https://www.digitalrealitylab.com/3d-human-datasets/), CC BY 4.0 (https://creativecommons.org/licenses/by/4.0/). Modified: Wavefront OBJ converted to ground-centered metre glTF; source pose, mesh and image retained.'
def parse_obj(raw):
 P=[];UV=[];N=[];faces=[];mat=None;materials=set();library=None
 def index(x,length):
  q=int(x);q=q-1 if q>0 else length+q;assert 0<=q<length
  return q
 for line in raw.decode('utf-8-sig').splitlines():
  f=line.split()
  if not f or f[0].startswith('#'):continue
  if f[0]=='v':assert len(f)>=4;P.append([float(x) for x in f[1:4]])
  elif f[0]=='vt':assert len(f)>=3;UV.append([float(x) for x in f[1:3]])
  elif f[0]=='vn':N.append([float(x) for x in f[1:4]])
  elif f[0]=='mtllib':library=' '.join(f[1:])
  elif f[0]=='usemtl':mat=' '.join(f[1:])
  elif f[0]=='f':
   assert mat and len(f)==4,'Only original triangulated faces accepted'
   materials.add(mat);face=[]
   for token in f[1:]:
    a=token.split('/');assert len(a)>=2 and a[1]
    face.append((index(a[0],len(P)),index(a[1],len(UV)),index(a[2],len(N)) if len(a)>2 and a[2] else None))
   faces.append(face)
 assert len(P)>1000 and len(UV)>1000 and len(faces)>1000 and len(materials)==1 and library
 return np.array(P),np.array(UV),np.array(N),faces,library,next(iter(materials))
def one_member(z,suffix):
 names=[q for q in z.namelist() if q.lower().endswith(suffix) and '/__macosx/' not in q.lower()]
 assert len(names)==1,(suffix,names)
 q=PurePosixPath(names[0]);assert not q.is_absolute() and '..' not in q.parts
 return names[0]
def ddsless_glb(j,B):
 J=json.dumps(j,separators=(',',':')).encode();J+=b' '*(-len(J)%4);B+=b'\0'*(-len(B)%4)
 return struct.pack('<IIIII',0x46546c67,2,28+len(J)+len(B),len(J),0x4e4f534a)+J+struct.pack('<II',len(B),0x004e4942)+B
def run(path,out,alias,up,unit,sign):
 assert alias.startswith('stationary_') and alias[-1].isalpha()
 rawzip=path.read_bytes()
 with zipfile.ZipFile(io.BytesIO(rawzip)) as z:
  objn=one_member(z,'.obj')
  rawobj=z.read(objn);mtls=[x for x in z.namelist() if x.lower().endswith('.mtl')];assert len(mtls)<=1
  mtln=mtls[0] if mtls else None;rawmtl=z.read(mtln) if mtln else None
  P,U,N,faces,library,material=parse_obj(rawobj)
  texn=one_member(z,'.png')
  if rawmtl:
   assert PurePosixPath(library).name==PurePosixPath(mtln).name
   texnames=[]
   for line in rawmtl.decode('utf-8-sig').splitlines():
    f=line.split()
    if f and f[0]=='map_Kd':texnames.append(' '.join(f[1:]))
   assert len(texnames)==1 and PurePosixPath(texnames[0]).name==PurePosixPath(texn).name
  else:
   # Dataset LOD2 ZIP references an omitted MTL, but one source usemtl and one diffuse matching its exact stem make binding unambiguous.
   assert PurePosixPath(texn).name==material+'_diffuse.png'
  texture=z.read(texn)
 image=Image.open(io.BytesIO(texture));assert image.format=='PNG' and image.width>=2048 and image.height>=2048;image.verify()
 axis={'x':0,'y':1,'z':2}[up]
 rawbbox=np.array([P.min(axis=0),P.max(axis=0)]);dims=rawbbox[1]-rawbbox[0]
 assert np.argmax(dims)==axis,'Source chosen vertical axis not principal height'
 # Explicit right-handed transforms; no reflection.
 R=np.array({'x':[[0,1,0],[1,0,0],[0,0,-1]],'y':[[1,0,0],[0,1,0],[0,0,1]],'z':[[1,0,0],[0,0,1],[0,-1,0]]}[up],float)
 if sign<0:R=np.diag([1,-1,-1])@R
 assert round(np.linalg.det(R))==1
 Q=P@R.T*unit;B0=Q.min(axis=0);B1=Q.max(axis=0);height=float(B1[1]-B0[1]);assert 1.35<height<2.15,('Unqualified physical source units',height,dims,unit)
 offset=np.array([(B0[0]+B1[0])/2,B0[1],(B0[2]+B1[2])/2])
 Q-=offset;UV=np.stack([U[:,0],1-U[:,1]],axis=1)
 tri=np.array([[a[0] for a in f] for f in faces]);assert len(tri)==len(faces)
 # Preserve original source explicit normals or derive from triangle geometry without changing topology.
 if not len(N) or any(t[2] is None for face in faces for t in face):
  normal=np.zeros_like(Q);cross=np.cross(Q[tri[:,1]]-Q[tri[:,0]],Q[tri[:,2]]-Q[tri[:,0]])
  for c in range(3):np.add.at(normal,tri[:,c],cross)
  normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-12);derived=True
 else:
  normal=N@R.T;normal/=np.maximum(np.linalg.norm(normal,axis=1,keepdims=True),1e-12);derived=False
 table={};q=[];u=[];n=[];index=[]
 for face in faces:
  for t in face:
   if t not in table:
    table[t]=len(q);q.append(Q[t[0]]);u.append(UV[t[1]]);n.append(normal[t[0] if derived else t[2]])
   index.append(table[t])
 q=np.array(q,'<f4');u=np.array(u,'<f4');n=np.array(n,'<f4');ii=np.array(index,'<u4')
 assert len(ii)==len(faces)*3 and len(q)>1000 and np.isfinite(q).all() and np.isfinite(u).all()
 np.testing.assert_allclose(q[ii].reshape(-1,3,3),Q[tri],rtol=0,atol=2e-7)
 np.testing.assert_allclose(u[ii].reshape(-1,3,2),UV[np.array([[a[1] for a in f] for f in faces])],rtol=0,atol=2e-7)
 assert np.quantile(np.abs(np.linalg.norm(n,axis=1)-1),.99)<1e-4
 g=dict(asset={'version':'2.0','generator':'Shanghai HSRD static source converter','copyright':ATTR},scene=0,scenes=[{'nodes':[0]}],nodes=[{'mesh':0,'name':alias}],meshes=[{'primitives':[{'attributes':{'POSITION':0,'NORMAL':1,'TEXCOORD_0':2},'indices':3,'material':0}]}],buffers=[{}],bufferViews=[],accessors=[],images=[{'mimeType':'image/png','bufferView':4}],samplers=[{'magFilter':9729,'minFilter':9987,'wrapS':33071,'wrapT':33071}],textures=[{'sampler':0,'source':0}],materials=[{'name':'source photographic surface','pbrMetallicRoughness':{'baseColorTexture':{'index':0},'metallicFactor':0,'roughnessFactor':.78},'doubleSided':False}])
 D=bytearray()
 for arr,kind,typ,target in [(q,'VEC3',5126,34962),(n,'VEC3',5126,34962),(u,'VEC2',5126,34962),(ii,'SCALAR',5125,34963)]:
  D.extend(b'\0'*(-len(D)%4));raw=arr.tobytes();view=len(g['bufferViews']);g['bufferViews'].append(dict(buffer=0,byteOffset=len(D),byteLength=len(raw),target=target));D.extend(raw)
  a=dict(bufferView=view,componentType=typ,count=len(arr),type=kind)
  if view==0:a.update(min=q.min(axis=0).tolist(),max=q.max(axis=0).tolist())
  g['accessors'].append(a)
 D.extend(b'\0'*(-len(D)%4));g['bufferViews'].append(dict(buffer=0,byteOffset=len(D),byteLength=len(texture)));D.extend(texture);g['buffers'][0]['byteLength']=len(D)
 b=ddsless_glb(g,bytes(D));dest=out/(alias+'.glb');dest.write_bytes(b)
 # Direct binary proof of embedded native PNG; no re-encoding.
 l=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+l]);bb=b[28+l:];v=j['bufferViews'][4];assert bb[v['byteOffset']:v['byteOffset']+v['byteLength']]==texture
 return dict(file=dest.name,bytes=len(b),sha256=sha(b),sourceArchiveSha256=sha(rawzip),sourceOBJsha256=sha(rawobj),sourceMTLsha256=sha(rawmtl) if rawmtl else None,sourceMTLOmitted=rawmtl is None,sourceTextureSha256=sha(texture),sourceTextureBytes=len(texture),sourceTextureSize=list(image.size),sourcePositions=len(P),sourceTriangles=len(faces),exportVertices=len(q),exportTriangles=len(ii)//3,originalGeometryExactAfterRigidUnitUVTransform=True,originalTextureByteExact=True,sourceNormalsDerived=derived,sourceBounds=rawbbox.tolist(),up=up,sign=sign,unitMeters=unit,bodyBoundsMeters=[q.min(axis=0).tolist(),q.max(axis=0).tolist()],attribution=ATTR,limitations='Stationary posed source scan; no skeletal movement, no subject metadata, photographic texture has capture lighting; no browser visual proof, optional only.')
if __name__=='__main__':
 p=argparse.ArgumentParser();p.add_argument('source',type=Path);p.add_argument('out',type=Path);p.add_argument('alias');p.add_argument('--up',choices=['x','y','z'],required=True);p.add_argument('--unit',type=float,required=True);p.add_argument('--sign',type=int,choices=[-1,1],default=1);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
 r=run(a.source,a.out,a.alias,a.up,a.unit,a.sign);(a.out/(a.alias+'-native-audit.json')).write_text(json.dumps(r,indent=2)+'\n');print(r)
