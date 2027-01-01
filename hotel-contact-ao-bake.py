"""Blender 4.3.2 headless CPU BVH, local ambient-only visibility. Exact source data from export."""
import bpy,sys,os,json,hashlib,math,time
from pathlib import Path
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
ROOT=Path('../ao-native'); manifest=json.loads((ROOT/'native-input.json').read_text())
R=.35; EPS=.004; MIN_HIT=.005; SAMPLES=48
def read(a,dtype,shape=None):
 b=(ROOT/a['name']).read_bytes()
 if len(b)!=a['bytes'] or hashlib.sha256(b).hexdigest()!=a['sha256']:raise RuntimeError('input hash mismatch')
 q=np.frombuffer(b,dtype=dtype)
 return q.reshape(shape) if shape else q
def make_bvh():
 verts=[];faces=[];owners=[];off=0
 for r in manifest['rows']:
  p=read(r['position'],'<f4',(-1,3)); f=read(r['indices'],'<u4',(-1,3))
  us,inv=np.unique(f.reshape(-1),return_inverse=True)
  verts.extend(map(tuple,p[us])); faces.extend(map(tuple,inv.reshape(-1,3)+off));owners.extend([r['id']]*len(f));off+=len(us)
 return BVHTree.FromPolygons(verts,faces,all_triangles=True,epsilon=0),np.asarray(owners,dtype=np.int16)
def directions(n=48,phase=0):
 # Cosine-weighted hemisphere, deterministic golden-angle strata.
 return [(math.sqrt((i+.5)/n)*math.cos(i*2.399963229728653+phase),math.sqrt((i+.5)/n)*math.sin(i*2.399963229728653+phase),math.sqrt(1-(i+.5)/n)) for i in range(n)]
dirs=directions(SAMPLES)
def one(tree,p,n,ds=dirs,trace=False):
 p=Vector(p);n=Vector(n);n.normalize()
 a=Vector((0,1,0) if abs(n.y)<.9 else (1,0,0));u=n.cross(a).normalized();v=n.cross(u);origin=p+n*EPS
 occ=0.;hits=0;rejected=0;far=0;proof=[]
 for x,y,z in ds:
  d=u*x+v*y+n*z
  o=origin; travel=0.
  for attempt in range(3):
   loc,no,idx,dist=tree.ray_cast(o,d,R-travel)
   if loc is None:break
   # Numerical/counting guard: source-plane intersections and closer than
   # 5 mm after outward offset cannot darken the sample.
   if dist>=MIN_HIT and (loc-p).dot(n)>EPS*.5:
    total=travel+dist
    if total<R:
     w=(1-total/R)**2;occ+=w;hits+=1
     if trace:proof.append((int(idx),round(float(total),6),round(float(w),6)))
    break
   rejected+=1; step=dist+MIN_HIT;travel+=step;o=o+d*step
   if travel>=R:break
 return (max(0.,min(1.,1.-occ/len(ds))),hits,rejected,proof)
# Analytical control: infinite-ish planar patch alone, and adjacent perpendicular
# wall in its hemisphere. Contact control is close but not coincident.
plane=[(-3,0,-3),(3,0,-3),(3,0,3),(-3,0,3)]
faces=[(0,2,1),(0,3,2)]
tree=BVHTree.FromPolygons(plane,faces,all_triangles=True)
checks={}
for name,p in [('planeCenter',(0,0,0)),('planeEdge',(2.98,0,0))]:
 checks[name]=one(tree,p,(0,1,0))
wall=[(0,0,-3),(0,3,-3),(0,3,3),(0,0,3)]
tree=BVHTree.FromPolygons(plane+wall,faces+[(4,5,6),(4,6,7)],all_triangles=True)
for dist in [.01,.10,.25,.50]:
 checks['corner'+str(dist)]=one(tree,(dist,0,0),(0,1,0))
print('SYNTHETIC',json.dumps(checks),flush=True)
assert checks['planeCenter'][0]==1 and checks['planeCenter'][2]==0 and checks['planeEdge'][0]==1
assert checks['corner0.01'][0]<.65 and checks['corner0.1'][0]<checks['corner0.25'][0]<checks['corner0.5'][0]==1
t0=time.monotonic();tree,owner=make_bvh();print('BVH',len(owner),round(time.monotonic()-t0,2),flush=True)
summary={'blender':bpy.app.version_string,'sourcePin':manifest['sourcePin'],'sourceNearGLBSHA256':manifest['sourceNearGLBSHA256'],'radiusM':R,'normalOffsetM':EPS,'minimumAcceptedHitM':MIN_HIT,'raysPerGeometricTuple':SAMPLES,'distanceWeight':'(1-d/R)^2','occluderTriangles':len(owner),'controls':checks,'targets':[]}
def write(name,a):
 b=a.tobytes();(ROOT/name).write_bytes(b);return {'name':name,'bytes':len(b),'sha256':hashlib.sha256(b).hexdigest()}
