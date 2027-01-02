"""Merge original OSM building context with independently archived southern extract.
Source footprints are ODbL database data. Estimated elevations are marked.
The four detailed hero meshes are excluded by their original OSM IDs.
"""
import argparse,hashlib,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('southern',type=Path);p.add_argument('out',type=Path);a=p.parse_args()
frame=json.loads(Path('reference/bund-frame.json').read_text());south=json.loads(a.southern.read_text())
assert south['sourceSha256']=='c078d9bc62fe1a5f400fd638896f3a7f9d9c0253afa6ead88f3d5e01ac077242'
heroes={h['id'] for h in frame['heroes']}; context={}
for b in frame['context']:
    if b['id'] in heroes:continue
    context[b['id']]={k:b[k] for k in ('id','name','bank','ring','height','heightSource')}
def numeric(v):
    try:return float(str(v).split()[0])
    except (ValueError,TypeError):return None
for b in south['buildings']:
    if b['id'] in heroes or b['id'] in context:continue
    t=b['tags'];h=numeric(t.get('height'));levels=numeric(t.get('building:levels'));source='height' if h else 'building:levels' if levels else 'estimated';h=h or (levels*3.25 if levels else 15.)
    ring=b['en'];ring=ring[:-1] if ring[0]==ring[-1] else ring
    if len(ring)<3:continue
    context[b['id']]={'id':b['id'],'name':t.get('name:en',t.get('name','')),'bank':'west','ring':ring,'height':h,'heightSource':source}
output={'schema':1,'origin':frame['origin'],'license':'© OpenStreetMap contributors, ODbL 1.0; https://www.openstreetmap.org/copyright','sources':[frame['sourceSha256'],south['sourceSha256']],'excludedHeroes':sorted(heroes),'context':list(context.values()),'limitation':'Footprints from source; elevations and material details not independently verified. These are context meshes, not finished facades.'}
a.out.write_text(json.dumps(output,separators=(',',':'),ensure_ascii=False)+'\n');print('context footprints',len(context),'mapped heights',sum(b['heightSource']!='estimated' for b in context.values()),'excluded',sorted(heroes))
