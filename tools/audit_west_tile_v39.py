from pathlib import Path
import hashlib,json,math,io
import numpy as np
from PIL import Image
root=Path('../dusk-combined');out=Path('west-tile-candidates');out.mkdir(exist_ok=True)
report=json.load(open(root/'private-review/v39-full/report.json'))
def sha(b):return hashlib.sha256(b).hexdigest()
raw=(root/'private-review/v39-full/report.json').read_bytes()
records=[];totals={};seen={};dupes=[]
for row in report['httpTransfer']:
 p=row['path'].split('?')[0].lstrip('/');size=row['contentLength']
 if p.endswith('.html'):group='html'
 elif p.startswith('dist/'):group='esm'
 elif p.endswith('pudong-architectural-heroes-meshopt.glb'):group='skyline_GLTF'
 elif p.startswith(('private-assets/pudong-','private-assets/ifc-','private-assets/bank-tree','private-assets/sky-hdri')):group='skyline_ancillary'
 elif p.startswith('bank12-stone'):group='bank12'
 elif p.startswith('heritage-v12-assets'):group='wetstone'
 elif p.startswith('f10-assets'):group='river_near'
 elif p.startswith('private-assets/lighting-v30'):group='HDR'
 elif p.startswith('private-assets/f03-textures'):group='F03_aliases'
 else:group='west_retained'
 totals[group]=totals.get(group,0)+size
 f=root/p
 digest=None
 if f.exists():
  data=f.read_bytes();assert len(data)==size,(p,size,len(data));digest=sha(data)
  if digest in seen:dupes.append(dict(alias=p,canonical=seen[digest],bytes=size,sha256=digest))
  else:seen[digest]=p
 records.append(dict(path=p,bytes=size,group=group,sha256=digest))
assert sum(totals.values())==report['httpTransferDeclaredBytes']
# Actual progressive variants are derivative PBR maps only, not replacements of any geometry/UV.
# Color and roughness resized with conservative Lanczos. Tangent normal renormalized after sampling.
# Lossless WebP (verify exact decoded pixels), preserves average source response; no selected visuals.
candidates=[]
for p in sorted([*root.glob('bank12-stone/*.webp'),*root.glob('heritage-v12-assets/*.webp')]):
 orig=p.read_bytes();im=Image.open(io.BytesIO(orig)).convert('RGB');assert im.size==(2048,2048)
 role='normal' if ('normal' in p.name or 'nor_gl' in p.name) else 'roughness' if ('rough' in p.name) else 'color'
 for side in [256,512,1024]:
  # Color source linear-average resize; other maps are data channels.
  ar=np.asarray(im).astype(np.float32)/255
  if role=='color':
   ar=np.where(ar<=.04045,ar/12.92,((ar+.055)/1.055)**2.4)
  def resample(data):
   return np.stack([np.asarray(Image.fromarray(data[:,:,i],mode='F').resize((side,side),Image.Resampling.LANCZOS)) for i in range(3)],axis=-1)
  a=resample(ar)
  if role=='normal':
   a=a*2-1;n=np.maximum(np.linalg.norm(a,axis=-1,keepdims=True),1e-8);a=(a/n)*.5+.5
  elif role=='color':a=np.where(a<=.0031308,np.maximum(a,0)*12.92,1.055*np.maximum(a,0)**(1/2.4)-.055)
  a=np.round(np.clip(a,0,1)*255).astype(np.uint8)
  target=out/f'{p.parent.name}--{p.stem}--{side}.webp'
  Image.fromarray(a).save(target,'WEBP',lossless=True,method=6)
  assert np.array_equal(a,np.asarray(Image.open(target).convert('RGB')))
  candidates.append(dict(source=p.relative_to(root).as_posix(),sourceSha256=sha(orig),sourceBytes=len(orig),sourceDimensions=[2048,2048],role=role,px=side,target=target.as_posix(),bytes=target.stat().st_size,sha256=sha(target.read_bytes()),decodedPixelSha256=sha(a.tobytes())))
# Native V39 eye-height actual EN camera, true map source building rings and route coordinates. Distances are point-to-polygon edges.
origin=report['frames'][0]['view']['worldEN'][:2]
def segdist(p,a,b):
 v=np.array(b)-np.array(a);q=np.array(p)-np.array(a);t=float(np.clip(q@v/max(v@v,1e-16),0,1));return float(np.linalg.norm(q-t*v))
def ringdist(p,r):return min(segdist(p,a,b) for a,b in zip(r,r[1:]+r[:1]))
data=json.load(open(root/'.slice-hn1/reference/bund-heritage-source.json'))['buildings']
rings=[dict(id=b['id'],name=b.get('name'),distanceAtInitialM=round(ringdist(origin,b['ring']),3)) for b in data]
nanjing=json.load(open(root/'reference/nanjing-east-approach-v1.json'))
# V39 geometry uses actual whole deck triple; V35 selected Nanjing surface replaces bank12 base.
codeV36=506047 # previous emitted ESM graph Brotli source proof; V39 exact split not yet built.
def scenario(side):
 proxy=sum(c['bytes'] for c in candidates if c['px']==side)
 # These projected totals are explicitly unverified: defer F03 aliases (same exact bytes retained in west), F10 near ripple, other two HDR modes;
 # keep entire skyline ancillary, all west assets and exact geometry. Initial bank12/wetstone native proxy texture, no geometry removed.
 full=502+3565992+totals['skyline_ancillary']+totals['west_retained']-15984+codeV36+529457+proxy
 return dict(textureSidePx=side,textureBytes=proxy,projectedFirstLoadBytes=full,over12MiBBytes=full-12*2**20,codeEstimateFromV36Brotli=codeV36,needsFurtherReduction=True)
proof={'schema':'west-tile-dependency-plan-v1','baselineV39ActualHttpReportSHA256':sha(raw),'baselineDeclaredBytes':report['httpTransferDeclaredBytes'],'baselineTotals':totals,'baselineExactDuplicateBytes':sum(x['bytes'] for x in dupes),'duplicates':dupes,'actualNanjingInitialEN':origin,'sourceMappedBuildingDistances':rings,'sourceRouteArcM':nanjing['selectedArcM'],'actualExistingSupport':{k:report[k] for k in ('nanjing','connector','terminal')},'records':records,'materials':candidates,'projectedScenarios':[scenario(s) for s in (256,512,1024)],'limits':'Not selected. Native dimensions/texture byte proof only; actual full first view, free-look/translation, mode gates and wire cold-load still required. Geometry unchanged and retained, no scene-visibility deletion. Existing V39 warm mode/probe readiness remains unchanged.'}
Path('west-tile-dependency-plan-v1.json').write_text(json.dumps(proof,indent=2)+'\n')
print(json.dumps({k:proof[k] for k in ('baselineTotals','baselineExactDuplicateBytes','actualNanjingInitialEN','sourceMappedBuildingDistances','projectedScenarios')},indent=2))

