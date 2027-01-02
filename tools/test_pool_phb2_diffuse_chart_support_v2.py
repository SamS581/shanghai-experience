import unittest
import numpy as np
from pool_phb2_diffuse_chart_support_v2 import regional_pair
class RegionalTests(unittest.TestCase):
 def test_source_region_no_zero_or_unknown_fill(self):
  owners=np.ones((15,18),np.uint16);owners[:,9:]=2;owners[:,8]=0
  A=np.ones((15,18,4),np.float32);B=A.copy();A[:,9:,:3]=10;B[:,9:,:3]=10
  A[5,3,:3]=0;B[5,3,:3]=0
  A[6,3,:3]=0
  A[5,4,3]=0
  A[8,4,:3]=100
  r,s=regional_pair(A,B,owners,3,.10714)
  self.assertEqual(r[5,3,3],1);self.assertFalse(r[5,3,:3].any())
  for ij in [(6,3),(5,4),(8,4),(7,8)]:
   self.assertEqual(r[ij][3],0);self.assertFalse(r[ij][:3].any())
  self.assertTrue(np.allclose(r[7,7,:3],1));self.assertTrue(np.allclose(r[7,9,:3],10));self.assertTrue(s['noUnknownOrRepeatedZeroFill'])
 def test_local_independent_noise_can_pool_without_gain(self):
  A=np.ones((9,9,4),np.float32);B=A.copy();O=np.ones((9,9),np.uint16)
  A[4,4,:3]=1.7;B[4,4,:3]=.3
  r,s=regional_pair(A,B,O,3,.1)
  self.assertEqual(r[4,4,3],1);self.assertTrue(np.allclose(r[4,4,:3],1,atol=.01))
if __name__=='__main__':unittest.main()
