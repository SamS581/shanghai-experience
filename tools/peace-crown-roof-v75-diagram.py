"""Private native analytical diagram only; no source pixels viewed or compiled."""
import json
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon, Rectangle
import numpy as np
P=Path('private-review/peace-crown-v75')
r=json.loads((P/'camera-registration.json').read_text())
d0=json.loads((P/'native-gate.json').read_text())['audit'];d2=json.loads((P/'native-gate-pcrt2.json').read_text())['audit']
fig,axs=plt.subplots(1,3,figsize=(14,6),layout='constrained')
for ax,name,d in zip(axs[:2],['Native old pointed roof','PCRT2 square crown (candidate)'],[d0,d2]):
 w=d['width'];base=d['baseY'];top=d['upperY'];hip=d['hipY'];u=d['upperWidth']
 if 'old' in name:
  poly=[[-w/2,base],[w/2,base],[0,73.05]]
  ax.add_patch(Polygon(poly,closed=True,facecolor='#507e71',edgecolor='#30483d'));ax.add_patch(Rectangle((-1.19,73.05),2.38,1.2,facecolor='#9a8f7a'));ax.add_patch(Rectangle((-.85,74.21),1.7,.64,facecolor='#20332d'));ax.add_patch(Rectangle((-1.025,75.15),2.05,.30,facecolor='#507e71'))
 else:
  ax.add_patch(Rectangle((-w/2,base),w,hip-base,facecolor='#507e71',edgecolor='#30483d'));ax.add_patch(Polygon([[-w/2,hip],[w/2,hip],[u/2,top],[-u/2,top]],closed=True,facecolor='#507e71',edgecolor='#943f39',lw=2.5));ax.add_patch(Rectangle((-1.19,71),2.38,.58,facecolor='#92483f'));ax.add_patch(Rectangle((-.88,72.1),1.76,2.55,facecolor='#293d39'));ax.add_patch(Rectangle((-1.18,74.64),2.36,.30,facecolor='#92483f'));ax.add_patch(Rectangle((-1.025,75.15),2.05,.30,facecolor='#507e71'))
 ax.plot([0,0],[75.4,76.9],c='k',lw=1);ax.set_xlim(-9,9);ax.set_ylim(53,78);ax.set_aspect('equal');ax.set_title(name);ax.set_xlabel('native x (m)');ax.set_ylabel('native y (m)');ax.axhline(77,ls=':',c='gray');ax.grid(alpha=.15)
ax=axs[2];o=np.array(r['roofObserved']);ax.scatter(*o.T,c='k',label='2020 manual source picks')
for name,color in [('old','#888888'),('PCRT1','#D5A03D'),('PCRT2','#318270')]:
 a=np.array(r['variants'][name]['projected']);ax.scatter(*a.T,c=color,label=name,marker='x')
 for q,t in zip(a,o):ax.plot([q[0],t[0]],[q[1],t[1]],c=color,alpha=.4)
ax.invert_yaxis();ax.set_aspect('equal');ax.set_title('Conditional geotagged projection\n(source manual observations only)');ax.set_xlabel('source x (px)');ax.set_ylabel('source y (px)');ax.legend(fontsize=8);ax.grid(alpha=.15)
fig.suptitle('Peace Hotel roof source morphology — native/analytic proof, NOT browser render\nPublished 77 m / 19 m roof; camera solution provisional (principal point bound); no visual selection')
fig.savefig(P/'roof-native-analytic-diagram.png',dpi=150)
