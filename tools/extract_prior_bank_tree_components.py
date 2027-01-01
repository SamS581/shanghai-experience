"""Export private CP1424 inferred planting component bounds; no photo or coordinates pushed to Git."""
import bpy,math,collections,json,sys,hashlib
from pathlib import Path
assert hashlib.sha256(Path(bpy.data.filepath).read_bytes()).hexdigest()=="7761472846de79211f5567f2bb1cdf42db340cb851db57e90c2b5c77c6b46dc8"
output=Path(sys.argv[sys.argv.index("--")+1])
from mathutils import Vector
o=bpy.data.objects['Southern bank grove'];print([m.name for m in o.data.materials])
verts=[o.matrix_world@v.co for v in o.data.vertices];par=list(range(len(verts)))
def root(i):
 while par[i]!=i:par[i]=par[par[i]];i=par[i]
 return i
for e in o.data.edges:
 a,b=e.vertices;par[root(a)]=root(b)
groups=collections.defaultdict(list)
for i in range(len(verts)):groups[root(i)].append(i)
out=[]
for ids in groups.values():
 pts=[verts[i] for i in ids];mn=[min(p[i] for p in pts) for i in range(3)];mx=[max(p[i] for p in pts) for i in range(3)]
 out.append(dict(n=len(ids),min=[round(v,3) for v in mn],max=[round(v,3) for v in mx]))
assert len(out)==736 and all([x['n'] for x in out[i:i+8]]==[12]+[42]*7 for i in range(0,len(out),8));output.parent.mkdir(parents=True,exist_ok=True);output.write_text(json.dumps(out))
