"""Audit exact pinned GLBs, source map roles, actual UV-weighted material values.
No image editing, no actual render or color-space claims beyond GLTFLoader native contract.
"""
from pathlib import Path
import numpy as np, json,io,hashlib,struct,sys
from PIL import Image
assets=Path(sys.argv[1]);out=Path(sys.argv[2]);pins=json.loads(Path(sys.argv[3]).read_text())['webp']
luma=np.array([.2126,.7152,.0722]); bary=np.array([[1/3,1/3,1/3],[.75,.125,.125],[.125,.75,.125],[.125,.125,.75]])
def srgb(a):return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def wquant(a,w): 
 i=np.argsort(a);a=a[i];w=w[i];return np.interp([.02,.1,.25,.5,.75,.9,.98],(np.cumsum(w)-.5*w)/w.sum(),a).round(6).tolist()
def inspect(p):
 b=p.read_bytes();assert hashlib.sha256(b).hexdigest()==pins[p.stem]['sha256'] and len(b)==pins[p.stem]['bytes']
 n=struct.unpack_from('<I',b,12)[0];j=json.loads(b[20:20+n]);raw=b[28+n:];images={};roles={}
 def acc(i):
  a=j['accessors'][i];v=j['bufferViews'][a['bufferView']];ct=a['componentType'];typ={5126:'<f4',5120:'i1',5121:'u1',5122:'<i2',5123:'<u2',5125:'<u4'}[ct];count={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']];s=np.dtype(typ).itemsize; off=v.get('byteOffset',0)+a.get('byteOffset',0)
  arr=np.ndarray((a['count'],count),dtype=typ,buffer=raw,offset=off,strides=(v.get('byteStride',s*count),s)).copy()
  if a.get('normalized'):arr=arr.astype(float)/np.iinfo(typ).max
  return arr
 def tex(i,role):
  t=j['textures'][i];idx=t.get('source',t.get('extensions',{}).get('EXT_texture_webp',{}).get('source'));assert idx is not None
  roles.setdefault(idx,set()).add(role)
  if idx not in images:
   x=j['images'][idx];assert x.get('mimeType')=='image/webp';v=j['bufferViews'][x['bufferView']];off=v.get('byteOffset',0);data=raw[off:off+v['byteLength']];im=Image.open(io.BytesIO(data));im.load();images[idx]=(x.get('name'),np.asarray(im.convert('RGBA'),dtype=np.float32)/255,hashlib.sha256(data).hexdigest(),im.mode)
  return idx,images[idx][1],j.get('samplers',[{}])[t.get('sampler',0)]
 def sample(slot,uv,role):
  idx,im,sampler=tex(slot['index'],role); assert slot.get('texCoord',0)==0 and not slot.get('extensions')
  h,w,_=im.shape
  def wrap(v,dim,mode):
   if mode==33071:return np.clip(v,0,dim-1)
   if mode==33648:
    y=np.mod(v,2*dim);return np.where(y<dim,y,2*dim-1-y)
   assert mode==10497;return v%dim
  xy=uv*np.array([w,h])-.5;i=np.floor(xy).astype(int);f=xy-i
  a=im[wrap(i[:,1],h,sampler.get('wrapT',10497)),wrap(i[:,0],w,sampler.get('wrapS',10497))]
  b=im[wrap(i[:,1],h,sampler.get('wrapT',10497)),wrap(i[:,0]+1,w,sampler.get('wrapS',10497))]
  c=im[wrap(i[:,1]+1,h,sampler.get('wrapT',10497)),wrap(i[:,0],w,sampler.get('wrapS',10497))]
  d=im[wrap(i[:,1]+1,h,sampler.get('wrapT',10497)),wrap(i[:,0]+1,w,sampler.get('wrapS',10497))]
  return ((a*(1-f[:,0,None])+b*f[:,0,None])*(1-f[:,1,None])+(c*(1-f[:,0,None])+d*f[:,0,None])*f[:,1,None],idx)
 rec=[]
 for node in j['nodes']:
  if 'mesh' not in node:continue
  for pr in j['meshes'][node['mesh']]['primitives']:
   a=pr['attributes'];pos=acc(a['POSITION']);nor=acc(a['NORMAL']);uv=acc(a['TEXCOORD_0']);ix=acc(pr['indices']).reshape(-1,3)
   tri=pos[ix];cross=np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]);area=np.linalg.norm(cross,axis=1)*.5
   good=area>1e-12;cross=cross[good];ix=ix[good];area=area[good];face=cross/np.linalg.norm(cross,axis=1)[:,None]
   ns=nor[ix].mean(axis=1);ns/=np.maximum(np.linalg.norm(ns,axis=1)[:,None],1e-10)
   dots=np.sum(ns*face,axis=1); uvS=np.einsum('bc,tcd->tbd',bary,uv[ix]).reshape(-1,2);w=np.repeat(area/4,4);m=j['materials'][pr['material']];pbr=m.get('pbrMetallicRoughness',{});factor=np.array(pbr.get('baseColorFactor',[1,1,1,1]));base,idx=sample(pbr['baseColorTexture'],uvS,'baseColor-srgb')
   color=srgb(base[:,:3])*factor[:3]
   vwhite=True
   if 'COLOR_0' in a:
    vc=acc(a['COLOR_0']);vwhite=bool((np.abs(vc-1)<1e-6).all());v=np.einsum('bc,tcd->tbd',bary,vc[ix]).reshape(-1,vc.shape[1]);color*=v[:,:3]
   if node.get('name')=='Hair':keep=base[:,3]>=.42
   else:keep=np.ones(len(w),dtype=bool)
   assert keep.any()
   cw=w[keep]; bL=color[keep]@luma
   d={'node':node.get('name'),'material':m.get('name'),'sourceSha256':pins[p.stem]['sha256'],'triangles':len(ix),'mappedUVSamples':len(w),'surfaceAreaM2Local':round(float(area.sum()),6),'baseColorFactorLinear':factor.tolist(),'baseColorTexIndex':idx,'vertexColor0WhiteOrAbsent':vwhite,'baseLinearMeanRGB':np.average(color[keep],axis=0,weights=cw).round(6).tolist(),'baseLinearLumaQuantiles':wquant(bL,cw),'baseSRGBMeanBeforeFactor':np.average(base[keep,:3],axis=0,weights=cw).round(6).tolist(),'baseLinearLumaUnder005AreaFraction':round(float(cw[bL<.05].sum()/cw.sum()),6),'alphaModeSource':m.get('alphaMode','OPAQUE'),'visibleAlphaCutoffV19':.42 if node.get('name')=='Hair' else None,'alphaAreaPassFraction':round(float(w[keep].sum()/w.sum()),6),'doubleSided':m.get('doubleSided',False),'geomNormalLengthQuantiles':np.quantile(np.linalg.norm(nor,axis=1),[0,.01,.5,.99,1]).round(6).tolist(),'faceVertexNormalDotQuantiles':wquant(dots,area),'faceVertexNormalNegativeAreaFraction':round(float(area[dots<0].sum()/area.sum()),6),'roughnessFactor':pbr.get('roughnessFactor',1),'metallicFactor':pbr.get('metallicFactor',1),'sourceOcclusionTexture':bool(m.get('occlusionTexture')),'tangentAttribute':bool(a.get('TANGENT'))}
   if 'normalTexture' in m:
    value,ni=sample(m['normalTexture'],uvS,'normal-linear');v=(value[:,:3]*2-1);d['normalMapTexIndex']=ni;d['normalMapVectorLengthQuantiles']=wquant(np.linalg.norm(v,axis=1),w);d['normalMapNegativeZAreaFraction']=round(float(w[v[:,2]<0].sum()/w.sum()),6);d['normalMapMeanRGB']=np.average(value[:,:3],axis=0,weights=w).round(6).tolist()
   if 'metallicRoughnessTexture' in pbr:
    value,ri=sample(pbr['metallicRoughnessTexture'],uvS,'metallicRoughness-linear');d['roughTexIndex']=ri;d['roughnessGLTFGreenQuantiles']=wquant(value[:,1]*pbr.get('roughnessFactor',1),w);d['roughnessRGBMean']=np.average(value[:,:3],axis=0,weights=w).round(6).tolist();d['metalBlueIgnoredByZeroFactor']=bool(pbr.get('metallicFactor',1)==0)
   rec.append(d)
 img=[{'index':i,'name':v[0],'size':[v[1].shape[1],v[1].shape[0]],'sha256':v[2],'rawMode':v[3],'roles':sorted(roles[i])} for i,v in images.items()]
 conflict=[v['index'] for v in img if 'baseColor-srgb' in v['roles'] and len(v['roles'])>1]
 assert not conflict and all(d['vertexColor0WhiteOrAbsent'] for d in rec)
 return {'name':p.stem,'sha256':pins[p.stem]['sha256'],'materials':rec,'decodedUniqueImages':img,'mixedColorSpaceImageConflicts':conflict}
rows=[inspect(assets/(k+'.glb')) for k in sorted(pins)];report={'models':rows,'totals':{'models':len(rows),'materialPrimitives':sum(len(v['materials']) for v in rows),'mappedUVSamples':sum(q['mappedUVSamples'] for v in rows for q in v['materials']),'imageRecords':sum(len(v['decodedUniqueImages']) for v in rows)},'limits':'Exact source GLB hashes and CPU decoded original WebP texture pixels; area-weighted four barycentric samples per local mesh triangle, no texture mip filtering/shader execution, no shader normal/tangent reconstruction or alpha hair appearance claim. glTF role dictates base color sRGB, normal and roughness linear, native Three loader independently inspected. Source color maps are baked scans with possible lighting; no albedo regrading applied.'}
out.write_text(json.dumps(report,indent=2));print(report['totals'])
for v in rows:
 print(v['name'],[(q['material'],q['baseLinearLumaQuantiles'][3],q['roughnessGLTFGreenQuantiles'][3] if 'roughnessGLTFGreenQuantiles' in q else '-',q['normalMapNegativeZAreaFraction'] if 'normalMapNegativeZAreaFraction' in q else '-',q['faceVertexNormalNegativeAreaFraction']) for q in v['materials']])
