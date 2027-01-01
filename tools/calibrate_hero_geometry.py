"""Private CP1424-derived architectural hero geometry candidate.
Preserve all unrelated source objects; reanchor four *only* to mapped footprint
centres and published building heights. Do not select until rendered and checked.
Shanghai Tower's old generic interrupted upper/lower shells are replaced by a
continuous, map-profile-based loft with Gensler's published rotation/taper.
Not an official BIM, survey or structural engineering model.
Run with Blender on exact owner's prior source; save a separate private copy.
"""
import bpy,bmesh,math,hashlib,json,sys
from pathlib import Path
from mathutils import Vector
args=sys.argv[sys.argv.index('--')+1:]
reg=Path(args[0]);out=Path(args[1]);out.parent.mkdir(parents=True,exist_ok=True)
assert hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest()=="7761472846de79211f5567f2bb1cdf42db340cb851db57e90c2b5c77c6b46dc8"
source=json.loads(reg.read_text());rings={x['id']:x['ring'] for x in source['context'] if x['id'] in ['40778038','165792123','10691100','376075961']};assert len(rings)==4
def centroid(p):
 q=p[1:]+p[:1];cross=[a[0]*b[1]-b[0]*a[1] for a,b in zip(p,q)];return tuple(sum((a[i]+b[i])*c for a,b,c in zip(p,q,cross))/(3*sum(cross)) for i in [0,1])
axis={k:centroid(p) for k,p in rings.items()}
old={'40778038':(883.4889083593732,-251.6992518569958),'10691100':(1647.0633197205877,341.4848492851639),'376075961':(1520.4867706260507,269.6925888964793),'165792123':(1449.2581495901632,453.854439966249)}
names={k:[] for k in old};before={}
# The ground grade in prior local source is -3.4m / -4m. Use published
# architectural height relative to this existing support datum, not sea level.
GRADE=-4.0
height={'40778038':468,'10691100':492,'376075961':420.5,'165792123':632}
maxold={'40778038':451.18373,'10691100':498.841405,'376075961':428.97165,'165792123':639.6152}
# True SWFC square orientation from longest straight OSM edge. Old source base
# was rotated -32.4°; target approximately -5° from E toward S.
p=rings['10691100'];edges=[(math.hypot(b[0]-a[0],b[1]-a[1]),math.atan2(b[1]-a[1],b[0]-a[0])) for a,b in zip(p,p[1:]+p[:1])]
_,a=max(edges);target=(math.degrees(a)+45)%90-45
angle={'10691100':target-(-32.4),'376075961':0,'40778038':51.7}
scale={'10691100':58/59.4,'376075961':1,'40778038':1}
proof={'sourceSHA':'7761472846de79211f5567f2bb1cdf42db340cb851db57e90c2b5c77c6b46dc8','mapSHA':hashlib.sha256(reg.read_bytes()).hexdigest(),'axes':{},'targets':height,'modifications':[]}
def rot(x,y,a):
 a=math.radians(a);return x*math.cos(a)-y*math.sin(a),x*math.sin(a)+y*math.cos(a)
def transform(q,key,spire=False):
 e,s,z=q.x,-q.y,q.z;ox,os=old[key];nx,ns=axis[key];ex,sy=rot((e-ox)*scale[key],(s-os)*scale[key],angle[key])
 if key=='40778038':
  # Do not scale the sphere shaft to repair the missing antenna height.
  if z>339.5: z=346.5+(z-339.5)*(GRADE+height[key]-346.5)/(maxold[key]-339.5)
  elif z>294.:z=294.+(z-294.)*(346.5-294.)/(339.5-294.)
 else:z=GRADE+(z-GRADE)*height[key]/(maxold[key]-GRADE)
 return Vector((nx+ex,-(ns+sy),z))
def mutate(o,key):
 inv=o.matrix_world.inverted()
 for v in o.data.vertices:v.co=inv@transform(o.matrix_world@v.co,key)
 o.data.update();names[key].append(o.name);proof['modifications'].append([key,o.name,len(o.data.vertices)])
# Existing Pearl tower shaft/spheres; rotate to mapped support arms and correct top.
pearl=bpy.data.objects['Pearl tower CP1415'];pv=[pearl.matrix_world@v.co for v in pearl.data.vertices]
parent=list(range(len(pv)))
def rt(i):
 while parent[i]!=i:parent[i]=parent[parent[i]];i=parent[i]
 return i
for ed in pearl.data.edges:
 i,j=ed.vertices;parent[rt(i)]=rt(j)
