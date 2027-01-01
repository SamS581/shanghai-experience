"""Merge only exact same-material, same-skin, identity-transform original outfit
+ skin primitives. Verify binary per-vertex attributes and original triangle
index order, then evaluate direct world-skinned geometry across source clips.
Never merge source alternate wardrobes with different physical materials.
"""
from pathlib import Path
import argparse,struct,json,hashlib,copy,math
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
D={5120:np.int8,5121:np.uint8,5122:np.int16,5123:np.uint16,5125:np.uint32,5126:np.float32};N={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4,'MAT4':16};sha=lambda b:hashlib.sha256(b).hexdigest()
def read(path):
 b=path.read_bytes();n=struct.unpack_from('<I',b,12)[0];return json.loads(b[20:20+n]),bytearray(b[28+n:]),b

def access(j,raw,i):
 ac=j['accessors'][i];v=j['bufferViews'][ac['bufferView']];assert 'byteStride' not in v and 'sparse' not in ac;return np.frombuffer(raw,D[ac['componentType']],count=ac['count']*N[ac['type']],offset=v.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(ac['count'],N[ac['type']])

def encode(j,raw):
 while len(raw)%4:raw.append(0)
 j['buffers']=[{'byteLength':len(raw)}];jb=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();jb+=b' '*((-len(jb))%4);return struct.pack('<4sII',b'glTF',2,12+8+len(jb)+8+len(raw))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(raw),b'BIN\0')+raw

def new_accessor(j,raw,template,data,indices=False):
 data=np.ascontiguousarray(data);t=copy.deepcopy(template);t.pop('byteOffset',None);t.pop('min',None);t.pop('max',None);t['count']=len(data);t['bufferView']=len(j['bufferViews']);
 if indices:t['componentType']=5125 if data.dtype==np.uint32 else 5123
 if t['type']=='VEC3' and ('min' in template or 'max' in template):t['min']=data.min(0).tolist();t['max']=data.max(0).tolist()
 while len(raw)%4:raw.append(0)
 j['bufferViews'].append({'buffer':0,'byteOffset':len(raw),'byteLength':data.nbytes,'target':34963 if indices else 34962});raw.extend(data.tobytes());j['accessors'].append(t);return len(j['accessors'])-1

def prune(j,raw):
 # General compact remap. Materials/images unchanged; only retired mesh and
 # accessor/view bytes removed. Skeleton, clip tracks and node indices exact.
 used=sorted({n['mesh'] for n in j['nodes'] if 'mesh' in n});mp={x:i for i,x in enumerate(used)};j['meshes']=[j['meshes'][x] for x in used]
 for n in j['nodes']:
  if 'mesh' in n:n['mesh']=mp[n['mesh']]
 acc=set();
 for m in j['meshes']:
  for p in m['primitives']:acc.update(p['attributes'].values());acc.add(p['indices'])
 for s in j['skins']:acc.add(s['inverseBindMatrices'])
 for anim in j['animations']:
  for s in anim['samplers']:acc.update([s['input'],s['output']])
 acc=sorted(acc);am={x:i for i,x in enumerate(acc)};j['accessors']=[j['accessors'][x] for x in acc]
 for m in j['meshes']:
  for p in m['primitives']:p['attributes']={k:am[v] for k,v in p['attributes'].items()};p['indices']=am[p['indices']]
 for s in j['skins']:s['inverseBindMatrices']=am[s['inverseBindMatrices']]
 for anim in j['animations']:
  for s in anim['samplers']:s['input']=am[s['input']];s['output']=am[s['output']]
 vu=sorted({x['bufferView'] for x in j['accessors']}|{x['bufferView'] for x in j['images']});vm={x:i for i,x in enumerate(vu)};views=[copy.deepcopy(j['bufferViews'][x]) for x in vu];out=bytearray()
 for v in views:
  off=v.get('byteOffset',0);data=raw[off:off+v['byteLength']];
  while len(out)%4:out.append(0)
  v['byteOffset']=len(out);out.extend(data)
 j['bufferViews']=views
 for x in j['accessors']+j['images']:x['bufferView']=vm[x['bufferView']]
 return out

