"""Deterministic rectangle quadrature of Cycles 4.3.2 AREA lights.
Original fixture powers; direct diffuse radiance/white Lambert; no fitted scale.
Reference formula derived from public v4.3.2 source scene/light.cpp, kernel/light/area.h.
No Blender bpy or renderer needed for the analytic/source synthetic tests.
"""
import numpy as np
import math
PI=math.pi

def area_spread(half,cos):
 c=np.clip(np.asarray(cos,float),1.e-30,1.)
 if half>=PI/2-1.e-6:return np.ones(c.shape,float)
 if half<=0:raise ValueError('zero angular spread is a singular limit, not finite rectangle')
 ta=np.tan(half);tan=np.sqrt(np.maximum(0.,1.-c*c))/c
 norm=1/(ta-half) if half>.05 else 3/half**3
 return np.maximum((ta-tan)*norm,0.)

def emit_area_samples(P,light,N):
 """Strict analytically clipped cone rectangle, equal-area midpoint samples;
 world area coordinates and weight, no cutoff by distance or energy.
 `light` uses source center, local orthogonal rectangle axes and -Z forward.
 """
 P=np.asarray(P,dtype=float);C,U,V,D=np.asarray(light['center']),np.asarray(light['axisU']),np.asarray(light['axisV']),np.asarray(light['direction'])
 q=P-C;t=q@D
 if t<=0:return None
 W,H=light['width'],light['height'];half=light['spread']*.5
 if half<=0:raise ValueError('singular spread')
 if half>=PI/2-1.e-6:lo1,hi1,lo2,hi2=-W/2,W/2,-H/2,H/2
 else:
  r=t*math.tan(half);u=q@U;v=q@V
  lo1=max(-W/2,u-r);hi1=min(W/2,u+r);lo2=max(-H/2,v-r);hi2=min(H/2,v+r)
 if hi1<=lo1 or hi2<=lo2:return None
 a=(np.arange(N)+.5)/N;rx=lo1+(hi1-lo1)*a;ry=lo2+(hi2-lo2)*a
 coords=C+rx[:,None,None]*U+ry[None,:,None]*V;coords=coords.reshape(-1,3)
 delta=coords-P;r2=np.sum(delta*delta,axis=1);r=np.sqrt(r2);L=delta/r[:,None]
 ce=-L@D;spread=area_spread(half,ce);keep=(ce>0)&(spread>0)
 if not keep.any():return None
 patch=(hi1-lo1)*(hi2-lo2)/(N*N);factor=light['energy']/(PI*(W*H))*patch*ce[keep]/r2[keep]*spread[keep]
 return coords[keep],L[keep],r[keep],factor

def white_lambert_terms(P,normals,light,N):
 q=emit_area_samples(P,light,N)
 if q is None:return None
 coords,L,dist,factor=q;normals=np.atleast_2d(normals)
 # sum Le * cosEmitter/r² * area element * cosReceiver/pi. Le already includes normalized flux and spread.
 cos=np.maximum(0,L@normals.T);terms=(factor[:,None]*cos/PI)
 return coords,L,dist,terms[:, :,None]*np.asarray(light['color'])[None,None,:]

def synthetic_light():
 C=np.array([.55,.18,1.8]);D=np.array([-.5,-.2,-1.8]);D/=np.linalg.norm(D)
 # to_track_quat('-Z','Y'): local -Z=D, local Y near global Z when viewing downward.
 # actual axes from Blender packed synthetic construction will be supplied externally.
 raise RuntimeError('Use Blender extracted exact source axes, not a separately author guess')
