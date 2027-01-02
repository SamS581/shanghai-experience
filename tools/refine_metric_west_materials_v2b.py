"""Phase2 WEST V2 material-only derivative of exact consolidated native GLB.
Geometry positions/normal/index/UV streams unchanged. No source photo pixels.
Uses source-relative Peace granite statistics and native source optical roles."""
import argparse,hashlib,io,json,struct
from pathlib import Path
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('baseline',type=Path);ap.add_argument('native_scene',type=Path);ap.add_argument('source_runtime',type=Path);ap.add_argument('out',type=Path);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
sha=lambda b:hashlib.sha256(b).hexdigest()
raw=a.baseline.read_bytes();assert sha(raw)=='e03208946e140b4e1f41f18f5c5d6c8685efbc91d34d674e341aaa49e4108699'
S=json.loads(a.native_scene.read_text());assert S['triangles']==1552693
l=struct.unpack_from('<I',raw,12)[0];g=json.loads(raw[20:20+l]);b=bytearray(raw[28+l:]);initial=len(b);assert len(b)==g['buffers'][0]['byteLength'] or len(b)-g['buffers'][0]['byteLength']<4
M={m['extras']['nativeSourceMaterial']:m for m in g['materials']};source={m['id']:m for m in S['materials']};assert len(M)==235
# Independent native-source geometry exactly preserved: original BIN prefix
# remains byte-identical; only materials, new colors, additional image views.
def add_view(data,target=None):
 while len(b)%4:b.append(0)
 q={'buffer':0,'byteOffset':len(b),'byteLength':len(data)}
 if target:q['target']=target
 i=len(g['bufferViews']);g['bufferViews'].append(q);b.extend(data);return i
def acc(a):
 av={'bufferView':add_view(a.tobytes(),34962),'componentType':5121,'normalized':True,'count':int(a.shape[0]),'type':'VEC4'}
 i=len(g['accessors']);g['accessors'].append(av);return i
def readpos(i):
 q=g['accessors'][i];v=g['bufferViews'][q['bufferView']];return np.frombuffer(b[v['byteOffset']:v['byteOffset']+v['byteLength']],'<f4').reshape(-1,3)
def srgb_to_lin(a):return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def lin_to_srgb(a):return np.where(a<=.0031308,12.92*a,1.055*np.maximum(a,0)**(1/2.4)-.055)
def hexlin(c):return srgb_to_lin(np.array([int(c[i:i+2],16)/255 for i in (0,2,4)])).tolist()
def source_emission(id):
 m=source[id];return (np.array(m['emissive'])*m['emissiveIntensity']).tolist()
# Explicit source plan pins. Source-relative only, no direct source texture transfer.
photo=a.source_runtime/'reference/peace-granite-relative-v1.json';P=json.loads(photo.read_text());assert P['source']['sha256']=='87ca31ae17e9e53302c0dd83af437ad2d7cecc056d71fbabd7289ee36a6ad056'
means=np.array([v['meanLinear'] for v in P['channels']]);relative=means/means.mean()
assert len(relative)==4 and relative.min()>.8 and relative.max()<1.2
face=json.loads((a.source_runtime/'reference/nanjing-hotel-approach-hn1.json').read_text())['peace'];A=np.array(face['fromEN']);U=np.array(face['toEN'])-A;U/=np.linalg.norm(U)
# Source HR2 course/block period 0.45 x1.04m. Source measured stone mean ratios
# are assigned deterministically to block locations; upper stone influence
# reduced because only lower surfaces were source sampled. Exact native
# HR2 wet-splash base darkening .065*exp(-2.7*y) retained. No photo pixels.
granite_ids={51,62,77,81,85,86};gstats=[]
# Reinforce physically tiled stone grain by using native HR2 base with centered
# brightness headroom for source-relative vertex pigment. Net mean no global boost.
gain=1.16;image_cache={}
def granite_texture(texture_idx):
 t=g['textures'][texture_idx];imsrc=t['source'];k=(imsrc,t['sampler'])
 if k in image_cache:return image_cache[k]
 q=g['images'][imsrc];v=g['bufferViews'][q['bufferView']];old=bytes(b[v['byteOffset']:v['byteOffset']+v['byteLength']]);im=Image.open(io.BytesIO(old)).convert('RGBA');z=np.asarray(im).copy();lin=srgb_to_lin(z[:,:,:3].astype(float)/255)
 # Keep source native warmth, subtract only 15% chroma departure from luma,
 # consistent with actual warm-gray source not orange/blue-pigmented stone.
 Y=lin@np.array([.2126,.7152,.0722]);lin=(.85*lin+.15*Y[:,:,None])*gain
 z[:,:,:3]=np.rint(np.clip(lin_to_srgb(np.clip(lin,0,1))*255,0,255)).astype('uint8')
 o=io.BytesIO();Image.fromarray(z,'RGBA').save(o,format='PNG',compress_level=4);new=o.getvalue();ind=len(g['images']);g['images'].append({'name':'Native HR2 granite source-relative headroom (authored no photo pixels)','mimeType':'image/png','bufferView':add_view(new)});tind=len(g['textures']);g['textures'].append({'source':ind,'sampler':t['sampler']});image_cache[k]=tind;return tind
