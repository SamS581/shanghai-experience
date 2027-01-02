"""Instantiate P1's signed bay without the exhibit apron and wall. Blender 4.3."""
from pathlib import Path
import hashlib
src=Path('forge.py').read_bytes()
assert hashlib.sha256(src).hexdigest()=='87374db9d894ec4978882c3d666901b03bffa96915f2fea36a958191060c481a'
script=src.decode()
exec(script[:script.index('# Opening')])
# V52 PC1 native shadow surface lies 854.57 mm behind the frontage.
# Rebuild cabinetry for 15 mm clearance, no change to glazing or timepiece scale.
body=script[script.index('# Rear lining'):script.index('for a in groups:')]
sizes={
 '2.55,-1.35,3.4,4.59,.09':'2.575,-.819,3.348,4.55,.04',
 '1.644,2.56,-.87,.066,4.55,1.05':'1.64,2.575,-.59,.066,4.55,.49',
 '1.57,-1.27,1.026,2.12,.089':'1.57,-.764,1.026,2.12,.069',
 '-1.203':'-.707','1.157,1.972':'.67,1.972','-1.166':'-.67',
 '-.468,.905':'-.369,.905','-.89,.86,.043,.48':'-.511,.86,.043,.274',
 '-.85,.981,.684,.74':'-.552,.981,.684,.35','-.85,.983,.063,.745':'-.552,.983,.063,.351',
 '-.85,.96,.052,.719':'-.552,.96,.052,.341',
 '-1.095':'-.635','-1.09':'-.637','-.847,.23,h,.37':'-.548,.23,h,.203',
 '-.606,.128':'-.404,.128','-.603,.115':'-.399,.115',
 }
for a,b in sizes.items():
 if b is not None:
  assert body.count(a)==1,a
  body=body.replace(a,b)
# Rigidly relocate each complete display assembly 298 mm forward.
for z in ['846','777','743','797','711','773','727','722']:
 assert body.count('-.'+z)==1
 body=body.replace('-.'+z,'-.'+str(int(z)-298))
exec(body)
for material in groups:join(material)
B.ops.export_scene.gltf(filepath=str(out/'insert-source.glb'),export_texcoords=True,export_lights=False,export_yup=True,export_materials='EXPORT')
B.ops.wm.save_as_mainfile(filepath=str(out/'insert.blend'))
