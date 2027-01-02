import importlib.util,tempfile,shutil,hashlib
from pathlib import Path
p=Path(__file__).with_name('compose_act34_v98_river_convention.py')
spec=importlib.util.spec_from_file_location('v98',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as name:
 d=Path(name)
 for n,h in m.PINS.items():
  (d/n).parent.mkdir(parents=True,exist_ok=True);shutil.copyfile(Path.cwd()/n,d/n)
 m.compose(d)
 assert hashlib.sha256((d/(m.OUT+'.js')).read_bytes()).hexdigest()=='5136ed255a24a87ec802678b379ad767f9887aab6ad0ee6fc8ddcc922e723dce'
 assert hashlib.sha256((d/(m.OUT+'.html')).read_bytes()).hexdigest()=='534ab0c0821219d3f771c3f5f47aa04043fa18d918fe9b27e419f4e6facb6e0b'
 (d/'convention-c1-shaders.js').write_bytes(b'tamper')
 try:m.compose(d)
 except ValueError:pass
 else:raise AssertionError('tamper accepted')
print('V98 deterministic source composition, exact hall dependency fail-closed PASS')