def hash_grid(i,j):
 q=np.sin(i*12.9898+j*78.233)*43758.5453;q=q-np.floor(q);return relative[np.minimum(3,np.floor(q*4).astype(int))]
for mesh in g['meshes']:
 prim=mesh['primitives'][0];m=g['materials'][prim['material']];id=m['extras']['nativeSourceMaterial']
 if id not in granite_ids:continue
 assert 'hr2-granite-color' in source[id]['maps']['map']['source']
 xyz=readpos(prim['attributes']['POSITION']);y=np.maximum(0,xyz[:,1].astype(float));u=(xyz[:,[0,2]].astype(float)-A)@U
 # Preserve steady block-course grain; smoothly interpolate at native mesh
 # corners (not a fake crack or image). Upper extrapolation bounded to 65%.
 course=np.floor(y/.45);block=np.floor((u+np.mod(course,2)*.52)/1.04)
 amp=np.where(y<=7.5,1.0,.65)
 fac=(1+amp*(hash_grid(course,block)-1))*(1-.065*np.exp(-y*2.7))
 rgb=np.rint(np.clip(fac/gain,0,1)*255).astype('uint8');rgba=np.column_stack([rgb,rgb,rgb,np.full_like(rgb,255)])
 prim['attributes']['COLOR_0']=acc(rgba)
 gstats.append({'mesh':mesh['name'],'sourceMaterial':id,'vertices':len(xyz),'multiplierMinMeanMax':[float(fac.min()),float(fac.mean()),float(fac.max())]})
for id in granite_ids:
 m=M[id];t=m['pbrMetallicRoughness']['baseColorTexture'];t['index']=granite_texture(t['index']);m['extras']['westMaterialRole']='source-relative warm grey granite';m['name']+=' | source-aware granite'
# Exact source source pane types (native custom thin-pane optics retained).
# Promoted formerly warm opaque panes now use neutral ordinary glass and the
# existing separate backing. Native source 7's distinct behind-pane warm
# backing source 6 receives original radiance, not glowing glass.
glass_roles={22:'palace',58:'peace'}
warm_panes={7:4,103:47,105:47,177:169,178:169,219:214,226:214,172:169,184:169}
for id,peer in warm_panes.items():
 src=source[peer];m=M[id];p=m['pbrMetallicRoughness'];p['baseColorFactor']=src['color']+[float(src['opacity']) if src['opacity']<1 else .32];p['metallicFactor']=min(.10,src['metalness']);p['roughnessFactor']=max(.10,min(.22,src['roughness']));m['alphaMode']='BLEND';m['doubleSided']=True;m.setdefault('extensions',{})['KHR_materials_clearcoat']={'clearcoatFactor':.55,'clearcoatRoughnessFactor':.18}
 glass_roles[id]='ordinary'
