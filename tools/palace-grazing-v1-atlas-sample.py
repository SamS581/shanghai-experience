"""Generate private CPU source centroid/atlas sample input. Run after fixture
CLI in a scratch directory with ordinary restored project assets; never commit
the generated raw JSON or photo pixels."""
import json,numpy as np
from PIL import Image
A=np.array(json.load(open('native-material-centroids.json')))
im=np.array(Image.open('palace-light-v2-assets/palace-upper-irradiance.webp'))/255
h,w=im.shape[:2]
u=np.clip((A[:,7]*w).astype(int),0,w-1)
v=np.clip(((1-A[:,8])*h).astype(int),0,h-1)
tex=im[v,u];mask=A[:,6]>.7
B=np.column_stack([A[mask,:7],A[mask,9],tex[mask,:3]**2,tex[mask,3]])
open('native-atlas-samples.json','w').write(json.dumps(B.tolist()))
