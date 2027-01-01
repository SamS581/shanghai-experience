"""Private F07 geometric audit plan; not an actual render or passenger photo."""
import json,subprocess
from pathlib import Path
import numpy as np
from matplotlib import pyplot as plt
from matplotlib.patches import Rectangle, Circle
src=json.loads(Path('f07-native-audit.json').read_text())
data=json.loads(subprocess.check_output(['node','--input-type=module','-e',"""import {canOccupy,roundedInside,F04} from './ferry-f04-domain.js';let x=[],z=[],m={upper:[],lower:[]};for(let a=-5.4;a<=5.4;a+=.08)x.push(a);for(let b=-13.6;b<=13.6;b+=.08)z.push(b);for(let level of ['upper','lower'])for(let b of z)m[level].push(x.map(a=>roundedInside(a,b,F04.upperHalfX,F04.upperHalfZ,F04.deckCorner,.15)?canOccupy(level,a,b,1)?2:1:0));console.log(JSON.stringify({x,z,m}))"""],text=True))
from matplotlib.colors import ListedColormap
fig,axes=plt.subplots(1,2,figsize=(10.5,12),dpi=140)
fig.patch.set_facecolor('#f0f3f0')
colors=ListedColormap(['#d0e0e7','#f1e4ce','#d4e5d7'])
for ax,level in zip(axes,['upper','lower']):
 x=data['x'];z=data['z'];a=np.array(data['m'][level]);ax.imshow(a,extent=[min(x),max(x),min(z),max(z)],origin='lower',cmap=colors,vmin=0,vmax=2,interpolation='nearest')
 seats=[-5.7,-3.8,-1.7,3,5.2,6.8] if level=='upper' else [-8,-5.55,-3.1,3.25,5.55,7.75]
 for sign in [-1,1]:
  for ss in seats:
   cx=sign*(3.09 if level=='upper' else 4.12);l=1.1 if level=='upper' and ss==6.8 else (1.60 if level=='upper' else 1.67)
   ax.add_patch(Rectangle((cx-.38,ss-l/2),.76,l,facecolor='#d78b5c',edgecolor='#a05e3f',linewidth=.65))
  if level=='lower':
   for ss in [-6.7,-4.25,3.8,6.6]:ax.add_patch(Rectangle((sign*3.49-.085,ss-.33),.17,.66,facecolor='#ab3542',edgecolor='#713340'))
 ax.add_patch(Rectangle((-1.64,7.9),1.54,3.64,facecolor='#bdc3c0',edgecolor='#766e68',hatch='///',alpha=.85));ax.text(-.87,9.72,'stair',rotation=90,ha='center',va='center',fontsize=8)
 for s in src['snapshot0']:
  if s['level']!=level:continue
  t=s['envelope'];ax.add_patch(Rectangle((t['x0']-.025,t['z0']-.025),t['x1']-t['x0']+.05,t['z1']-t['z0']+.05,edgecolor='#003b58',facecolor='#1385a3',alpha=.80,linewidth=1.1))
  ax.add_patch(Circle((s['x'],s['z']),.13,color='#002f46'));ax.text(s['x']+(.48 if s['x']<0 else -.48),s['z'],str(s['i']+1),ha='center',va='center',color='#17333a',fontsize=9,weight='bold')
 ax.axvline(0,color='#486958',linewidth=.7,linestyle='--',alpha=.8)
 ax.set_title(level.upper()+' · '+str(sum(s['level']==level for s in src['snapshot0']))+' stationary visitors',fontsize=13,weight='bold')
 ax.set_aspect('equal');ax.set_xlim(-5.65,5.65);ax.set_ylim(-13.8,13.8);ax.set_xlabel('Vessel local transverse x (m)');ax.set_ylabel('Vessel length z (m) · bow down')
 ax.grid(alpha=.12)
fig.suptitle('F07 · anonymous standing spectator envelope plan\nNative Idle poses, no seated clip; not a visual render or surveyed passenger arrangement',fontsize=15,weight='bold',y=.975)
fig.text(.5,.036,'Green = allowed user walk domain | Tan = existing blocked domain | Orange = original seats | Red = F06 display | Blue = expanded skinned envelope',ha='center',fontsize=9)
fig.text(.5,.017,'12 authored passengers · 3,158 envelope probes, 120 native floor rays, 108 body rays, 144 actual skinned foot samples',ha='center',fontsize=9)
fig.subplots_adjust(left=.08,right=.96,bottom=.07,top=.915,wspace=.27)
Path('private-review-package').mkdir(exist_ok=True)
fig.savefig('private-review-package/F07-standing-passenger-clearance-plan.png',dpi=140)
