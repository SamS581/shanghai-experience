"""One CPU, source-geometry ray integration; never calls renderer or bake.
Exact area light source convention; opaque blocker bound and transparent-
uncertain upper bound; full raw source AOV independent diagnostic, no gain.
"""
import bpy,sys,math,time,json,hashlib,argparse
from pathlib import Path
import numpy as np
from mathutils import Vector
sys.path.insert(0,str(Path(__file__).parent));from phb2_direct_area_integral_v1 import white_lambert_terms
ap=argparse.ArgumentParser();ap.add_argument('--samples',type=Path,required=True);ap.add_argument('--fixture-audit',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--levels',type=int,nargs='+',default=[8,16,32]);a=ap.parse_args(sys.argv[sys.argv.index('--')+1:]);a.out.mkdir(parents=True,exist_ok=True)
sha=lambda p:hashlib.sha256(p.read_bytes()).hexdigest()
assert bpy.app.version[:3]==(4,3,2) and sha(Path(bpy.data.filepath))=='30e870f598a453e28fdc53c1d10a5610647c3b971b2017f4a9dec807d6ccd29e'
s=bpy.context.scene;s.render.threads_mode='FIXED';s.render.threads=1;assert len([o for o in s.objects if o.type=='MESH'])==117
meshtri=sum(len(o.data.polygons) for o in s.objects if o.type=='MESH');assert meshtri==871227
raw=json.loads(a.samples.read_text());assert raw['sourceCeramicMaskPixels']==718
fixtureaudit={q['name']:q for q in json.loads(a.fixture_audit.read_text())['lights']};t=time.monotonic()

def light_description(o):
 c=o.matrix_world.translation;rot=o.matrix_world.to_quaternion();l=o.data;assert l.shape=='RECTANGLE' and not l.use_nodes and l.use_shadow
 return {'name':o.name,'center':list(c),'axisU':list(rot@Vector((1,0,0))),'axisV':list(rot@Vector((0,1,0))),'direction':list(rot@Vector((0,0,-1))),'width':float(l.size),'height':float(l.size_y),'spread':float(l.spread),'energy':float(l.energy),'color':list(l.color)}
lights=[light_description(o) for o in s.objects if o.type=='LIGHT' and o.data.type=='AREA'];assert len(lights)==306 and len(fixtureaudit)==306
sourceOtherLights=[o.name for o in s.objects if o.type=='LIGHT' and o.data.type!='AREA'];assert len(sourceOtherLights)==10
maxpos=maxaim=maxdim=maxenergy=0.
for l in lights:
 q=fixtureaudit[l['name']];diff=np.linalg.norm(np.asarray(q['pos'])-l['center']);maxpos=max(diff,maxpos)
 d=np.asarray(q['aim'])-q['pos'];d/=np.linalg.norm(d);maxaim=max(maxaim,np.linalg.norm(d-l['direction']));maxdim=max(maxdim,abs(l['width']-q['widthM']),abs(l['height']-q['depthM']),abs(l['spread']-math.radians(q['spreadDeg'])));maxenergy=max(maxenergy,abs(l['energy']-q['renderRelativeW']));assert np.linalg.norm(np.cross(l['axisU'],l['axisV'])+np.array(l['direction']))<1e-6
assert maxpos<1e-6 and maxaim<1e-5 and maxdim<1e-6 and maxenergy<1e-5
print('Exact 306 area sources registered',maxpos,maxaim,maxdim,maxenergy,flush=True)
(a.out/'phb2-direct-area-fixtures.json').write_text(json.dumps({'fixtures':lights,'sourceMaxPositionErrorM':maxpos,'sourceMaxDirectionError':maxaim,'sourceMaxDimensionsError':maxdim,'sourceMaxEnergyError':maxenergy},indent=2))
# Independent synthetic relative receiver light from the exact authored script;
# no new light/receiver geometry, render, or bake, only source analytic rays.
C=Vector((.55,.18,1.8));rot=Vector((-.5,-.2,-1.8)).to_track_quat('-Z','Y');synth={'name':'Synthetic exact 60 relative-unit source','center':list(C),'axisU':list(rot@Vector((1,0,0))),'axisV':list(rot@Vector((0,1,0))),'direction':list(rot@Vector((0,0,-1))),'width':1.,'height':.6,'spread':math.pi,'energy':60.,'color':[1.,.85,.7]}
synthrows=[]
for m in raw['syntheticReceiverSamples']:
 p=m['P'];v=white_lambert_terms(p,[[0,0,1]],synth,32);_,_,_,terms=v;pred=terms[:,0,:].sum(0);synthrows.append({**m,'predictedUncoloredRGB':pred.tolist()})
def mat_uncertain(ob,idx):
 if not ob.visible_shadow:return 1,'invisible-shadow'
 if idx<0 or idx>=len(ob.data.polygons):return 2,'unknown-face'
 materialid=ob.data.polygons[idx].material_index
 if materialid>=len(ob.data.materials):return 2,'unknown-material'
 m=ob.data.materials[materialid]
 if not m or not m.use_nodes:return 0,'opaque'
 for nd in m.node_tree.nodes:
  if nd.type=='BSDF_TRANSPARENT':return 2,'transparent-node'
  if nd.type=='BSDF_PRINCIPLED':
   t=nd.inputs.get('Transmission Weight');alpha=nd.inputs.get('Alpha')
   if t and (t.is_linked or t.default_value>0):return 2,'transmission-node'
   if alpha and (alpha.is_linked or alpha.default_value<1):return 2,'alpha-node'
 return 0,'opaque'
dep=bpy.context.evaluated_depsgraph_get();W,H=640,410;orig=s.camera.location;rot=s.camera.rotation_euler.to_quaternion();forward=rot@Vector((0,0,-1));xaxis=rot@Vector((1,0,0));yaxis=rot@Vector((0,1,0));fov=s.camera.data.angle_y;sc=math.tan(fov/2);EPS=0.00015
counts={'rays':0,'opaqueBlockers':0,'uncertainTransparentBlockers':0,'invisibleShadowSkips':0,'rayWalkCap':0};uncertainobjs={}

def visibility(P,Ng,endpoint):
 o=Vector(P)+Vector(Ng)*EPS;q=Vector(endpoint)-o;dist=q.length;D=q.normalized();remain=dist-EPS;lower=True
 counts['rays']+=1
 if remain<=EPS:return False,False
 for repeat in range(12):
  hit,loc,n,idx,obj,mat=s.ray_cast(dep,o,D,distance=remain)
  if not hit:return lower,True
  k,why=mat_uncertain(obj,idx)
  if k==0:counts['opaqueBlockers']+=1;return False,False
  if k==1:counts['invisibleShadowSkips']+=1
  else:
   lower=False;counts['uncertainTransparentBlockers']+=1;uncertainobjs[(obj.name,why)]=uncertainobjs.get((obj.name,why),0)+1
  step=(loc-o).length+EPS;o=loc+D*EPS;remain-=step
  if remain<=EPS:return lower,True
 counts['rayWalkCap']+=1;return False,True

def evaluate(p,Ng,Ns,N):
 normals=np.array([Ng,Ns],dtype=float);unocc=np.zeros((2,3));lo=unocc.copy();hi=unocc.copy();active=0;nray=0
 for l in lights:
  q=white_lambert_terms(p,normals,l,N)
  if q is None:continue
  coords,L,dist,terms=q
  # Cycles reflective BSDF never receives from its backside geometric normal.
  valid=(L@Ng)>0
  valid&=(terms.sum(axis=(1,2))>0)
  if not valid.any():continue
  active+=1;terms=terms[valid];coords=coords[valid];unocc+=terms.sum(0);nray+=len(terms)
  a=np.zeros(len(terms),bool);b=a.copy()
  for i,q in enumerate(coords):a[i],b[i]=visibility(p,Ng,q)
  lo+=terms[a].sum(0);hi+=terms[b].sum(0)
 return {'activeFixtures':active,'visibilitySamples':nray,'unoccludedWhiteDiffuseRGB':unocc.tolist(),'opaqueBoundWhiteDiffuseRGB':lo.tolist(),'uncertainClearBoundWhiteDiffuseRGB':hi.tolist()}
results=[]
for i,r in enumerate(raw['samples']):
 xx=(2*(r['x']+.5)/W-1)*(W/H)*sc;yy=(1-2*(r['y']+.5)/H)*sc;ray=(forward+xx*xaxis+yy*yaxis).normalized();hit,p,Ng,idx,obj,mat=s.ray_cast(dep,orig,ray,distance=400.)
 assert hit and obj.name=='SRC117 PHB2 ceramic' and abs((p-orig).dot(forward)-r['nativeDepthForward'])<.002,(i,obj.name if hit else 'miss')
 Ng=np.array(Ng.normalized());E=np.array((orig-p).normalized());Ng=Ng if Ng@E>0 else -Ng # source receiver visible face orientation
 Ns=np.array(r['actualShadingNormal'],float);norm=np.linalg.norm(Ns);Ns=Ns/norm if norm>1e-8 else Ng
 # Test normal convention independently; do not silently fit position or direct radiance.
 dot=float(Ng@Ns);row={**r,'point':list(p),'geometricNormal':Ng.tolist(),'aovNormalNormalized':Ns.tolist(),'aovNormalGeometricDot':dot,'geometryFace':idx,'levels':{}}
 for N in a.levels:row['levels'][str(N)]=evaluate(np.array(p),Ng,Ns,N)
 results.append(row);print('sample',i+1,'of',len(raw['samples']),'normal dot',round(dot,4),'fixtures',row['levels'][str(a.levels[-1])]['activeFixtures'],'rays',counts['rays'],'secs',round(time.monotonic()-t,2),flush=True)
 (a.out/'phb2-direct-area-native-partial.json').write_text(json.dumps({'rows':results,'counts':counts},indent=2))
report={'scope':'No render or bake; source packed geometry, exact native source 306 area fixture positions/orientations/power/color & Cycles normalized angular spread; Lambert E/pi approximation, opaque visibility bound plus optimistic unknown-transparent bound, no measured photometry. AOV shading normal sampled from matched camera used only as diagnostic alternative to independent geometric normal; actual AOV includes source world/street and Principled material/MC; not exact Cropped direct fixture-only render.','packedSourceSHA256':sha(Path(bpy.data.filepath)),'sourceSamplesSHA256':sha(a.samples),'sourceFixtureAuditSHA256':sha(a.fixture_audit),'meshTriangles':meshtri,'lightsTotal':316,'areaFixtures':306,'excludedNonAreaLights':sourceOtherLights,'excludedWorld':True,'sourceExact':{'posM':maxpos,'directionError':maxaim,'dimensionsSpread':maxdim,'energy':maxenergy},'levels':a.levels,'rows':results,'syntheticReceiverRows':synthrows,'counts':counts,'uncertainObjects':[{'object':k[0],'kind':k[1],'hits':v} for k,v in sorted(uncertainobjs.items(),key=lambda x:-x[1])],'seconds':time.monotonic()-t,'rendered':False}
(a.out/'phb2-direct-area-native-report.json').write_text(json.dumps(report,indent=2));print('DONE',json.dumps({'seconds':report['seconds'],'counts':counts}),flush=True)
