import importlib.util,sys,tempfile,shutil,hashlib
from pathlib import Path
p=Path(__file__).with_name('compose_act34_v97_river_tower_review.py')
spec=importlib.util.spec_from_file_location('v97',p);m=importlib.util.module_from_spec(spec);spec.loader.exec_module(m)
with tempfile.TemporaryDirectory() as d:
 d=Path(d)
 for n,h in m.PINS.items():shutil.copyfile(Path.cwd()/n,d/n)
 m.compose(d)
 assert hashlib.sha256((d/(m.OUT+'.js')).read_bytes()).hexdigest()=='ebbbacd12a3dc188b91fcf1d9e80a76db0159b16139715c366c157c40f787b2a'
 assert hashlib.sha256((d/(m.OUT+'.html')).read_bytes()).hexdigest()=='d1e1ef366478c5b92ad1e45221aa3d3db0ae85a665a10d230aa5374143de5f7a'
 (d/'shanghai-tower-worldheight-v89.js').write_bytes(b'tamper')
 try:m.compose(d)
 except ValueError:pass
 else:raise AssertionError('tamper accepted')
print('V97 deterministic source composition, exact tower dependency fail-closed PASS')
