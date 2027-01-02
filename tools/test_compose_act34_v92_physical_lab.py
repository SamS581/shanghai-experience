"""Verifies source pins, exact deterministic output and exclusive review ownership."""
import hashlib,pathlib,shutil,tempfile,unittest
import compose_act34_v92_physical_lab as lab
ROOT=pathlib.Path(__file__).resolve().parents[1]
class PhysicalLab(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.root=pathlib.Path(self.t.name)
  for n in lab.PINS:shutil.copyfile(ROOT/n,self.root/n)
 def tearDown(self):self.t.cleanup()
 def test_pins(self):
  lab.compose(self.root)
  code=(self.root/(lab.OUT+'.js')).read_bytes()
  self.assertEqual(hashlib.sha256(code).hexdigest(),'13fa086f721e1a2146a75a68e46dfad36f98ed28eaf2a5282d50fa241f664a27')
  html=(self.root/(lab.OUT+'.html')).read_bytes()
  self.assertEqual(hashlib.sha256(html).hexdigest(),'6688b88d4a0fad0a7b90658c41f905fee8457481787f1aeb13ebda3578fc50d0')
  lab.compose(self.root);self.assertEqual(code,(self.root/(lab.OUT+'.js')).read_bytes())
  for n,sha in lab.PINS.items():self.assertEqual(hashlib.sha256((self.root/n).read_bytes()).hexdigest(),sha)
  code=code.decode()
  for n in ['pcf1Audit:','stoneFinishAudit:','bankFoliageV91Audit:','ferryPhysicalAudit:','mapMirrorAudit:']:
   self.assertEqual(code.count(n),1)
  for guard in ['NSF1 changes native wet-receiver shader','Use separate DVB1 or PCF1 source ownership review','Restore PRP1 scope before NSF1 scope','Restore NSF1 scope before PRP1 scope','Dispose R2 before explicit MAP probes','Disable PCF1 before changing native Brick']:
   self.assertIn(guard,code)
 def test_tamper(self):
  q=self.root/'act34-roam-v89-ceramic-fascia.js';q.write_bytes(q.read_bytes()+b'\n')
  with self.assertRaises(ValueError):lab.compose(self.root)
  self.assertFalse((self.root/(lab.OUT+'.js')).exists())
if __name__=='__main__':unittest.main()
