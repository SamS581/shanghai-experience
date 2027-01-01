"""Native UV1 triangle-coverage and dimensional audit (pixel-center strict interior tests)."""
import bpy,json,sys,numpy as np
from pathlib import Path
o=bpy.data.objects['HB1 source-conditioned central portal'];m=o.data;m.calc_loop_triangles()
R=1024
uv=m.uv_layers['UV1_unique'].data
counts=np.zeros((R,R),dtype=np.uint16)
degenerate=0;bad=0;degenerate_nonzero=0;overlap_details=[];owner=np.full((R,R),-1,dtype=np.int32)
for t in m.loop_triangles:
    p=np.asarray([uv[i].uv[:] for i in t.loops],dtype=np.float64)*R
    if np.min(p)<-1e-4 or np.max(p)>R+1e-4:bad+=1
    a,b,c=p;v0=b-a;v1=c-a;det=v0[0]*v1[1]-v0[1]*v1[0]
    if abs(det)<1e-9:
        degenerate+=1;degenerate_nonzero+=int(t.area>1e-10);continue
    x0=max(0,int(np.floor(np.min(p[:,0]))));x1=min(R,int(np.ceil(np.max(p[:,0]))))
    y0=max(0,int(np.floor(np.min(p[:,1]))));y1=min(R,int(np.ceil(np.max(p[:,1]))))
    if x0>=x1 or y0>=y1:continue
    y,x=np.mgrid[y0:y1,x0:x1];px=x+.5-a[0];py=y+.5-a[1]
    u=(px*v1[1]-py*v1[0])/det;v=(v0[0]*py-v0[1]*px)/det
    inside=(u>1e-6)&(v>1e-6)&(u+v<1-1e-6)
    prior=owner[y0:y1,x0:x1]; yy,xx=np.where(inside&(prior>=0));
    for Y,X in zip(yy,xx):overlap_details.append(dict(previous=int(prior[Y,X]),current=t.polygon_index,xy=[int(x0+X),int(y0+Y)]))
    prior[inside]=t.polygon_index
    counts[y0:y1,x0:x1]+=inside.astype(np.uint16)
b=[[float(min(v.co[k] for v in m.vertices)),float(max(v.co[k] for v in m.vertices))] for k in range(3)]
low=[v.co for v in m.vertices if v.co.z<=2.15]
maxLow=max(-v.y for v in low)
result=dict(triangles=len(m.loop_triangles),vertices=len(m.vertices),uv1_nonempty=int((counts>0).sum()),uv1_overlap_pixels=int((counts>1).sum()),uv1_max_count=int(counts.max()),uv1_resolution=R,uv1_out_of_bounds=bad,uv1_degenerate_triangles=degenerate,uv1_degenerate_nonzero_geometry=degenerate_nonzero,overlap_details=overlap_details[:40],boundsBlender=b,lowVertices=len(low),maxLowOutwardM=float(maxLow))
path=Path(sys.argv[sys.argv.index('--')+1]);path.write_text(json.dumps(result,indent=2));print(json.dumps(result))
assert bad==0 and result['uv1_overlap_pixels']==0 and maxLow<=.34,result
