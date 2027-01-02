"""Pack exact source native WEST geometry into one absolute metric glTF/GLB.
Native Three source normals, index order and texture transforms preserved.
Only allowlisted CC0/author-created physically tiled assets and glyph maps.
No photograph panels, private photos or custom baked irradiance.
"""
import argparse,hashlib,io,json,struct
from pathlib import Path
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('native',type=Path);ap.add_argument('source_runtime',type=Path);ap.add_argument('metric_context',type=Path);ap.add_argument('out',type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
s=json.loads((a.native/'native-scene.json').read_text());ctx=json.loads(a.metric_context.read_text());west={str(x['id']) for x in ctx['context'] if x['bank']=='west'}
assert set(s['sourceIds'])<=west and len(s['sourceIds'])==15
assert s['origin']==ctx['origin'] and all(x['exportGrade']==0 for x in s['sourceBuildings'])
sha=lambda b:hashlib.sha256(b).hexdigest()
allowed_prefix=('bank12-stone/','hr2-materials/','palace-v37-assets/','palace-ceramic-fascia-v1-assets/','heritage-v10-assets/')
# Rights provenance: bank12/Customs V27 CC0 material, HR2 clean mineral author-derived,
# Palace V37 Poly Haven CC0 analog, ceramic PCF1 authored material, V12 glyphs
# authored OFL typography. Preserve only actual authored texture patterns.
clean_names={'cream_brick_color.webp','granite_tile_04_neutral.webp','granite_tile_04_normal.webp','granite_tile_04_roughness.webp','red_brick_color.webp','red_brick_normal.webp','red_brick_roughness.webp','sandstone_blocks_04_neutral.webp','sandstone_blocks_04_normal.webp','sandstone_blocks_04_roughness.webp','street-seat-Rough.webp','street-seat-nor_gl.webp','customs-stone-v3.webp','customs-stone-v3-normal.webp','customs-stone-v3-roughness.webp','hsbc-stone-v3.webp','hsbc-stone-v3-normal.webp','hsbc-stone-v3-roughness.webp'}
# No site-photo strips or apparent projected ornament/crest/branding samples.
ambiguous={'bank-bronze-native.webp','bank-sign-native.webp','bank-stone-native.webp','communications-wall-v3.webp','customs-bronze-v3.webp','customs-frieze-v3.webp','frontage-bund18-v7.webp','frontage-nia-v7.webp','frontage-taiwan-v7.webp','peace-crest-native.webp','peace-panel-native.webp','peace-stone-native.webp','russo-cream-v3.webp'}
material_fallback='private-assets/heritage-v7/texture/granite_tile_04_neutral.webp'
b=bytearray();views=[];accessors=[];images=[];textures=[];samplers=[];matrows=[];meshrows=[];nodes=[];ext=set();assets={};excluded=[];sam_cache={};image_cache={};tex_cache={}
def add_view(data,target=None):
 while len(b)%4:b.append(0)
 q={'buffer':0,'byteOffset':len(b),'byteLength':len(data)}
 if target:q['target']=target
 i=len(views);views.append(q);b.extend(data);return i
def acc(x,typ,component,target,minmax=False):
 x=np.ascontiguousarray(x);q={'bufferView':add_view(x.tobytes(),target),'componentType':component,'count':int(x.shape[0]),'type':typ}
 if minmax:q.update(min=x.min(axis=0).astype(float).tolist(),max=x.max(axis=0).astype(float).tolist())
 i=len(accessors);accessors.append(q);return i
def binarr(ref,dtype,shape=None):
 data=(a.native/ref['file']).read_bytes();assert len(data)==ref['bytes'] and sha(data)==ref['sha256']
 x=np.frombuffer(data,dtype=dtype)
 return x.reshape(shape) if shape is not None else x
def safe(v):
 if not v or not v['source']:return False
 p=v['source'].lstrip('./')
 if p=='private-assets/no61-retail/bank-name.png':return True # independently authored OFL glyph
 return p.startswith(allowed_prefix) or (p.startswith('private-assets/heritage-v7/texture/') and Path(p).name in clean_names)
def image_key(v,kind):
 src=v['source'].lstrip('./');k=(src,kind,v['flipY'])
 if k in image_cache:return image_cache[k]
 p=a.source_runtime/src;raw=p.read_bytes()
 im=Image.open(io.BytesIO(raw)).convert('RGBA' if kind in ('base','emissive') else 'RGB')
 if v['flipY']:im=im.transpose(Image.Transpose.FLIP_TOP_BOTTOM)
 if kind=='rough':
  # glTF uses roughness G * scalar and metallic B * scalar.
  rgb=np.array(im.convert('RGB'));r=rgb[:,:,1];x=np.full_like(rgb,255);x[:,:,1]=r;im=Image.fromarray(x,'RGB')
 dst=io.BytesIO();im.save(dst,format='PNG',compress_level=4);data=dst.getvalue()
 i=len(images);images.append({'name':f'{p.name} {kind}','bufferView':add_view(data),'mimeType':'image/png'})
 image_cache[k]=i;assets[str(k)]={'sourcePath':src,'sourceSHA256':sha(raw),'packedSHA256':sha(data),'bytes':len(data)};return i
def info(v,kind,uvset):
 if not safe(v):return None
 im=image_key(v,kind);wrap={1000:10497,1001:33071,1002:33648}
 sw=tuple(wrap[x] for x in v['wrap'])
 if sw not in sam_cache:sam_cache[sw]=len(samplers);samplers.append({'wrapS':sw[0],'wrapT':sw[1],'magFilter':9729,'minFilter':9987})
 k=(im,sam_cache[sw])
 if k not in tex_cache:tex_cache[k]=len(textures);textures.append({'source':im,'sampler':sam_cache[sw]})
 return {'index':tex_cache[k],'texCoord':uvset}
mats=s['materials'];material_cache={}
total=0;vertsBefore=0;vertsAfter=0;maxNormalErr=0;bounds=[];matAudits=[]
for mesh in s['meshes']:
 m=mats[mesh['material']];P=binarr(mesh['position'],'<f4',(-1,3));N=binarr(mesh['normal'],'<f4',(-1,3));assert len(P)==len(N) and np.isfinite(P).all() and np.isfinite(N).all()
 norms=np.linalg.norm(N,axis=1);assert np.all((norms>.998)&(norms<1.002));maxNormalErr=max(maxNormalErr,float(abs(norms-1).max()))
 I=binarr(mesh['index'],'<u4') if mesh['index'] else np.arange(len(P),dtype='uint32');assert len(I)==mesh['triangles']*3 and I.max()<len(P)
 U={};channels=[];uvcache={}
 def uvid(v):
  ch=v['channel'];k=('uv' if ch==0 else f'uv{ch}')
  if k not in mesh['uv']:excluded.append({'mesh':mesh['id'],'slot':'UV '+k,'sourceBasename':Path(v['source']).name,'reason':'source has no UV channel; reproduce Three default constant-zero attribute'})
  key=(k,tuple(v['matrix']))
  if key in uvcache:return uvcache[key]
  raw=binarr(mesh['uv'][k],'<f4',(-1,2)) if k in mesh['uv'] else np.zeros((len(P),2),dtype='<f4');assert len(raw)==len(P) and np.isfinite(raw).all()
  M=np.array(v['matrix'],dtype='float64').reshape((3,3),order='F')
  final=(raw@M[:2,:2].T+M[:2,2]).astype('<f4')
  n=len(channels);channels.append(final);uvcache[key]=n;return n
 maps=m['maps'].copy();source_m=maps['map'];fallback=False
 if source_m and not safe(source_m):
  source=Path(source_m['source'] or '').name
  excluded.append({'mesh':mesh['id'],'slot':'map','sourceBasename':source,'reason':'uncertain/photographic site asset; not embedded'})
  # Preserve opaque mineral native detail with a clean neutral CC0 analog,
  # no photographic panels. For photographic signs/ornament masks use base
  # scalar color only rather than fabricate an unrelated sign image.
  if source in ambiguous and not any(k in source for k in ('sign','crest','bronze','frieze','panel')):
   maps['map']={**source_m,'source':material_fallback};fallback=True
  else:maps['map']=None
 coeff=list(m['color']);alpha=float(m['opacity'])
 if source_m and not maps['map'] and any(k in (source_m['source'] or '') for k in ('sign','crest','bronze','frieze','panel')) and coeff==[1,1,1]:coeff=[.55,.47,.36]
 pbr={'baseColorFactor':coeff+[alpha],'metallicFactor':m['metalness'],'roughnessFactor':m['roughness']}
 gm={'name':m['name'] or f'WEST native material {m["id"]}','pbrMetallicRoughness':pbr,'doubleSided':m['side']!=0,'extras':{'nativeSourceMaterial':m['id'],'sourceFallbackMineral':fallback}}
 for key,kind,dst in [('map','base','baseColorTexture'),('roughnessMap','rough','metallicRoughnessTexture'),('normalMap','normal','normalTexture'),('emissiveMap','emissive','emissiveTexture')]:
  v=maps.get(key)
  if v and safe(v):
   obj=info(v,kind,uvid(v))
   if key=='normalMap':obj['scale']=sum(m['normalScale'])/2;gm[dst]=obj
   elif key=='emissiveMap':gm[dst]=obj
   else:pbr[dst]=obj
  elif v:excluded.append({'mesh':mesh['id'],'slot':key,'sourceBasename':Path(v['source'] or '').name,'reason':'no rights-cleared texture or unsupported derivative'})
 if m['alphaTest']>0:gm.update(alphaMode='MASK',alphaCutoff=m['alphaTest'])
 elif m['transparent'] or alpha<.999:gm['alphaMode']='BLEND'
 ev=[max(0,x*m['emissiveIntensity']) for x in m['emissive']];em=max(ev)
 if em>0:
  strength=max(1.,em);gm['emissiveFactor']=[x/strength for x in ev]
  if strength>1:gm.setdefault('extensions',{})['KHR_materials_emissive_strength']={'emissiveStrength':strength};ext.add('KHR_materials_emissive_strength')
 if m['clearcoat']>0:gm.setdefault('extensions',{})['KHR_materials_clearcoat']={'clearcoatFactor':m['clearcoat'],'clearcoatRoughnessFactor':m['clearcoatRoughness']};ext.add('KHR_materials_clearcoat')
 if m['transmission']>0:gm.setdefault('extensions',{})['KHR_materials_transmission']={'transmissionFactor':m['transmission']};ext.add('KHR_materials_transmission')
 if m['ior']!=1.5:gm.setdefault('extensions',{})['KHR_materials_ior']={'ior':m['ior']};ext.add('KHR_materials_ior')
 # Custom dynamic source shader (bakes/reflectance) not transferable;
 # genuinely authored PBR maps and original surfaces are retained.
 if len(channels)>4:raise RuntimeError('too many independent source UV channels')
 if not channels and 'uv' in mesh['uv']:channels=[binarr(mesh['uv']['uv'],'<f4',(-1,2))]
 # Bit-exact all active PBR attributes indexed dedup. Native source triangle order retained.
 pack=np.ascontiguousarray(np.column_stack([P,N,*channels]),dtype='<f4')
 raw=pack.view(np.dtype((np.void,pack.shape[1]*4))).reshape(-1)
 _,first,inv=np.unique(raw,return_index=True,return_inverse=True)
 unique=pack[first];newI=inv[I].astype('<u4');assert np.array_equal(unique[newI],pack[I])
 nV=len(unique);vertsBefore+=len(P);vertsAfter+=nV;total+=mesh['triangles'];bounds.append((P.min(axis=0),P.max(axis=0)))
 attrs={'POSITION':acc(unique[:,:3],'VEC3',5126,34962,True),'NORMAL':acc(unique[:,3:6],'VEC3',5126,34962)}
 for i in range(len(channels)):attrs['TEXCOORD_'+str(i)]=acc(unique[:,6+i*2:8+i*2],'VEC2',5126,34962)
 if nV<=65536:idx=acc(newI.astype('<u2'),'SCALAR',5123,34963)
 else:idx=acc(newI,'SCALAR',5125,34963)
 matkey=json.dumps(gm,sort_keys=True)
 if matkey not in material_cache:material_cache[matkey]=len(matrows);matrows.append(gm)
 material=material_cache[matkey]
 name=f'{mesh["root"]} / {mesh["name"]} {mesh["id"]:03}'
 meshrows.append({'name':name,'primitives':[{'attributes':attrs,'indices':idx,'material':material,'mode':4}],'extras':{'sourceMesh':mesh['id'],'sourceTriangles':mesh['triangles']}})
 nodes.append({'name':name,'mesh':len(meshrows)-1})
 if mesh['id']%25==0:print('mesh',mesh['id'],'triangles',total,'vertex bytes',len(b),flush=True)
assert total==s['triangles']
js={'asset':{'version':'2.0','generator':'Shanghai Phase2 WEST native metric consolidation; exact source geometry and rights-gated PBR'},'scene':0,'scenes':[{'nodes':list(range(len(nodes))),'name':'Shared metric WEST heritage'}],'nodes':nodes,'meshes':meshrows,'materials':matrows,'buffers':[{'byteLength':len(b)}],'bufferViews':views,'accessors':accessors,'images':images,'textures':textures,'samplers':samplers,'extensionsUsed':sorted(ext),'extras':{'worldAxis':'absolute E/up/S','sourceOrigin':s['origin'],'sourceProxySuppressIds':s['sourceIds'],'sourceTriangles':total}}
j=json.dumps(js,separators=(',',':'),ensure_ascii=False).encode();j+=b' ' *((-len(j))%4);b.extend(b'\0' *((-len(b))%4));file=a.out/'metric-west-heritage.glb'
with file.open('wb') as f:f.write(struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(b)));f.write(struct.pack('<II',len(j),0x4e4f534a));f.write(j);f.write(struct.pack('<II',len(b),0x004e4942));f.write(b)
minv=np.min(np.array([x[0] for x in bounds]),axis=0).tolist();maxv=np.max(np.array([x[1] for x in bounds]),axis=0).tolist()
report={'schema':1,'filename':file.name,'glbSHA256':sha(file.read_bytes()),'glbBytes':file.stat().st_size,'metricContextSHA256':sha(a.metric_context.read_bytes()),'sourceNativeSHA256':sha((a.native/'native-scene.json').read_bytes()),'worldAxis':'absolute E/up/S; Blender E/N/up; ground datum zero','rootProxySuppressIDs':s['sourceIds'],'remainingRootWestProxyIDs':sorted(west-set(s['sourceIds'])),'sourceBuildingGrades':s['sourceBuildings'],'nativeTriangles':total,'nativeMeshes':len(meshrows),'materials':len(matrows),'nativeVertices':vertsBefore,'deduplicatedVertices':vertsAfter,'normalUnitMaxError':maxNormalErr,'boundsEUpS':[minv,maxv],'rightsClearTextureSourcePins':list(assets.values()),'excludedTextureSlots':excluded,'limitations':'No warped site-photo assets, nonredistributable source textures or custom analytic/baked site lighting. Source mesh geometry preserved with rigid building datum normalization. Authored dusk-mode emissive scalar PBR and original glazing opacity preserved. No hardware FPS claim.'}
(a.out/'metric-west-exclusions.json').write_text(json.dumps({'schema':1,'metricContextSHA256':report['metricContextSHA256'],'rootProxySuppressIDs':report['rootProxySuppressIDs'],'remainingRootWestProxyIDs':report['remainingRootWestProxyIDs'],'glbSHA256':report['glbSHA256'],'worldAxis':report['worldAxis']},indent=2)+'\n')
(a.out/'metric-west-report.json').write_text(json.dumps(report,indent=2)+'\n')
print(json.dumps({k:report[k] for k in ('glbBytes','glbSHA256','nativeTriangles','nativeMeshes','materials','nativeVertices','deduplicatedVertices','boundsEUpS')},indent=2))
