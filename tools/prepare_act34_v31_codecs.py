from pathlib import Path
import shutil,hashlib,json
libs=Path('node_modules/three/examples/jsm/libs');out=Path('decoders');files={}
for folder in ['basis','draco/gltf']:
 for f in sorted((libs/folder).iterdir()):
  if not f.is_file():continue
  p=out/folder/f.name;p.parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(f,p)
  files[str(p)]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
for name,src in [('THREE-LICENSE.txt','node_modules/three/LICENSE'),('N8AO-LICENSE.txt','node_modules/n8ao/LICENSE'),('POSTPROCESSING-LICENSE.md','node_modules/postprocessing/LICENSE.md')]:
 p=out/name;shutil.copyfile(src,p);files[str(p)]={'bytes':p.stat().st_size,'sha256':hashlib.sha256(p.read_bytes()).hexdigest()}
(out/'manifest.json').write_text(json.dumps({'threeVersion':json.loads(Path('node_modules/three/package.json').read_text())['version'],'files':files},indent=2)+'\n')
assert json.loads(Path('node_modules/three/package.json').read_text())['version']=='0.188.0'
print('Self-hosted codec artifacts',len(files),sum(v['bytes'] for v in files.values()))
