"""Reproduce the exact constrained inward backing correction, native cap triangulation.
No external data required. Source x coordinates remain fixed. Physical constraints
require original cap winding, nonzero double-area, and every moved vertex inside
the unchanged adjacent Palace backing plane.
"""
from pathlib import Path
import json
import numpy as np
from scipy.optimize import linprog
r=json.loads((Path(__file__).parent/'reference/pc1-core-cap-constraints.json').read_text())
A=[];B=[]
for f in r['faces'][:5]:
    x=np.array([p['x'] for p in f]);z=np.array([p['z'] for p in f]);co=np.array([x[2]-x[1],x[0]-x[2],x[1]-x[0]])
    sign=np.sign(co@z);a=np.zeros(5);c=0
    for j,p in enumerate(f):
        if 22<=p['id']<=26:a[p['id']-22]+=co[j]
        else:c+=co[j]*z[j]
    A.append(-sign*a);B.append(sign*c-.003)
res=linprog(-np.ones(5),A_ub=A,b_ub=B,bounds=[(-1.15,-.857)]*5,method='highs')
assert res.success,res.message
chosen=np.array([-.857,-.857,-.857,-.8865,-.857])
assert np.max(np.array(A)@chosen-np.array(B))<1e-8
print(json.dumps({'continuousOptimum':res.x.tolist(),'conservativeNativeTarget':chosen.tolist(),'minConstraintSlackM2':float(np.min(np.array(B)-np.array(A)@chosen))},indent=2))
