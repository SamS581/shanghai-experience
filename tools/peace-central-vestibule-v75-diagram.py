"""Generate native geometry analysis diagram, not a photoreal rendered view."""
from pathlib import Path
import argparse,json,os
os.environ.setdefault('MPLCONFIGDIR','/tmp/peace-pcv1-mpl')
import matplotlib;matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Rectangle,Circle
from matplotlib.collections import PolyCollection
import numpy as np
p=argparse.ArgumentParser();p.add_argument('native',type=Path);p.add_argument('clearance',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
r=json.loads(a.native.read_text());c=json.loads(a.clearance.read_text());x=r['audit']['sourcePortal']['x']
fig,axes=plt.subplots(1,3,figsize=(15,5.3),facecolor='#f4f3ef');fig.suptitle('Peace Hotel central entrance | exact native geometry analysis, not a rendered scene',fontsize=15,fontweight='bold',y=.975)
for ax in axes:
 ax.set_facecolor('#fbfaf6');ax.set_aspect('equal');ax.grid(alpha=.14);ax.tick_params(labelsize=8);ax.spines[['top','right']].set_visible(False)
def footprint(ax,after):
 ax.axhline(0,color='#9d9180',lw=2,label='source front / street');ax.axhline(-.60,color='#4c88a0',lw=1.5,ls='--',label='existing exterior glazing');ax.axhline(-2.73883,color='#44413d',lw=2,label='retained source shadow core')
 for z in [0,-.60,-2.73883]:ax.text(-2.66,z+.065,{'0':'Street'}.get(str(z),''),fontsize=8)
 for b in r['audit']['removedBoxes']:
  if not after and b['sourceMaterial']=='3e382f':
   xx,y,z=b['center'];w,h,d=b['size'];ax.add_patch(Rectangle((xx-x-w/2,z-d/2),w,d,color='#ab4a43',alpha=.78))
 if after:
  # Actual generated native triangles are projected in plan. Filled new
  # stone/wood/metal surfaces, no substituted diagram of imagery.
  for g in c['nativeGeometryOutline']:
   P=np.asarray(g['triangles']);C=g['color'];name=g['name'];idx=int(name.split()[-1])
   pts=P[:,:,[0,2]].copy();pts[:,:,0]-=x
   if idx==0:alpha=.24;edge='none'
   elif idx==6:alpha=.10;edge='#3b91a8'
   elif idx in [1,2,3]:alpha=.45;edge='#574b36'
   else:alpha=.18;edge='none'
   ax.add_collection(PolyCollection(pts,facecolors='#'+C,edgecolors=edge,linewidths=.13,alpha=alpha))
  ax.add_patch(Circle((0,-1.60),.935,fill=False,edgecolor='#2a6f60',lw=1.4,ls='--'))
  ax.annotate('1.80 m authored drum\nsource typology, not surveyed',xy=(.5,-1.6),xytext=(1.15,-.9),fontsize=8,arrowprops={'arrowstyle':'->','color':'#28665a'},ha='left')
  ax.annotate('Landing extension\nto actual core limit',xy=(-1.5,-2.37),xytext=(-2.55,-3.18),fontsize=8,arrowprops={'arrowstyle':'->','color':'#28665a'})
 else:
  ax.annotate('Opaque shallow proxy\nfirst-hit blocker at −1.30/−1.43 m',xy=(0,-1.43),xytext=(-2.55,-3.10),fontsize=9,arrowprops={'arrowstyle':'->','color':'#a84039'})
 ax.set(xlim=(-2.86,2.86),ylim=(-3.34,.40),xlabel='Local portal horizontal (m)',ylabel='Depth behind facade (m)')
 ax.set_title('B — native candidate plan' if after else 'A — original proxy plan',fontweight='bold',fontsize=11)
footprint(axes[0],False);footprint(axes[1],True)
ax=axes[2]
for g in c['nativeGeometryOutline']:
 P=np.asarray(g['triangles']);idx=int(g['name'].split()[-1]);pts=P[:,:,[2,1]]
 ax.add_collection(PolyCollection(pts,facecolors='#'+g['color'],edgecolors='#524c40' if idx in [1,2,3] else 'none',linewidths=.12,alpha=.27 if idx!=6 else .08))
for z,la,co in [(0,'source facade','#9d9180'),(-.60,'exterior glass','#4c88a0'),(-2.73883,'retained shadow','#44413d')]:
 ax.axvline(z,color=co,lw=1.4,ls='--' if z!=0 else '-')
ax.axvline(-1.43,color='#ab4a43',lw=2,ls=':');ax.axhline(.273,color='#2a6f60',lw=1.2,ls='--')
ax.annotate('Floor seam .273 m\n16 native rays exact',xy=(-1.38,.273),xytext=(-2.65,-.48),fontsize=8,arrowprops={'arrowstyle':'->','color':'#28665a'})
ax.annotate('Old shallow rear plane',xy=(-1.43,2.2),xytext=(-2.65,4.27),fontsize=8,arrowprops={'arrowstyle':'->','color':'#ab4a43'})
ax.set(xlim=(-3.02,.35),ylim=(-.70,4.65),xlabel='Depth behind facade (m)',ylabel='Height (m)');ax.set_title('C — native candidate depth section',fontweight='bold',fontsize=11)
fig.text(.5,.015,'58/58 pinned proxy first hits removed; 46 deepen >25 cm (max 1.29 m). 51 adjacent/upper and 74 exterior-glass first hits exact. Actual browser appearance pending.',ha='center',fontsize=9,color='#383732')
fig.tight_layout(rect=(0,.06,1,.92));fig.savefig(a.out,dpi=130,facecolor=fig.get_facecolor());plt.close(fig)
