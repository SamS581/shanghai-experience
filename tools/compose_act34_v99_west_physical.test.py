import importlib.util,tempfile,shutil,hashlib
from pathlib import Path
p=Path(__file__).with_name('compose_act34_v99_west_physical.py')
spec=importlib.util.spec_from_file_location('v99',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as name:
 d=Path(name)
 for n,h in m.PINS.items():shutil.copyfile(Path.cwd()/n,d/n)
 m.compose(d)
 assert hashlib.sha256((d/(m.OUT+'.js')).read_bytes()).hexdigest()=='e37a86650090557b7f6c8f92deadca97cc4dbd19ce8969de54a16aa47d7ec7f1'
 assert hashlib.sha256((d/(m.OUT+'.html')).read_bytes()).hexdigest()=='dc898b68aa22098fe74fd3fe6b5ebb9f7e1570ad14c684c33be13cacad1bfc93'
 (d/'act34-roam-v89-paving-physical.js').write_bytes(b'tamper')
 try:m.compose(d)
 except ValueError:pass
 else:raise AssertionError('tamper accepted')
print('V99 deterministic source composition, exact paving dependency fail-closed PASS')