def matrix(t,r,s):
 x,y,z,w=r;d=math.sqrt(x*x+y*y+z*z+w*w);x,y,z,w=[v/d for v in r];R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]],dtype=np.float64);m=np.eye(4);m[:3,:3]=R*np.asarray(s)[None,:];m[:3,3]=t;return m

def interp(ts,values,t,target,mode):
 k=int(np.searchsorted(ts,t,side='right')-1);k=max(0,min(k,len(ts)-1));a=values[k].astype(float)
 if k==len(ts)-1 or mode=='STEP':return a
 b=values[k+1].astype(float);f=min(1.,max(0.,(t-ts[k])/(ts[k+1]-ts[k]))) if ts[k+1]>ts[k] else 0.
 if target=='rotation':
  dot=float(np.dot(a,b));
  if dot<0:b=-b;dot=-dot
  dot=max(-1.,min(1.,dot))
  if dot>.9995:q=a+(b-a)*f;return q/np.linalg.norm(q)
  theta=math.acos(dot);return (math.sin((1-f)*theta)*a+math.sin(f*theta)*b)/math.sin(theta)
 return a+(b-a)*f

def pose(j,raw,clip,t):
 nodes=j['nodes'];trs=[{k:np.asarray(n.get(k,v),dtype=float) for k,v in [('translation',[0,0,0]),('rotation',[0,0,0,1]),('scale',[1,1,1])]} for n in nodes];anim=next(x for x in j['animations'] if x['name']==clip)
 for ch in anim['channels']:
  sm=anim['samplers'][ch['sampler']];target=ch['target'];path=target['path'];assert path in ('translation','rotation','scale');trs[target['node']][path]=interp(access(j,raw,sm['input'])[:,0],access(j,raw,sm['output']),t,path,sm.get('interpolation','LINEAR'))
 world={};parent={child:i for i,n in enumerate(nodes) for child in n.get('children',[])}
 def w(i):
  if i not in world:
   x=trs[i];m=matrix(x['translation'],x['rotation'],x['scale']);world[i]=w(parent[i])@m if i in parent else m
  return world[i]
 skin=j['skins'][0];ibm=access(j,raw,skin['inverseBindMatrices']).reshape(-1,4,4).transpose(0,2,1);M=np.stack([w(i)@b for i,b in zip(skin['joints'],ibm)]);result={}
 for i,n in enumerate(nodes):
  if 'mesh' not in n:continue
  pts=[];assert n['skin']==0
  for pr in j['meshes'][n['mesh']]['primitives']:
   at=pr['attributes'];p=access(j,raw,at['POSITION']).astype(float);joints=access(j,raw,at['JOINTS_0']).astype(int);weights=access(j,raw,at['WEIGHTS_0']).astype(float);x=np.column_stack([p,np.ones(len(p))]);v=np.einsum('nkij,nj->nki',M[joints],x);pts.append(np.einsum('nk,nki->ni',weights,v)[:,:3]);
  result[n['name']]=np.concatenate(pts)
 return result

