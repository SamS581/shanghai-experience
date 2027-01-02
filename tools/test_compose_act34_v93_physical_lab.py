"""Verifies source pins, exact deterministic output and exclusive review ownership."""
import hashlib,pathlib,shutil,tempfile,unittest
import compose_act34_v93_physical_lab as lab
ROOT=pathlib.Path(__file__).resolve().parents[1]
class PhysicalLab(unittest.TestCase):
 def setUp(self):
  self.t=tempfile.TemporaryDirectory();self.root=pathlib.Path(self.t.name)
  for n in lab.PINS:shutil.copyfile(ROOT/n,self.root/n)
 def tearDown(self):self.t.cleanup()
 def test_pins(self):
  lab.compose(self.root)
  code=(self.root/(lab.OUT+'.js')).read_bytes()
  self.assertEqual(hashlib.sha256(code).hexdigest(),'87c5e8167479fff2029776e35fbc38ba2b75858e54a989ffa4320a6d6b4c638d')
  html=(self.root/(lab.OUT+'.html')).read_bytes()
  self.assertEqual(hashlib.sha256(html).hexdigest(),'09dec1c932e6f1f75597bdbe4faab2a871df97cb4fe239b21cc725b7ee1c4a61')
  lab.compose(self.root);self.assertEqual(code,(self.root/(lab.OUT+'.js')).read_bytes())
  for n,sha in lab.PINS.items():self.assertEqual(hashlib.sha256((self.root/n).read_bytes()).hexdigest(),sha)
  code=code.decode()
  for n in ['pcf1Audit:','stoneFinishAudit:','bankFoliageV91Audit:','ferryPhysicalAudit:','mapMirrorAudit:']:
   self.assertEqual(code.count(n),1)
  for guard in ['NSF1 changes native wet-receiver shader','Use separate DVB1 or PCF1 source ownership review','Restore PRP1 scope before NSF1 scope','Restore NSF1 scope before PRP1 scope','Dispose R2 before explicit MAP probes','Disable PCF1 before changing native Brick','Dispose NSF1 before changing selected V56 source','Dispose NSF1 before changing source continuation','Dispose R2 before preparing selected V56 NSF1']:
   self.assertIn(guard,code)
  self.assertEqual(code.count("patchNanjingStoneFinishV1(nanjing.floor,mirror,{enabled:false,source:'v56'})"),1)
  self.assertEqual(code.count('if(!stoneFinish)prepareStoneFinish();return stoneFinish.setEnabled(on);'),1)
 def test_tamper(self):
  q=self.root/'act34-roam-v89-ceramic-fascia.js';q.write_bytes(q.read_bytes()+b'\n')
  with self.assertRaises(ValueError):lab.compose(self.root)
  self.assertFalse((self.root/(lab.OUT+'.js')).exists())
if __name__=='__main__':unittest.main()