import collections
pg=collections.defaultdict(list)
for i in range(len(pv)):pg[rt(i)].append(i)
# Main source sphere components are uniquely 5280 vertices, and the space
# capsule is a 288-vertex sphere near z339.5. Match published diameters while
# retaining the source geometry topology and material chart.
inv=pearl.matrix_world.inverted()
sphereProof=[]
for ids in pg.values():
 q=[pv[i] for i in ids];mn=Vector([min(v[k] for v in q) for k in range(3)]);mx=Vector([max(v[k] for v in q) for k in range(3)]);c=(mn+mx)/2
 target=50. if len(ids)==5280 and c.z<160 else 45. if len(ids)==5280 else 14. if len(ids)==288 and 330<c.z<350 else 0
 if target:
  centre=transform(c,'40778038')
  for i in ids:
   q=pv[i]-c;x,s=rot(q.x*target/(mx.x-mn.x),-q.y*target/(mx.y-mn.y),angle['40778038']);v=centre+Vector((x,-s,q.z*target/(mx.z-mn.z)));pearl.data.vertices[i].co=inv@v
  sphereProof.append({'source_center':list(c),'source_diameter':list(mx-mn),'candidate_center':list(centre),'target_diameter':target,'vertices':len(ids)})
 else:
  for i in ids:pearl.data.vertices[i].co=inv@transform(pv[i],'40778038')
assert len(sphereProof)==3,sphereProof
pearl.data.update();names['40778038'].append(pearl.name);proof['pearl_spheres']=sphereProof

# Replace only the previous three approximate inclined piers by 7m diameter
# circular physical supports aimed along mapped leg axes. Existing source upper
# attachment centroids are transformed to preserve actual contact.
for o in [x for x in list(bpy.data.objects) if x.name.startswith('Pearl support pier')]:
 pts=[o.matrix_world@v.co for v in o.data.vertices];low=sum(pts[:20],Vector())/20;high=sum(pts[20:],Vector())/20
 L=transform(low,'40778038');H=transform(high,'40778038');nx,ns=axis['40778038'];rad=Vector((L.x-nx,L.y+ns,0));rad.normalize();L=Vector((nx,-ns,GRADE))+rad*48.0
 # keep the angular direction physically on the mapped radiating footprint;
 # upper joint follows the prior derived model and is not a measured CAD joint.
 d=H-L;mat=o.data.materials[0];bpy.data.objects.remove(o,do_unlink=True)
 bpy.ops.mesh.primitive_cylinder_add(vertices=32,radius=3.5,depth=d.length,location=(L+H)/2)
 n=bpy.context.object;n.name='Pearl mapped inclined support '+str(len(names['40778038']));n.rotation_mode='QUATERNION';n.rotation_quaternion=Vector((0,0,1)).rotation_difference(d.normalized());n.data.materials.append(mat);names['40778038'].append(n.name)
# Split actual joined upper geometry by disjoint original geographic hulls.
u=bpy.data.objects['measured upperLandmarks'];bm=bmesh.new();bm.from_mesh(u.data);inv=u.matrix_world.inverted();drop=[];labels={k:0 for k in ['10691100','376075961','165792123']}
for v in bm.verts:
 q=u.matrix_world@v.co;e=q.x;s=-q.y
 if s>390 and e<1570:key='165792123'
 elif e>1580:key='10691100'
 else:key='376075961'
 labels[key]+=1
 if key=='165792123':drop.append(v)
 else:v.co=inv@transform(q,key)
assert all(x>1000 for x in labels.values()),labels
bmesh.ops.delete(bm,geom=drop,context='VERTS');bm.to_mesh(u.data);bm.free();u.data.update();proof['upper_partition_vertices']=labels
# Mutate matching lower shells and spire tier relief only, not nearby context.
for o in list(bpy.data.objects):
 if o.name=='SWFC physical lower shell':mutate(o,'10691100')
 elif o.name.startswith('Jin Mao physical stepped lower tier') or o.name=='Upper stepped flanges':mutate(o,'376075961')
 elif o.name=='Shanghai Tower physical lower shell':bpy.data.objects.remove(o,do_unlink=True)
# New Shanghai Tower profile. OSM ring includes characteristic notch.
# Interpolate gently along broad curves but retain sharp notch turns.
ring=[Vector((e,s,0)) for e,s in rings['165792123']];n=len(ring)
def unit(v):return v.normalized()
dense=[]
for i in range(n):
 A=ring[i];B=ring[(i+1)%n];prev=ring[(i-1)%n];nxt=ring[(i+2)%n];D=B-A;L=D.length
 # Sharp corner at either endpoint => preserve exact mapped piecewise straight edge.
 c0=unit(A-prev).dot(unit(B-A));c1=unit(B-A).dot(unit(nxt-B))
 t0=unit(B-prev)*L if c0>.88 else D
 t1=unit(nxt-A)*L if c1>.88 else D
 for j in range(12):
  t=j/12;v=(2*t**3-3*t*t+1)*A+(t**3-2*t*t+t)*t0+(-2*t**3+3*t*t)*B+(t**3-t*t)*t1
  # Cap bow from map segment to avoid arbitrarily expanding map footprint.
  along=max(0,min(1,(v-A).dot(D)/D.length_squared));lin=A+D*along;off=v-lin
  if off.length>.7:v=lin+off.normalized()*.7
  dense.append(v)
