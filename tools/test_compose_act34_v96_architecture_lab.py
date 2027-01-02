"""Verifies source pins, exact optional architecture review composition, and tamper gate."""
import hashlib,pathlib,shutil,tempfile,unittest
import compose_act34_v96_architecture_lab as lab
ROOT=pathlib.Path(__file__).resolve().parents[1]
class ArchitectureLab(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.root=pathlib.Path(self.t.name)
  for n in list(lab.PINS)+['act34-roam-v94b-peace-relief.html']:shutil.copyfile(ROOT/n,self.root/n)
 def tearDown(self):self.t.cleanup()
 def test_pins(self):
  lab.compose(self.root)
  code=(self.root/(lab.OUT+'.js')).read_bytes()
  self.assertEqual(hashlib.sha256(code).hexdigest(),'f0e613478699db75f6a339e6017766324fae2b7c2b961ef49bb7a3ca143598ac')
  html=(self.root/(lab.OUT+'.html')).read_bytes()
  self.assertEqual(hashlib.sha256(html).hexdigest(),'3b4dcb575ea45c1e55e087eb62bd5a62f1779de8d34d8baac1c154ecd65902be')
  lab.compose(self.root);self.assertEqual(code,(self.root/(lab.OUT+'.js')).read_bytes())
  for n,sha in lab.PINS.items():self.assertEqual(hashlib.sha256((self.root/n).read_bytes()).hexdigest(),sha)
  code=code.decode()
  for name in ['preparePeaceLowerReliefReview,peaceLowerReliefAudit','phb1Audit:','palaceLowerV94Audit:','disposePHB1:']:
   self.assertEqual(code.count(name),1)
  self.assertEqual(code.count('Dispose PHB1 before changing its exact upstream material/bake owner'),4)
 def test_tamper(self):
  p=self.root/'act34-roam-v94-palace-lower.js';p.write_bytes(p.read_bytes()+b'\n')
  with self.assertRaises(ValueError):lab.compose(self.root)
  self.assertFalse((self.root/(lab.OUT+'.js')).exists())
 def test_html_tamper(self):
  p=self.root/'act34-roam-v94b-peace-relief.html';p.write_bytes(p.read_bytes()+b'\n')
  with self.assertRaises(ValueError):lab.compose(self.root)
  self.assertFalse((self.root/(lab.OUT+'.js')).exists())
if __name__=='__main__':unittest.main()
