"""Actual shared entry-point modeled gate, boarding seam, moving lower deck,
and arrival/terminal floor support audit. Witness geometry is source-informed,
not a surveyed real boarding process; preserve exact local/EN handoff.
"""
import json,os,base64,math
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server
route=json.loads(Path('reference/metric-terminal-route.json').read_text());out=Path('review/metric-port');out.mkdir(parents=True,exist_ok=True);rows=[];errors=[]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    p=browser.new_page(viewport={'width':1024,'height':576});p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None);p.on('requestfailed',lambda r:errors.append(r.failure))
    p.goto(url+'?review');p.wait_for_function('!!window.review',timeout=90000);p.evaluate('review.start()')
    def draw(label,step=0,expected=None):
        data=p.evaluate('s=>{review.draw(s);return {metrics:review.metrics(),port:review.portState(),walk:review.walkState()}}',step);m=data['metrics'];city=m['metricCity'];assert city['active'] and city['visible'] and city['legacyVisible']==0 and 'terminals' in city['modelKeys'],(city,m['streaming']);assert abs(m['eye']-1.65)<.006,(label,m['eye'],m['position']);assert not errors and m['glError']==0 and not m['issues'],(label,errors,m['issues']);assert m['lighting']['glowingMatte']==0 and m['lighting']['emitterViolations']==0
        if expected:assert data['port']['stage']==expected,(label,data['port'])
        if data['port']:
            dock=city['terminal']['dock'];assert city['terminal']['openPlates']==(3 if dock else 0) and city['terminal']['closedBarriers']==(1 if dock else 2) and city['terminal']['openGates']==(1 if dock else 0),(label,city['terminal'])
        rows.append({'label':label,**data});print(label,'eye',m['eye'],'stage',data['port']['stage'] if data['port'] else 'walk','dock',city['terminal'],flush=True)
        (out/'report.json').write_text(json.dumps({'views':rows,'errors':errors},indent=2));(out/f'{label}.png').write_bytes(base64.b64decode(p.evaluate("review.renderer.domElement.toDataURL('image/png').split(',')[1]")));return data
    if not os.getenv('METRIC_PORT_EAST_ONLY'):
        p.evaluate('d=>review.startMetricWalk(d)',route['legacyRootHandoff']['westArcM']-.08);draw('west-gate-approach');p.click('#guide');draw('actual-gate-handoff',.1,'west')
        p.evaluate('d=>review.startMetricPort("west",d)',42);draw('west-sloped-gangway',0,'west')
        end=route['routes']['west'][-1]['arc'];p.evaluate('d=>review.startMetricPort("west",d)',end-.08);bef=draw('west-native-plate',0,'west');p.click('#guide');aft=draw('actual-boarded-lower',.1,'lower');assert math.dist(bef['metrics']['position'],aft['metrics']['position'])<.18
        p.evaluate('review.startMetricLower(0,1.6,0)');draw('boarded-cabin-ready',0,'lower');p.click('#metric-depart');draw('departure-moving',.1,'lower');assert p.evaluate('review.portState().elapsed')>.09
        p.evaluate('review.startMetricLower(41,1.6,0)');before=draw('midcrossing-cabin',0,'lower');after=draw('midcrossing-movement',.1,'lower');assert math.dist(before['metrics']['position'],after['metrics']['position'])>.5
    p.evaluate('review.startMetricLower(82,-4.8,0)');b=draw('east-open-native-gate',0,'lower');p.click('#guide');c=draw('east-disembark-seam',.1,'east');assert math.dist(b['metrics']['position'],c['metrics']['position'])<.18
    p.evaluate('review.startMetricPort("east",12)');draw('east-gangway',0,'east');p.evaluate('d=>review.startMetricPort("east",d)',route['routes']['east'][-1]['arc']-.08);p.click('#guide');draw('east-city-forecourt-end',.1,'east');assert p.evaluate('review.portState().done')
    browser.close()
assert not errors,errors
