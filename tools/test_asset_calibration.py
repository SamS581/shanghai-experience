import unittest
from PIL import Image
from .build_districts import calibrated_albedo,srgb_to_linear

class MaterialCalibration(unittest.TestCase):
    def test_linear_target_matches_quantized_srgb_and_preserves_grain(self):
        src=Image.new('RGB',(5,1));src.putdata([(120,110,100),(128,118,108),(132,122,112),(138,128,118),(145,135,125)])
        target=[.62,.515,.4];result,stats=calibrated_albedo(src,target)
        mid=result.getpixel((2,0));self.assertTrue(all(abs(srgb_to_linear(v/255)-t)<.005 for v,t in zip(mid,target)))
        for c in range(3):self.assertTrue(all(result.getpixel((i,0))[c]<result.getpixel((i+1,0))[c] for i in range(4)))
        self.assertTrue(all(x['clippedFraction']==0 for x in stats))
    def test_reject_excessive_clipping_and_black_median(self):
        src=Image.new('RGB',(3,1));src.putdata([(10,10,10),(10,10,10),(255,255,255)])
        with self.assertRaises(ValueError):calibrated_albedo(src,[.7,.7,.7])
        with self.assertRaises(ValueError):calibrated_albedo(Image.new('RGB',(2,1)),[.7,.7,.7])
