"""Actual shared-engine moving-camera shadow and emitter validation.
Uses native app controls, not alternate renderer/camera. The texel test measures
world-projected shadow grid stability; it does not assert pixel identity at
macroscopic camera translations or certify hardware timing.
"""
import base64,json,os
from pathlib import Path
from PIL import Image,ImageChops,ImageStat,ImageDraw
from playwright.sync_api import sync_playwright
from .http_review import app_server
out=Path('review/shadow-stability');out.mkdir(parents=True,exist_ok=True)
errors=[];results=[]
places=[('wukang',0,22,0.5,1.68,.25),('bund',2,353,-1,0,.2)]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e:errors.append(str(e)))
    p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
    p.on('requestfailed',lambda r:errors.append(r.failure))
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000);p.evaluate('review.start()')
    for name,i,s,x,yaw,pitch in places:
        for mood in [1,2,4]:
            images=[];rows=[]
            for k,off in enumerate([0,.0001,.25]):
                m=p.evaluate('async a=>{review.pose(...a);review.draw(0);await review.streamingReady();review.draw(0);return review.metrics()}',[i,s,x+off,yaw,pitch,mood])
                l=m['lighting'];assert l['emitterViolations']==l['glowingMatte']==0,l
                assert l['cascades']==[1536]*3 and l['halfFloat'] and l['halfRes'] and l['pmrem']
                assert not errors and m['glError']==0 and not m['issues'] and abs(m['eye']-1.65)<.001,(errors,m.get('eye'))
                file=out/f'{name}-{mood}-{k}.png';file.write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/png').split(',')[1]")));images.append(Image.open(file).convert('RGB'));rows.append(m)
            small=[];large=[]
            for c in range(3):
                b,a,z=[r['lighting']['shadowMatrices'][c] for r in rows]
                # Shadow texture matrix row X/Y excluding Z-depth. Tiny camera
                # movement must preserve the stationary world sampling origin;
                # a true texel step changes the offset by an integer texel.
                coeff=[0,4,8,1,5,9]
                assert max(abs(b[j]-a[j]) for j in coeff)<1e-8
                assert max(abs(b[j]-z[j]) for j in coeff)<1e-8
                sd=[(a[j]-b[j])*1536 for j in [12,13]];ld=[(z[j]-b[j])*1536 for j in [12,13]]
                assert max(abs(v-round(v)) for v in sd+ld)<1e-5,(name,mood,c,sd,ld)
                small.append(sd);large.append(ld)
            mae=sum(ImageStat.Stat(ImageChops.difference(images[0],images[1])).mean)/3
            # The near-identity screenshot is diagnostic; tiny differences at
            # occlusion boundaries and screen-space AO are expected.
            print(name,mood,'small grid',small,'translated grid',large,'sub-mm image error',mae,flush=True)
            results.append(dict(place=name,dial=mood,submillimetreGridSteps=small,translatedGridSteps=large,submillimetreMAE=mae,metrics=rows))
            (out/'report.json').write_text(json.dumps({'scenes':results,'errors':errors},indent=2))
    browser.close()
assert not errors,errors
sheet=Image.new('RGB',(1280,len(results)*384),(16,20,24));d=ImageDraw.Draw(sheet)
for i,r in enumerate(results):
    for c,k in enumerate([0,2]):
        im=Image.open(out/f"{r['place']}-{r['dial']}-{k}.png");sheet.paste(im.resize((640,360),Image.Resampling.LANCZOS),(c*640,i*384+24))
        d.text((c*640+8,i*384+5),f"{r['place']} | mood {r['dial']} | {['base','translated'][c]}",fill='white')
sheet.save(out/'translated-contact.jpg',quality=93)
