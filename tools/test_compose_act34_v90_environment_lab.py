"""Deterministic source-pinned composition test; does not claim visual parity."""
import hashlib,importlib.util,pathlib,shutil,tempfile,unittest
here=pathlib.Path(__file__).resolve().parent
spec=importlib.util.spec_from_file_location('lab',here/'compose_act34_v90_environment_lab.py')
lab=importlib.util.module_from_spec(spec);spec.loader.exec_module(lab)
class TestEnvironmentLab(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.root=pathlib.Path(self.t.name)
  for name in lab.PINS:shutil.copyfile(here.parent/name,self.root/name)
 def tearDown(self):self.t.cleanup()
 def test_pins_and_deterministic_composition(self):
  lab.compose(self.root)
  js=(self.root/(lab.OUT+'.js')).read_bytes();html=(self.root/(lab.OUT+'.html')).read_bytes()
  self.assertEqual(hashlib.sha256(js).hexdigest(),'86145cc05573076782cea7e71346c0c831ebcbcc0d25941a393ceb4e72a9620c')
  self.assertEqual(hashlib.sha256(html).hexdigest(),'3e35fe8ccdd874400006e3f7e6653b81bef9e3709bae347e4b23044c542d702b')
  lab.compose(self.root)
  self.assertEqual(js,(self.root/(lab.OUT+'.js')).read_bytes())
  for n,sha in lab.PINS.items():self.assertEqual(hashlib.sha256((self.root/n).read_bytes()).hexdigest(),sha)
  code=js.decode()
  for name in ['prepareFerryCabinLookdev:prepareCabinLookdev','duskShaftAudit:','prepareReflectionV89,reflectionV89Audit:','peacePlanarAudit:']:
   self.assertEqual(code.count(name),1)
  for name in ['setFerryUpholstery','setFerrySkylight','setFerryMuseum','setFerryRing']:
   self.assertEqual(code.count(name+':on=>{blockCabinUpstream();'),1)
  self.assertIn("Dispose R2 before explicit PRP1 planar capture",code)
  self.assertIn("Dispose R2 before explicit FCV1 cube capture",code)
 def test_tamper_fails_closed_before_writing(self):
  p=self.root/'act34-roam-v89-peace-planar.js';p.write_bytes(p.read_bytes()+b'\n')
  with self.assertRaises(ValueError):lab.compose(self.root)
  self.assertFalse((self.root/(lab.OUT+'.js')).exists())
if __name__=='__main__':unittest.main()
