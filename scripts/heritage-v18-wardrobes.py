"""Trim traced MIT Rocketbox GLBs to original attire and native walk/idle/talk clips.
Preserve skinned mesh detail, source PBR maps, original skeletal motion. Remove only
horizontal root displacement, recording exact clip stride for later route motion.
No external model-generation service or unlicensed imagery.
"""
from pathlib import Path
import argparse,struct,json,hashlib,copy,io
import numpy as np
from PIL import Image
p=argparse.ArgumentParser();p.add_argument('--source',type=Path,required=True);p.add_argument('--out',type=Path,required=True);p.add_argument('--one',default=None);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
RECIPES={'priya_casual':('priya_casual','original'),'carlos_casual':('carlos_casual','original'),'olivia_smart':('olivia_smart','original'),'andre_casual':('andre_casual','original'),'hannah_casual_shirt':('hannah_casual','shirt'),'ryan_smart_formal':('ryan_smart','formal'),'ryan_smart_tee':('ryan_smart','tee')}; NAMES=[a.one] if a.one else [x for x in RECIPES if x!='ryan_smart_tee'];digest=lambda b:hashlib.sha256(b).hexdigest();srcCommit='2fd9ec82fbe1613d40ae38aadcca3f410725f740';originCommit='0943055db6ec570bcef9f2c8b41c9e5467c808f9'
def trim(name):
 source_name,wardrobe=RECIPES[name];src=a.source/(source_name+'.glb');b=src.read_bytes();assert b[:4]==b'glTF';length=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+length]);raw=bytearray(b[28+length:]);assert len(j['buffers'])==1 and j.get('extensionsUsed')==['EXT_texture_webp'];oldMeshes=j['meshes'];keepNames={'Body','Hair'}|{'original':{'Outfit_original','Skin_original'},'formal':{'Outfit_formal','Skin_formal'},'shirt':{'Top_shirt','Skin_shirt','Trousers','Shoes'},'tee':{'Top_tee','Skin_tee','Trousers','Shoes'}}[wardrobe]
 usedMeshes=[]
 for n in j['nodes']:
  if 'mesh' in n:
   if n['name'] in keepNames:usedMeshes.append(n['mesh']);n.pop('weights',None)
   else:n.pop('mesh');n.pop('skin',None);n.pop('weights',None)
 meshMap={x:i for i,x in enumerate(usedMeshes)};j['meshes']=[oldMeshes[k] for k in usedMeshes]
 for n in j['nodes']:
  if 'mesh' in n:n['mesh']=meshMap[n['mesh']]
 for m in j['meshes']:
  m.pop('weights',None);m.pop('extras',None)
  for pr in m['primitives']:pr.pop('targets',None)
 j['animations']=[x for x in j['animations'] if x['name'] in {'Idle','Walk','Talk','Think','Laugh'}];assert len(j['animations'])==5
 root=next(i for i,x in enumerate(j['nodes']) if x.get('name')=='mixamorig:Hips');motion={}
 def access(i):
  ac=j['accessors'][i];v=j['bufferViews'][ac['bufferView']];assert ac['componentType']==5126 and 'byteStride' not in v and 'sparse' not in ac;d={'SCALAR':1,'VEC3':3}[ac['type']];return np.frombuffer(raw,np.float32,count=ac['count']*d,offset=v.get('byteOffset',0)+ac.get('byteOffset',0)).reshape(-1,d)
 for anim in j['animations']:
  # The source mocap translates one full stride. Remove start offset and linear
  # world displacement only; actor route applies identical metres/sec below.
  ch=next(c for c in anim['channels'] if c['target']=={'node':root,'path':'translation'});sam=anim['samplers'][ch['sampler']];t=access(sam['input'])[:,0];v=access(sam['output']);f=v[0].copy();end=v[-1].copy();dt=float(t[-1]-t[0]);lin=(t-t[0])/dt;stride=float(end[2]-f[2]);drift=float(end[0]-f[0]);
  for k in [0,2]:v[:,k]-=f[k]+(end[k]-f[k])*lin
  motion[anim['name']]={'durationS':dt,'sourceForwardM':stride,'sourceLateralM':drift,'sourceSpeedMps':stride/dt,'rootHorizontalCentered':True}
 assert .8<motion['Walk']['sourceSpeedMps']<1.6
 # Strip unused accessors and binary views. Retain all skeleton nodes, inverse bind
 # matrices, precise original geometry and source textures; no simplification.
 accessUsed=set();matUsed=set()
 for m in j['meshes']:
  for pr in m['primitives']:
   accessUsed.update(pr['attributes'].values());accessUsed.add(pr['indices']);matUsed.add(pr['material'])
 for skin in j['skins']:accessUsed.add(skin['inverseBindMatrices'])
 for anim in j['animations']:
  for sm in anim['samplers']:accessUsed.update([sm['input'],sm['output']])
 def remap(arr,used):return ({x:i for i,x in enumerate(sorted(used))},[arr[x] for x in sorted(used)])
 am,j['accessors']=remap(j['accessors'],accessUsed);mm,j['materials']=remap(j['materials'],matUsed)
 for material in j['materials']:
  if wardrobe in ('shirt','tee') and material.get('name')=='Trousers':
   def lin(v):
    c=v/255;return c/12.92 if c<=.04045 else ((c+.055)/1.055)**2.4
   material['pbrMetallicRoughness']['baseColorFactor']=[lin(v) for v in (58,59,64)]+[1.]
 for m in j['meshes']:
  for pr in m['primitives']:
   pr['attributes']={k:am[v] for k,v in pr['attributes'].items()};pr['indices']=am[pr['indices']];pr['material']=mm[pr['material']]
 for skin in j['skins']:skin['inverseBindMatrices']=am[skin['inverseBindMatrices']]
 for anim in j['animations']:
  for sm in anim['samplers']:
   for k in ['input','output']:sm[k]=am[sm[k]]
 txrefs=[]
 def refs(x):
  if isinstance(x,dict):
   for k,v in x.items():
    if k.lower().endswith('texture') and isinstance(v,dict) and 'index' in v:txrefs.append(v)
    else:refs(v)
  elif isinstance(x,list):
   for y in x:refs(y)
 refs(j['materials']);tm,j['textures']=remap(j['textures'],{x['index'] for x in txrefs})
 for v in txrefs:v['index']=tm[v['index']]
 imrefs=[]
 for tx in j['textures']:
  if 'source' in tx:imrefs.append(tx)
  if 'EXT_texture_webp' in tx.get('extensions',{}):imrefs.append(tx['extensions']['EXT_texture_webp'])
 im,j['images']=remap(j['images'],{x['source'] for x in imrefs})
 for v in imrefs:v['source']=im[v['source']]
 viewUsed={x['bufferView'] for x in j['accessors']}|{x['bufferView'] for x in j['images']};assert all('sparse' not in x for x in j['accessors']);vm,views=remap(j['bufferViews'],viewUsed);j['bufferViews']=views
 # Preserve original source head maps at 2048. Body maps retain original 2048px.
 # Source original bytes preserved whenever at or below 2048px.
 byView={x['bufferView']:x for x in j['images']};out=bytearray();imgStats=[]
 for old,new in sorted(vm.items(),key=lambda z:z[1]):
  v=views[new];o=v.get('byteOffset',0);data=bytes(raw[o:o+v['byteLength']]);
  if old in byView:
   image=byView[old];pic=Image.open(io.BytesIO(data));before=pic.size;limit=2048
   if max(pic.size)>limit:
    pic.thumbnail((limit,limit),Image.Resampling.LANCZOS);bio=io.BytesIO();pic.save(bio,format='WEBP',quality=95,method=4);data=bio.getvalue()
   imgStats.append({'name':image.get('name'),'originalDimensions':before,'retainedDimensions':pic.size,'bytes':len(data)})
  while len(out)%4:out.append(0)
  v['byteOffset']=len(out);v['byteLength']=len(data);out.extend(data)
 for ac in j['accessors']:ac['bufferView']=vm[ac['bufferView']]
 for image in j['images']:image['bufferView']=vm[image['bufferView']]
 while len(out)%4:out.append(0)
 j['buffers']=[{'byteLength':len(out)}];j['asset']['copyright']='Copyright (c) 2020 Microsoft, MIT License; avatar-studio conversion by Rohit Biradar; full notices accompanying copies.'
 j['asset']['extras']={'sourceCommit':srcCommit,'originCommit':originCommit,'rootMotion':motion,'wardrobe':wardrobe,'sourceModel':source_name,'sourceNodeSelection':sorted(keepNames)}
 jb=json.dumps(j,separators=(',',':'),ensure_ascii=False).encode();jb+=b' '*((-len(jb))%4);glb=struct.pack('<4sII',b'glTF',2,12+8+len(jb)+8+len(out))+struct.pack('<I4s',len(jb),b'JSON')+jb+struct.pack('<I4s',len(out),b'BIN\0')+out
 dest=a.out/(name+'.glb');dest.write_bytes(glb);tris=sum(j['accessors'][pr['indices']]['count']//3 for m in j['meshes'] for pr in m['primitives']);result={'name':dest.name,'sourceModel':source_name,'wardrobe':wardrobe,'sourceNodeSelection':sorted(keepNames),'sourceURL':f'https://raw.githubusercontent.com/memoriesrohit/avatar-studio/{srcCommit}/models/{src.name}','sourceBytes':len(b),'sourceSHA256':digest(b),'bytes':len(glb),'sha256':digest(glb),'meshes':len(j['meshes']),'triangles':tris,'joints':len(j['skins'][0]['joints']),'clips':motion,'images':imgStats};print(name,len(b),len(glb),tris,motion['Walk'],flush=True);return result
results=[trim(n) for n in NAMES]
for f in ['ROCKETBOX-LICENSE.md','THIRD_PARTY_NOTICES.md']:(a.out/f).write_bytes((a.source/f).read_bytes())
(a.out/'avatar-manifest.json').write_text(json.dumps({'origin':'Microsoft Rocketbox Avatar Library','originCommit':originCommit,'conversionCommit':srcCommit,'license':'MIT','licenseNotice':'ROCKETBOX-LICENSE.md','conversionNotice':'THIRD_PARTY_NOTICES.md','models':results},indent=2))
