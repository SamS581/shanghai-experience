"""Geometry-level audit: only intended tower objects may change.
Use Blender background on original and candidate separately, then compare JSON.
"""
import bpy,json,hashlib,struct,sys
from pathlib import Path
from mathutils import Vector
out=Path(sys.argv[sys.argv.index('--')+1]);D={}
for o in bpy.context.scene.objects:
 if o.type!='MESH' or o.hide_render:continue
 h=hashlib.sha256();V=[o.matrix_world@v.co for v in o.data.vertices]
 for v in V:h.update(struct.pack('<3f',*v))
 for p in o.data.polygons:h.update(struct.pack('<II',len(p.vertices),p.material_index));h.update(struct.pack('<'+'I'*len(p.vertices),*p.vertices))
 for uv in o.data.uv_layers:
  h.update(uv.name.encode());h.update(b'\0')
  for l in uv.data:h.update(struct.pack('<2f',*l.uv))
 for m in o.data.materials:h.update((m.name if m else '').encode()+b'\0')
 D[o.name]={'sha256':h.hexdigest(),'verts':len(V),'faces':len(o.data.polygons),'bounds':[[round(min(p[i] for p in V),5) for i in range(3)],[round(max(p[i] for p in V),5) for i in range(3)]]}
out.write_text(json.dumps(D,indent=2));print(len(D),sum(x['verts'] for x in D.values()))
