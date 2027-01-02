import importlib.util
from pathlib import Path
import numpy as np
p=Path(__file__).with_name('denoise_palace_irradiance_v1.py')
s=importlib.util.spec_from_file_location('denoise',p);m=importlib.util.module_from_spec(s);s.loader.exec_module(m)
# Two UV islands adjacent in image but disconnected by material and source geometry, plus an invalid gap.
H,W=12,18
raw=np.zeros((H,W,4),np.float32);owner=np.ones((H,W),np.int32)
xyz=np.zeros((H,W,3),np.float32);norm=np.zeros_like(xyz);norm[:,:,1]=-1
role=np.ones((H,W),np.int16)
yy,xx=np.indices((H,W));xyz[:,:,0]=xx*.025;xyz[:,:,2]=yy*.025
raw[:,:,:3]=.1;raw[:,:,3]=1
raw[:,9:,:3]=10;role[:,9:]=2;xyz[:,9:,0]+=3
# Sharp same-material discontinuity (normal flips) also must not receive warm samples.
norm[:,5:9,1]=1;raw[:,5:9,:3]=.3
raw[3,3,:3]=.8
owner[:,8]=0;raw[:,8,3]=0
out,rep=m.filter_surface(raw,owner,xyz,norm,role)
assert np.array_equal(out[:,:,3],raw[:,:,3])
assert np.max(np.abs(out[:,9:,:3]-10))<1e-5
assert np.max(np.abs(out[:,5:8,:3]-.3))<1e-5
assert np.max(out[:,:5,:3])<.8
assert np.min(out[:,:5,:3])>=.09999
assert np.array_equal(out[:,8],raw[:,8])
print('Synthetic exact alpha, disconnected material, opposite normal, noise suppression and invalid UV gap: PASS')