def merge_one(src):
 j0,raw0,b=read(src);j=copy.deepcopy(j0);raw=bytearray(raw0);source_nodes={n['name']:n for n in j['nodes'] if 'mesh' in n};merged='Outfit_original' in source_nodes and 'Skin_original' in source_nodes;report={'name':src.name,'sourceSHA256':sha(b),'sourceMeshes':len(source_nodes),'merged':False,'binaryAttributeChecks':0,'poseSamples':0}
 if merged:
  n1,n2=source_nodes['Outfit_original'],source_nodes['Skin_original'];n1i=j['nodes'].index(n1);n2i=j['nodes'].index(n2);parents={i:k for k,n in enumerate(j['nodes']) for i in n.get('children',[])};assert parents[n1i]==parents[n2i] and n1['skin']==n2['skin']==0 and all(k not in n1 and k not in n2 for k in ('matrix','translation','rotation','scale','children'))
  assert all(c['target']['node'] not in (n1i,n2i) for aa in j['animations'] for c in aa['channels']);p1,=j['meshes'][n1['mesh']]['primitives'];p2,=j['meshes'][n2['mesh']]['primitives'];assert p1['material']==p2['material'] and p1.get('mode',4)==p2.get('mode',4)==4 and p1['attributes'].keys()==p2['attributes'].keys();at={};original={}
  for k,i1 in p1['attributes'].items():
   i2=p2['attributes'][k];ac1,ac2=j['accessors'][i1],j['accessors'][i2];assert (ac1['type'],ac1['componentType'],ac1.get('normalized'))==(ac2['type'],ac2['componentType'],ac2.get('normalized'))
   x1=access(j,raw,i1).copy();x2=access(j,raw,i2).copy();arr=np.concatenate([x1,x2],axis=0);original[k]=arr.copy();at[k]=new_accessor(j,raw,ac1,arr)
  off=j['accessors'][p1['attributes']['POSITION']]['count'];x1=access(j,raw,p1['indices']).copy().astype(np.uint32);x2=access(j,raw,p2['indices']).copy().astype(np.uint32)+off;ix=np.concatenate([x1,x2]);ix=ix.astype(np.uint32 if ix.max()>65535 else np.uint16);ii=new_accessor(j,raw,j['accessors'][p1['indices']],ix,True)
  j['meshes'][n1['mesh']]={'name':'Exact original clothing and exposed skin (same material)','primitives':[{'attributes':at,'indices':ii,'material':p1['material'],'mode':4}]};n2.pop('mesh');n2.pop('skin');n1['name']='Outfit_merged_exact';raw=prune(j,raw);pnew=j['meshes'][n1['mesh']]['primitives'][0];
  for k,ac in pnew['attributes'].items():assert np.array_equal(access(j,raw,ac),original[k]);report['binaryAttributeChecks']+=1
  assert np.array_equal(access(j,raw,pnew['indices']),ix);report['binaryAttributeChecks']+=1;report['merged']=True;report['exactTriangles']=len(ix)//3;report['mergedVertices']=len(original['POSITION']);
 # CPU skin direct proof across every source clip at seven held times. Compare
 # every posed vertex, not merely bound metadata, and exact sole bounds.
 maxPos=0.;maxFoot=0.;floors=[]
 for anim in j0['animations']:
  name=anim['name'];duration=max(float(access(j0,raw0,v['input'])[-1,0]) for v in anim['samplers']);
  for f in (0.,.11,.27,.43,.61,.79,.96):
   t=f*duration;before=pose(j0,raw0,name,t);after=pose(j,raw,name,t);bmin=min(x[:,1].min() for x in before.values());amin=min(x[:,1].min() for x in after.values());maxFoot=max(maxFoot,abs(bmin-amin));floors.append(float(amin));
   for k,v in after.items():
    orig=np.concatenate([before['Outfit_original'],before['Skin_original']]) if k=='Outfit_merged_exact' else before[k];maxPos=max(maxPos,float(np.max(np.abs(v-orig))));assert v.shape==orig.shape
   report['poseSamples']+=1
 assert maxPos<=1e-10 and maxFoot<=1e-10;report.update({'resultMeshes':sum('mesh' in n for n in j['nodes']),'maxPosedVertexDeltaM':maxPos,'maxDirectWorldFootDeltaM':maxFoot,'minDirectWorldFootM':min(floors),'maxDirectWorldFootM':max(floors),'floorCorrectionRangeM':max(floors)-min(floors)})
 result=encode(j,raw);(a.out/src.name).write_bytes(result);report.update({'sha256':sha(result),'bytes':len(result)});print(src.name,report['sourceMeshes'],'->',report['resultMeshes'],'poses',report['poseSamples'],'maxPos',maxPos,'foot',maxFoot,flush=True);return report
results=[merge_one(x) for x in sorted(a.source.glob('*.glb'))]
for f in ('ROCKETBOX-LICENSE.md','THIRD_PARTY_NOTICES.md'):(a.out/f).write_bytes((a.source/f).read_bytes())
(a.out/'merge-manifest.json').write_text(json.dumps({'models':results,'poseProof':'Direct CPU glTF world-space skin vertex evaluation source and merged at seven times per clip; exact source geometry, no browser/visual claim. Actor runtime native floor correction still needs actual review.'},indent=2))
