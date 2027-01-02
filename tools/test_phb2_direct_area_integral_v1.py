import math,unittest,numpy as np
from phb2_direct_area_integral_v1 import area_spread,emit_area_samples,white_lambert_terms

class SourceAreaTests(unittest.TestCase):
 def test_flux_normalization(self):
  # The source normalization integral recovers pi for normalized hemispheric projected emission.
  for half in [math.radians(22),math.radians(35),math.radians(38),math.pi/2]:
   x,w=np.polynomial.legendre.leggauss(128);theta=(x+1)*half/2;value=2*math.pi*np.sum(w*half/2*np.sin(theta)*np.cos(theta)*area_spread(half,np.cos(theta)))
   self.assertAlmostEqual(value,math.pi,places=10)
 def test_backside_and_exact_clipped_cone(self):
  l={'center':[0,0,1.],'axisU':[1,0,0],'axisV':[0,1,0],'direction':[0,0,-1],'width':2.,'height':1.,'spread':math.radians(44),'energy':10.,'color':[1.,.76,.57]}
  self.assertIsNone(emit_area_samples([0,0,2.],l,16));self.assertIsNone(emit_area_samples([3,0,0.],l,16));coords,L,r,f=emit_area_samples([0,0,0],l,32);self.assertTrue(np.all(np.linalg.norm(coords[:,:2],axis=1)<math.tan(math.radians(22))));self.assertTrue(np.all(f>0));self.assertTrue(np.allclose(np.linalg.norm(L,axis=1),1.));
 def test_receiver_lambert_backside(self):
  l={'center':[0,0,1.],'axisU':[1,0,0],'axisV':[0,1,0],'direction':[0,0,-1],'width':1.,'height':1.,'spread':math.pi,'energy':10.,'color':[1.,1.,1.]}
  _,_,_,terms=white_lambert_terms([0,0,0],[[0,0,1],[0,0,-1]],l,16);self.assertTrue(np.all(terms[:,0,:]>0));self.assertTrue(np.all(terms[:,1,:]==0.))
  # Stable midpoint refinement on known smooth integrand without occlusion.
  q=[white_lambert_terms([0,0,0],[[0,0,1]],l,n)[-1][:,0,0].sum() for n in (16,32,64)];self.assertLess(abs(q[1]-q[2])/q[2],.001)
if __name__=='__main__':unittest.main()