if 'KHR_materials_clearcoat' not in g['extensionsUsed']:g['extensionsUsed'].append('KHR_materials_clearcoat')
# V9/neighbor opaque colored panels represented a lit-pane expedient in the
# old renderer. All emissive glass is removed; only distinct physical source
# fixtures and behind-glass room backings regain mode-dependent emission.
fixtures={32,42,57,67,109,116,163,210,37,135}
architecture_wash={176,186,227,230,30,187,120}
emit=[];removed=[]
for id,m in M.items():
 v=np.array(source_emission(id))
 if id==6:v=np.array(source_emission(7))
 if 'emissiveFactor' in m or 'KHR_materials_emissive_strength' in m.get('extensions',{}):
  m['emissiveFactor']=[0.,0.,0.];m.get('extensions',{}).pop('KHR_materials_emissive_strength',None)
  if not m.get('extensions'):m.pop('extensions',None)
 if np.max(v)<1e-6:continue
 if id in warm_panes or id in architecture_wash or (source[id]['transparent'] and id not in fixtures):
  removed.append({'id':id,'priorEmission':v.tolist(),'reason':'glazing or inferred matte wash; physical emission not carried'})
  continue
 # Source room/clock/backing emissivity is an authored indirect appearance
 # proxy, not a luminaire. Bound at .30; no bloom for matte or glass.
 if id not in fixtures:
  v*=min(1.,.30/max(v.max(),1e-6));role='interior-backdrop-or-low-luminance-source'
 else:role='physical-fixture-or-authored-sign'
 m.setdefault('extras',{})['westNightEmission']={'linearRGB':v.tolist(),'role':role,'duskScale':1,'nightScale':1.16}
 if id in fixtures:m['extras']['fixture']=True
 m['emissiveFactor']=[0.,0.,0.]
 emit.append({'id':id,'role':role,'nightEmissionRGB':v.tolist()})
for id,kind in glass_roles.items():
 m=M[id];m['extras']['westGlassModel']=kind;m['name']+=' | source Fresnel pane';m['emissiveFactor']=[0.,0.,0.];m['extras'].pop('westNightEmission',None);m['extras'].pop('fixture',None)
# Never expose a stale emitting extension with no use.
if not any('KHR_materials_emissive_strength' in m.get('extensions',{}) for m in M.values()):g['extensionsUsed']=[x for x in g['extensionsUsed'] if x!='KHR_materials_emissive_strength']
# Exact unchanged source binary (all native geometries and old textures) and
# same geo map/triangle counts; added attributes only.
assert b[:initial]==raw[28+l:]
g['asset']['generator']='Shanghai Phase2 WEST native source geometry, material-response V2'
g['buffers'][0]['byteLength']=len(b)
g['extras']['sourceMaterialRevision']='WestV2b Granite/optics, actual visual selection pending'
j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' '*((-len(j))%4);b.extend(b'\0'*((-len(b))%4))
out=a.out/'metric-west-heritage-v2b.glb'
with out.open('wb') as f:f.write(struct.pack('<III',0x46546c67,2,12+8+len(j)+8+len(b)));f.write(struct.pack('<II',len(j),0x4e4f534a));f.write(j);f.write(struct.pack('<II',len(b),0x004e4942));f.write(b)
r={'schema':1,'baselineSHA256':sha(raw),'candidateSHA256':sha(out.read_bytes()),'candidateBytes':out.stat().st_size,'originalBinaryPrefixBytes':initial,'originalBinaryPrefixSHA256':sha(raw[28+l:]),'originalGeometryByteIdentical':True,'nativeTriangles':1552693,'nativeMeshes':246,'sourceGraniteStatisticsSHA256':sha(photo.read_bytes()),'sourceGraniteMeanRelative':relative.tolist(),'sourceGraniteProofSource':P['source']['title'],'graniteSourceRoleIds':sorted(granite_ids),'graniteMeshStats':gstats,'sourceChromeGlassRoles':glass_roles,'emissionRoles':emit,'removedEmissions':removed,'actualPrimaryRenderVerified':False,'selected':False,'limits':'Material candidate only; bound source-relative stone pigment, no photographic pixels, unchanged source triangles/UV/index. Primary shared-light day sky may still require correction. Third-party source photo only statistics, not copied maps.'}
(a.out/'metric-west-material-v2b-proof.json').write_text(json.dumps(r,indent=2)+'\n');print(json.dumps({k:r[k] for k in ('candidateSHA256','candidateBytes','nativeTriangles','originalGeometryByteIdentical','sourceGraniteMeanRelative','sourceChromeGlassRoles')},indent=2));print('granite meshes',len(gstats),'emitter roles',len(emit),'removed',len(removed))
