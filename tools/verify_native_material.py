"""Actual three-mood high-detail source slot review with two translated poses.
Requires the optional streamed pilot build. Not a production selection.
"""
import argparse,base64,json,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server
from PIL import Image,ImageDraw
parser=argparse.ArgumentParser();parser.add_argument('--reference',type=Path);args=parser.parse_args()
out=Path('review/native-material');out.mkdir(parents=True,exist_ok=True);rows=[];errors=[]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000);p.evaluate('review.start()')
    for index,s,x,yaw,pitch in [(3,22,.5,1.68,.25),(4,31,-1,.28,.08)]:
        for mood in [1,2,4]:
            name=f'arcade-{index}-{mood}';m=p.evaluate('async a=>{review.pose(...a);await review.prepareStreaming();review.draw(0);return review.metrics()}',[0,s,x,yaw,pitch,mood])
            assert m['arcade']['bays']==33 and m['streaming']['slot']['fallback']==0 and abs(m['eye']-1.65)<.001
            assert m['lighting']['emitterViolations']==m['lighting']['glowingMatte']==0 and not errors and not m['issues'] and m['glError']==0
            (out/(name+'.jpg')).write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]")))
            rows.append(dict(name=name,metrics=m));print(name,m['calls'],m['triangles'],flush=True)
    browser.close()
(out/'report.json').write_text(json.dumps({'views':rows,'errors':errors},indent=2))
if args.reference:
    sheet=Image.new('RGB',(1280,len(rows)*384),(16,20,24));d=ImageDraw.Draw(sheet)
    for y,r in enumerate(rows):
        for x,p in enumerate([args.reference,out]):
            f=p/(r['name']+'.jpg')
            if not f.exists():
                d.text((x*640+8,y*384+5),'No matched earlier frame: '+r['name'],fill='white');continue
            im=Image.open(f);sheet.paste(im.resize((640,360)),(x*640,y*384+24));d.text((x*640+8,y*384+5),('Prior' if x==0 else 'Calibrated')+' '+r['name'],fill='white')
    sheet.save(out/'comparison.jpg',quality=93)
