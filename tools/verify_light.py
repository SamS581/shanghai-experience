"""Focused native HDR review. The complete Phase 0 sweep remains mandatory."""
import argparse
import base64
import json
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
from .http_review import app_server
from .phase0 import VIEWS, MOODS, defects

parser=argparse.ArgumentParser()
parser.add_argument('--arcade',action='store_true',help='Requires an app built with --arcade')
parser.add_argument('--reference',type=Path,help='Directory of matched Phase 0b 1280x720 frames')
args=parser.parse_args()
out=Path('review/arcade' if args.arcade else 'review/shared')
out.mkdir(parents=True,exist_ok=True)
views=[(hero,idx,dial) for hero,idx in [('wukang',1),('arcade',2),('arcade',3)] for dial in MOODS]
views.extend([('bund',3,2),('ferry',3,4),('yuyuan',1,4),('lujiazui',2,2),('deck',2,1)])
errors=[]
with app_server() as url,sync_playwright() as pw:
    b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),
                         args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=b.new_page(viewport={'width':1280,'height':720})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
    page.on('requestfailed',lambda r:errors.append(r.failure))
    page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
    page.goto(url+'?review')
    page.wait_for_function('!!window.review',timeout=90000)
    page.evaluate('review.start()')
    for hero,j,dial in views:
        name=f'{hero}-{j}-{dial}'
        i,poses=VIEWS[hero]
        m=page.evaluate('args=>{review.pose(...args);review.draw(0);return review.metrics()}',
                        [i,*poses[j-1],dial])
        m['releaseDefects']=defects(m,hero,MOODS[dial])
        (out/(name+'.json')).write_text(json.dumps(m,indent=2))
        print(name,m['calls'],m['triangles'],m['after']['bytes'],m['releaseDefects'],flush=True)
        assert not errors and m['glError']==0 and not m['issues'],errors
        assert m['resolution']==[1280,720] and abs(m['eye']-1.65)<.001
        assert m['mood']==MOODS[dial]
        assert all(m[k]==m['three'][k]>0 for k in ['calls','triangles'])
        light=m['lighting']
        assert light['pmrem'] and light['halfFloat'] and light['halfRes']
        assert light['cascades']==[1536]*3 and light['emitters']>0 and light['foliageEmission']==0
        assert bool(m.get('arcade'))==args.arcade
        if args.arcade:
            assert m['arcade']['bays']==33 and m['arcade']['triangles']>0
        data=page.evaluate("review.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]")
        (out/(name+'.jpg')).write_bytes(base64.b64decode(data))
    b.close()
assert not errors,errors
if args.reference:
    from PIL import Image,ImageDraw
    for k in range(0,len(views),3):
        group=views[k:k+3]
        sheet=Image.new('RGB',(1280,len(group)*384),(18,20,28))
        ink=ImageDraw.Draw(sheet)
        for row,(hero,j,dial) in enumerate(group):
            name=f'{hero}-{j}-{dial}'
            for col,folder in enumerate((args.reference,out)):
                with Image.open(folder/(name+'.jpg')) as im:
                    assert im.size==(1280,720)
                    x,y=640*col,384*row
                    sheet.paste(im.resize((640,360),Image.Resampling.LANCZOS),(x,y))
                    ink.text((x+8,y+364),('Phase 0b' if not col else out.name)+'   '+name,fill='white')
        sheet.save(out/f'pair-{k}.jpg',quality=94)
