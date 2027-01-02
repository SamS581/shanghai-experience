"""Actual primary app, native upper-deck proof at translated geographic chord
stations and continuous off-berth preview controls. Never claim real docking."""
import base64,json,os,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server
out=Path('review/metric-ferry');out.mkdir(parents=True,exist_ok=True);rows=[];errors=[]
places=[('departing-deck',.15,4.5,0,1.48,.10,3),('midcourse-deck',.50,4.5,0,1.9,.15,4),('approach-deck',.83,-4.5,1,-1.7,.0,4)]
selected=os.getenv('METRIC_FERRY_VIEWS');places=[p for p in places if not selected or p[0] in selected.split(',')]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/usr/bin/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1280,'height':720});p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None);p.on('requestfailed',lambda r:errors.append(r.failure))
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000);p.evaluate('review.start()')
    def verify(name,m,args):
        city=m['metricCity'];assert city['active'] and city['visible'] and city['loaded'] and city['legacyVisible']==0 and 'ferry' in city['modelKeys'],(city,m['streaming'])
        assert abs(m['eye']-1.65)<.0025,(name,m['eye'],m['position']);assert not errors and m['glError']==0 and not m['issues'],(errors,m['issues'])
        (out/f'{name}.png').write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/png').split(',')[1]")))
        rows.append({'view':name,'args':args,'metrics':m});print(name,'actual ferry eye',m['eye'],'position',m['position'],'matte',m['lighting']['glowingMatte'],flush=True)
        (out/'report.json').write_text(json.dumps({'views':rows,'errors':errors},indent=2))
    for name,*args in places:
        m=p.evaluate('async a=>{review.metricFerryPose(...a);await review.prepareStreaming();await review.streamingReady();review.draw(0);return review.metrics()}',args);verify(name,m,args)
    if not os.getenv('METRIC_FERRY_STATIC_ONLY'):
        # Real development route reaches its disclosed preview button; use
        # native menu handler rather than an undisclosed mid-street jump.
        p.evaluate('d=>review.startMetricWalk(d)',903.0550220663865)
        p.click('#guide');p.evaluate('review.draw(.1)');p.wait_for_selector('#metric-ferry-preview',state='visible')
        p.click('#metric-ferry-preview');p.wait_for_function('review.ferryState()?.position');before=p.evaluate('review.ferryState()');p.evaluate('review.draw(.1)');after=p.evaluate('review.ferryState()')
        assert .095<after['elapsed']-before['elapsed']<.105
        assert math.dist(before['position'],after['position'])>1.0, (before,after)
        verify('actual-moving-deck',p.evaluate('review.metrics()'),[before,after])
        p.keyboard.down('w');p.evaluate('review.draw(.1)');p.keyboard.up('w');walk=p.evaluate('review.ferryState()');assert math.dist([after['x'],after['z']],[walk['x'],walk['z']])>.12
        verify('actual-deck-WASD',p.evaluate('review.metrics()'),[after,walk])
        p.evaluate('review.startMetricFerry(.999,1)');p.evaluate('review.draw(.1)');end=p.evaluate('review.ferryState()');assert abs(end['elapsed']-82)<1e-8 and p.evaluate('review.p.s<505');verify('off-berth-end',p.evaluate('review.metrics()'),[end])
    browser.close()
assert not errors,errors
