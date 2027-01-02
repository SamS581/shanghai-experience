"""Actual integrated shared-light app proof of the metric source scene.
This verifies source-model mount, no overlapping folded skyline, and actual
translated eye-height WebGL images. It does NOT certify physical navigation,
independent photo registration, production materials or release performance.
"""
import base64,json,math,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server
out=Path('review/metric-city');out.mkdir(parents=True,exist_ok=True)
errors=[];results=[]
places=[('reveal',2,12.550708083330177,-132.5943499999389,1.656,1.45,.16,3),('reveal-translated',2,12.55,-124.59435,1.656,1.45,.16,3),('ferry-midpoint',3,728.439497131348,712.7835312498717,3.45,2.1,.19,4),('reveal-day',2,12.550708083330177,-132.5943499999389,1.656,1.45,.16,1),('reveal-west',2,-1,-132.59435,1.656,-1.50,.15,1),('nanjing-arrival',2,-68,-132.59435,1.656,1.57,.08,1),('reveal-night',2,12.55,-124.59435,1.656,1.45,.16,4)]
selected=os.getenv('METRIC_VIEWS');places=[p for p in places if not selected or p[0] in selected.split(',')]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720})
    p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None);p.on('requestfailed',lambda r:errors.append(r.failure))
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000);p.evaluate('review.start()')
    for name,*args in places:
        m=p.evaluate('async a=>{review.metricPose(...a);await review.prepareStreaming();await review.streamingReady();review.draw(0);return review.metrics()}',args)
        city=m['metricCity'];assert city['active'] and city['visible'] and city['loaded'] and city['legacyVisible']==0,(city,m['streaming'])
        assert len(city['models'])>=5 and {'context','heroes','east-context','west-promenade','west-heritage'}<=set(city['modelKeys']) and max(abs(a-b) for a,b in zip(m['position'],city['eye']))<1e-6
        assert not errors and m['glError']==0 and not m['issues'],(errors,m['issues'])
        f=out/f'{name}.png';f.write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/png').split(',')[1]")))
        results.append({'view':name,'args':args,'metrics':m});print(name,'actual shares',city['models'],'camera',m['position'],'legacy',city['legacyVisible'],flush=True)
        (out/'report.json').write_text(json.dumps({'views':results,'errors':errors},indent=2))
    browser.close()
assert not errors,errors