for r in manifest['rows']:
 if not r['target']:continue
 p=read(r['position'],'<f4',(-1,3));n=read(r['normal'],'<f4',(-1,3));idx=read(r['targetIndices'],'<u4')
 pn,inv=np.unique(np.concatenate([p,n],axis=1),axis=0,return_inverse=True)
 vals=np.ones(len(pn),dtype=np.float32);hits=np.zeros(len(pn),dtype=np.uint8);skips=0
 start=time.monotonic()
 for i,a in enumerate(pn):
  if np.linalg.norm(a[3:])<.9:raise RuntimeError('invalid native normal')
  val,h,k,_=one(tree,a[:3],a[3:]);vals[i]=val;hits[i]=h;skips+=k
  if i%10000==0:print('target',r['id'],i,'/',len(pn),round(time.monotonic()-start,1),flush=True)
 raw=vals[inv];q=np.round(raw*255).astype(np.uint8)
 # Protect coarse triangles: no unsupported dark gradient from corner vertex
 # over large planar surfaces. For edges >1.2m with >16 level AO span, fade
 # all involved vertex values toward the shared maximum (not arbitrary darkening).
 tri=idx.reshape(-1,3);v=p[tri]
 edges=np.linalg.norm(v-np.roll(v,1,axis=1),axis=-1).max(axis=1)
 spread=q[tri].max(axis=1).astype(int)-q[tri].min(axis=1).astype(int)
 bad=(edges>1.2)&(spread>40);badids=np.unique(tri[bad])
 qsafe=q.copy();qsafe[badids]=255
 # Preserve identical geometric position/normal AO even across UV-split vertices.
 qsafe[np.isin(inv,np.unique(inv[badids]))]=255
 # Physical holdout independent direction phase, selected broad quantiles.
 rng=np.random.default_rng(744+r['id']);ix=rng.choice(len(pn),min(256,len(pn)),replace=False)
 alt=np.array([one(tree,pn[i,:3],pn[i,3:],directions(SAMPLES,.91))[0] for i in ix]);phase=np.abs(alt-vals[ix])
 low=np.argsort(vals)[:min(12,len(vals))]
 examples=[]
 for i in low:
  vv,hh,kk,trace=one(tree,pn[i,:3],pn[i,3:],trace=True)
  nearFacts=[{'occluderId':int(owner[j]),'hitDistanceM':d,'weight':w} for j,d,w in trace]
  examples.append({'position':pn[i,:3].tolist(),'normal':pn[i,3:].tolist(),'factor':float(vals[i]),'occluderIDs':sorted(set(x['occluderId'] for x in nearFacts)),'closestAcceptedHitM':min((x['hitDistanceM'] for x in nearFacts),default=None),'examples':nearFacts[:4]})
 result={'id':r['id'],'sourceNativeSHA256':r['sourceNativeSHA256'],'sourceOriginalSHA256':r['sourceOriginalSHA256'],'vertices':len(p),'triangles':len(idx)//3,'uniquePositionNormal':len(pn),'raysCast':len(pn)*SAMPLES,'acceptedHitRays':int(hits.sum()),'nearSelfHitsRejected':skips,'rawPercentiles':np.percentile(raw,[0,1,5,10,25,50,75,90,95,99,100]).tolist(),'safePercentiles':(np.percentile(qsafe,[0,1,5,10,25,50,75,90,95,99,100])/255).tolist(),'coarseTriangleGuard':{'triggeredTriangles':int(bad.sum()),'affectedVertexTuples':int((q!=qsafe).sum()),'maxTriangleEdgeM':float(edges.max()),'triangles':len(tri)},'independentPhaseMAE':float(phase.mean()),'independentPhaseP95':float(np.percentile(phase,95)),'contactExamples':examples,'near':write('ao-'+str(r['id'])+'-near.u8',qsafe),'original':write('ao-'+str(r['id'])+'-original.u8',qsafe[idx])}
 summary['targets'].append(result);print('TARGET COMPLETE',r['id'],{k:result[k] for k in ['vertices','uniquePositionNormal','raysCast','nearSelfHitsRejected','safePercentiles','independentPhaseP95','coarseTriangleGuard']},flush=True)
 (ROOT/'contact-ao-report.json').write_text(json.dumps(summary,indent=2))
assert len(summary['targets'])==3
print('AO BAKE DONE',round(time.monotonic()-t0,1),flush=True)