dense.append(dense[0]);lens=[0.0]
for a,b in zip(dense,dense[1:]):lens.append(lens[-1]+(b-a).length)
N=144;outline=[];i=0
for j in range(N):
 l=lens[-1]*j/N
 while lens[i+1]<l:i+=1
 t=(l-lens[i])/(lens[i+1]-lens[i]);outline.append(dense[i].lerp(dense[i+1],t))
cx,cs=axis['165792123']
# Default profile at 45m, 120° linear twist through 605m, end scale 55.86%
# relative to the 45m profile, exponential taper. 605–632 crown is asymmetric
# inferred from the architect's elevation and observed photo, not as-built BIM.
heights=[0.,4.5]+[h*4.5 for h in range(2,135) if h*4.5<605]+[605.]
def profile(h,idx):
 v=outline[idx];e,s=v.x-cx,v.y-cs
 z=max(0,min(1,(h-45.)/(605.-45.)));k=(1.-.05*h/45) if h<=45 else .95*math.exp(math.log(.5586)*z)
 ex,ss=rot(e*k,s*k,120*z)
 return (cx+ex,-(cs+ss),GRADE+h)
verts=[profile(h,j) for h in heights for j in range(N)];topstart=len(verts)
for j in range(N):
 e,y,z=profile(605.,j);w=2*math.pi*j/N
 # Approximate crown sloping to one side with local notch orientation.
 # Exact maximum at j=0; min around 607m. Vertices never exceed official height.
 crown=605.+2.+25.*(.5+.5*math.cos(w))
 verts.append((e,y,GRADE+crown))
faces=[];uvs=[]
for i in range(len(heights)-1):
 for j in range(N):
  jj=(j+1)%N;faces.append((i*N+j,i*N+jj,(i+1)*N+jj,(i+1)*N+j));uvs.append([(j/N,heights[i]/632),((j+1)/N,heights[i]/632),((j+1)/N,heights[i+1]/632),(j/N,heights[i+1]/632)])
i=len(heights)-1
for j in range(N):
 jj=(j+1)%N;faces.append((i*N+j,i*N+jj,topstart+jj,topstart+j));uvs.append([(j/N,heights[i]/632),((j+1)/N,heights[i]/632),((j+1)/N,(verts[topstart+jj][2]-GRADE)/632),(j/N,(verts[topstart+j][2]-GRADE)/632)])
# close top / base (nonarchitectural hidden surface, no interior claim).
faces.append(tuple(reversed(range(N))));uvs.append([(0.,0.)]*N);faces.append(tuple(range(topstart,topstart+N)));uvs.append([(0.,1.)]*N)
mesh=bpy.data.meshes.new('Shanghai Tower mapped 144-panel envelope');mesh.from_pydata(verts,[],faces);mesh.update()
# OSM polygon ring winding can yield reversed normals; recalc oriented mesh.
# UVs assigned to original loops before orientation check; recalc with bmesh preserving them.
for name in ['IFC Surface','Bays']:
 layer=mesh.uv_layers.new(name=name)
 for poly,uv in zip(mesh.polygons,uvs):
  for li,co in zip(poly.loop_indices,uv):layer.data[li].uv=co
mesh.uv_layers.active_index=0
for p in mesh.polygons:p.use_smooth=len(p.vertices)==4
bm=bmesh.new();bm.from_mesh(mesh);bmesh.ops.recalc_face_normals(bm,faces=list(bm.faces));bm.to_mesh(mesh);bm.free();mesh.update()
o=bpy.data.objects.new('Shanghai Tower source-informed continuous exterior',mesh);bpy.context.collection.objects.link(o)
m=bpy.data.materials.new('Shanghai Tower parametric curtain wall');m.use_nodes=True;bs=m.node_tree.nodes.get('Principled BSDF');bs.inputs['Base Color'].default_value=(.09,.135,.17,1);bs.inputs['Metallic'].default_value=.35;bs.inputs['Roughness'].default_value=.23;o.data.materials.append(m);names['165792123']=[o.name]
# Source-grade and exactly preserved upper/lower axes; record audit.
for key in old:
 proof['axes'][key]={'prior':old[key],'candidate':axis[key],'shiftM':math.dist(old[key],axis[key]),'height':height[key],'objects':names[key]}
print(json.dumps(proof,indent=2))
proof['shanghai']={'panelsPerRing':N,'rings':len(heights)+1,'twistDegrees':120,'defaultProfileHeight':45,'topProfileHeight':605,'topScaleRatio':.5586,'baseAreaCentreEN':[cx,cs],'triangles':sum(max(0,len(p.vertices)-2) for p in mesh.polygons)}
out.with_suffix('.json').write_text(json.dumps(proof,indent=2))
bpy.ops.wm.save_as_mainfile(filepath=str(out))
