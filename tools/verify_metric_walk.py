"""Actual primary app, real-distance development Bund route input/support proof.
Unit tests cover all 903m samples without visual frames; this browser audit
exercises user entry, WASD, guide drift, translated river view and end support.
No claim of all-route browser traversal, authentic grade or ferry boarding.
"""
import base64,json,math,os
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server
route=json.loads(Path('reference/metric-west-route.json').read_text());out=Path('review/metric-walk');out.mkdir(parents=True,exist_ok=True)
errors=[];rows=[]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':960,'height':540})
    p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None);p.on('requestfailed',lambda r:errors.append(r.failure))
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000)
    p.click('#start');p.wait_for_function('document.querySelector("#intro").hidden&&review.walkState()?.position',timeout=240000)
    def draw(label,step=0):
        data=p.evaluate('s=>{review.draw(s);return {metrics:review.metrics(),walk:review.walkState()}}',step);m=data['metrics'];w=data['walk'];assert m['metricCity']['visible'] and m['metricCity']['legacyVisible']==0 and len(m['metricCity']['models'])==5,(m['metricCity'],w)
        assert abs(m['eye']-1.65)<.002,(label,m['eye'],m['position']);assert not errors and m['glError']==0 and not m['issues'],(label,errors,m['issues'])
        rows.append({'label':label,**data});print(label,'actual distance',w['distance'],'support',m['eye'],flush=True)
        (out/'report.json').write_text(json.dumps({'views':rows,'errors':errors},indent=2));return w
    before=draw('user-entry');p.keyboard.down('w')
    after=draw('WASD-forward',.1);p.keyboard.up('w');assert .12<after['distance']-before['distance']<.15,(before,after)
    p.evaluate('d=>review.startMetricWalk(d)',route['revealM']+8);p.evaluate('review.look(1.45,.16)');at=draw('shore-eye')
    p.click('#guide');after=draw('guided-drift',.1);assert .12<after['distance']-at['distance']<.15
    (out/'actual-shore-walk.png').write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/png').split(',')[1]")))
    p.evaluate('d=>review.startMetricWalk(d)',route['lengthM']-.08);draw('terminal-approach');p.click('#guide');end=draw('terminal-bound',.1);assert abs(end['distance']-route['lengthM'])<1e-6 and p.evaluate('review.p.s<480')
    browser.close()
assert not errors,errors
