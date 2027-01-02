"""Synthetic confidence/zero/chart-seam tests; not actual radiance proof."""
import unittest
import numpy as np
from confidence_filter_phb2_diffuse_v2 import estimate_pair,combine
class ConfidenceTests(unittest.TestCase):
 def test_zero_unknown_seam_and_outlier(self):
  owners=np.ones((7,11),np.uint16);owners[:,6:]=2;owners[:,5]=0;owners[0,0]=65535
  A=np.ones((7,11,4),np.float32);B=A.copy();A[:,6:,:3]=4;B[:,6:,:3]=4
  A[2,2,:3]=0;B[2,2,:3]=0 # repeat zero remains valid zero
  A[1,2,:3]=0 # one seed unresolved
  A[3,3,:3]=100 # firefly & disagreement
  A[4,1,3]=0 # no coverage
  A[3,7,:3]=4.;B[3,7,:3]=4.2
  r,f,s=estimate_pair(A,B,owners)
  self.assertEqual(r[2,2,3],1);self.assertEqual(float(r[2,2,:3].max()),0)
  for ij in [(1,2),(3,3),(4,1),(3,5),(0,0)]:
   self.assertEqual(r[ij][3],0);self.assertEqual(float(f[ij][:3].max()),0)
  self.assertTrue(np.allclose(f[3,4,:3],1));self.assertTrue(np.allclose(f[2,6,:3],4,atol=.03))
  self.assertEqual(s['unresolvedOneSeedPositive'],1);self.assertGreater(s['rejectedSeedOrColorDisagreement'],0)
  self.assertTrue(np.array_equal(r[:,:,3],f[:,:,3]))
 def test_combine_requires_both_passes(self):
  a=np.zeros((4,4,4),np.float32);b=a.copy();a[1,1]=[0,0,0,1];b[1,1]=[1,2,3,1]
  a[1,2]=[1,1,1,1] # unknown indirect
  r=combine(a,b);self.assertTrue(np.array_equal(r[1,1],[1,2,3,1]));self.assertTrue(np.array_equal(r[1,2],[0,0,0,0]))
 def test_filter_no_known_zeros_invented(self):
  A=np.zeros((5,5,4),np.float32);A[:,:,3]=1;B=A.copy();o=np.ones((5,5),np.uint16)
  r,f,s=estimate_pair(A,B,o);self.assertEqual(s['acceptedZero'],25);self.assertFalse(f[:,:,:3].any())
if __name__=='__main__':unittest.main()
