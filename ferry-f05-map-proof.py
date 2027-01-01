"""Private geometric explanation; not a photograph or surveyed berth."""
import json, math, subprocess
from pathlib import Path
import matplotlib
matplotlib.use('Agg')
import matplotlib.pyplot as plt
from matplotlib.patches import Polygon
datafile=Path('private-review-package/F05-map-native-data.json');datafile.parent.mkdir(exist_ok=True,parents=True)
script="""import {berthFrame,f05Routes,fixedSideSeam,safeSideHandoff,sideDockPlate,f05MapAudit} from './ferry-side-berth-f05-domain.js';import {terminalSource} from './terminal-route.js';let r={mapAudit:f05MapAudit(),routes:f05Routes(),banks:{}};for(let bank of ['west','east']){let f=berthFrame(bank);r.banks[bank]={frame:f,seam:fixedSideSeam(bank),handoff:safeSideHandoff(bank),plate:sideDockPlate(bank),polys:Object.entries(terminalSource.data[bank].ways).filter(([id,v])=>v.tags.man_made==='pier'&&v.en.length>=4).map(([id,v])=>({id,en:v.en}))}}console.log(JSON.stringify(r,null,2))"""
datafile.write_text(subprocess.check_output(['node','--input-type=module','-e',script],text=True))
p=json.load(datafile.open())
fig,axes=plt.subplots(1,2,figsize=(11.4,6.6),dpi=140)
fig.patch.set_facecolor('#f3f5f4')
def outline(center,f):
 u=f['tangent'];v=f['out'];r=2.3;points=[]
 for sx,sy,start in [(1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)]:
  # x parallel tangent, y outward; standard rounded rect corners.
  cx=sx*(13.5-r);cy=sy*(5.3-r)
  for t in range(start,start+91,5):
   a=math.radians(t);x=cx+r*math.cos(a);y=cy+r*math.sin(a);points.append([center[i]+u[i]*x+v[i]*y for i in [0,1]])
 return points
for ax,bank in zip(axes,['west','east']):
 b=p['banks'][bank];f=b['frame'];n=f['marker'];ax.set_facecolor('#dce9ef')
 for r in b['polys']:
  ax.add_patch(Polygon(r['en'],closed=True,facecolor='#b7b8ac',edgecolor='#5d6760',alpha=.72,linewidth=1.0));pt=r['en'][0];ax.text(pt[0],pt[1],r['id'],fontsize=5.5,color='#5a7770',clip_on=True)
 u=f['tangent'];v=f['out'];c=f['contact'];center=f['center']
 if bank=='west':
  old=[n[i]+v[i]*(5.3+.55) for i in [0,1]]
  ax.add_patch(Polygon(outline(old,f),closed=True,facecolor='#e77d73',edgecolor='#a42425',alpha=.26,linestyle='--',linewidth=2,label='Rejected unshifted hull'))
 # physical bounded strip and corrected vessel
 lo,hi=f['strip'];s=[[n[i]+u[i]*a+v[i]*b for i in [0,1]] for a,b in [(lo,-3.72),(hi,-3.72),(hi,0),(lo,0)]]
 ax.add_patch(Polygon(s,closed=True,facecolor='#c4a38c',edgecolor='#986d4f',alpha=.8,label='Authored floating strip'))
 ax.add_patch(Polygon(outline(center,f),closed=True,facecolor='#fffdf2',edgecolor='#215b77',alpha=.90,linewidth=2,label='F04 corrected hull'))
 rr=p['routes'][bank];ax.plot([r['en'][0] for r in rr],[r['en'][1] for r in rr],color='#e18b19',linewidth=2.4,label='F05 modeled passenger path')
 pa,bp=b['plate']['start']['en'],b['plate']['end']['en'];ax.plot([pa[0],bp[0]],[pa[1],bp[1]],color='#bd2a20',linewidth=3.0,label='1.67 m side plate')
 ax.scatter([n[0]],[n[1]],s=45,marker='o',facecolors='#182e43',edgecolors='white',label='Unchanged OSM marker',zorder=8)
 ax.scatter([c[0]],[c[1]],s=55,marker='D',facecolors='#da3e29',edgecolors='white',label='Authored contact',zorder=9)
 if bank=='west':
  ax.annotate('10 m inferred contact offset',(c[0],c[1]),xytext=(n[0]+3,n[1]-14),fontsize=8,arrowprops={'arrowstyle':'->','color':'#313f52'},bbox={'facecolor':'white','alpha':.88,'edgecolor':'none'})
 else: ax.annotate('Contact at mapped node',(c[0],c[1]),xytext=(n[0]-34,n[1]+13),fontsize=8,arrowprops={'arrowstyle':'->','color':'#313f52'},bbox={'facecolor':'white','alpha':.88,'edgecolor':'none'})
 ax.set_aspect('equal');ax.set_xlim(n[0]-39,n[0]+36);ax.set_ylim(n[1]+46,n[1]-39);ax.set_xlabel('Easting (m)');ax.set_ylabel('Southing (m)');ax.set_title(('Jinling (west)' if bank=='west' else 'Dongchang (east)')+' · map-constrained nominal berth',fontsize=12,weight='bold')
 ax.grid(alpha=.22);ax.legend(fontsize=7,loc='lower left',framealpha=.86)
fig.suptitle('F05 · lower side-height transfer and pier footprint constraints',fontsize=15,weight='bold')
fig.text(.5,.015,'OpenStreetMap contributors (ODbL) · geometric interpretation / no survey · nominal rounded hull, not navigation certification',ha='center',fontsize=9)
fig.subplots_adjust(left=.075,right=.975,bottom=.12,top=.89,wspace=.31)
fig.savefig('private-review-package/F05-map-berth-plan.png',dpi=140)
