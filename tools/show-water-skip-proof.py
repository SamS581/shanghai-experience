#!/usr/bin/env python3
"""Diagnostic angular grid graphic; not a screenshot or measured route usage."""
from PIL import Image,ImageDraw
import json
from pathlib import Path
q=json.load(open('proof/native-water-clip-audit.json'));angles=[-45,-20,0,4,10,19,24,25,25.25,25.5,26,30,45,65,85];routes=['nanjing','crossing','quay'];W,H=1440,470;im=Image.new('RGB',(W,H),(24,26,30));d=ImageDraw.Draw(im);d.text((24,20),'V70 WATER REFLECTION / exact native receiver clip proof',fill=(248,248,247));d.text((24,43),'Actual 93-triangle source water. 51 degree native FOV. CPU geometry only; no browser timing or rendered pixels.',fill=(210,212,214));d.text((24,72),'0/60 named land + 0/60 modern ferry normal views qualify. 0/1,332 dense normal look checks qualify.',fill=(247,213,167));d.text((24,94),'1,332/1,332 dense +30 degree looks qualify. Steep downward land looks can also avoid water.',fill=(206,234,217));x0=170;col=82;rh=68;y0=151
for j,a in enumerate(angles):d.text((x0+j*col+12,y0-20),str(a)+'deg',fill=(220,221,223))
for i,r in enumerate(routes):
 y=y0+i*rh;d.text((25,y+15),r.capitalize(),fill='white');
 for j,a in enumerate(angles):
  row=q['angleGrid']['byAngle'][f'{r}/{a}'];fr=row['skip']/row['tested'];base=(74,83,91);green=(62,139,112);c=tuple(round(base[k]*(1-fr)+green[k]*fr) for k in range(3));x=x0+j*col;d.rounded_rectangle((x,y,x+col-5,y+rh-10),radius=5,fill=c);d.text((x+10,y+11),f'{row["skip"]}/{row["tested"]}',fill='white');d.text((x+10,y+29),f'{fr*100:.0f}%',fill=(230,235,236))
d.text((24,378),'Gray: retain native Water reflection. Green: whole receiver outside expanded clip. Every unknown retains native.',fill=(215,220,223));d.text((24,402),'38 representative mapped route positions x 8 headings x 15 elevations. Not a user-look frequency distribution.',fill=(215,220,223));d.text((24,426),'All 2,030 qualifying angular diagnostics still reach original native receiver bounding sphere.',fill=(215,220,223));im.save('proof/native-water-clip-qualification.png',optimize=True)
