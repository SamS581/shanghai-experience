"""Development and release HTTP review using the native controller and draw path."""
import base64
import json
import math
import os
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server

# s, offset from legal centre, yaw, pitch. Fourth view follows a surface.
VIEWS = json.loads(Path('tools/review-poses.json').read_text())
MOODS = {1:'Afternoon',2:'Golden dusk',4:'Night'}
MIB=1024**2
IDS={h['id'] for h in json.loads(Path('reference/bund-frame.json').read_text())['heroes']}


def defects(m,hero,mood):
    bad=[]
    def check(ok,reason):
        if not ok:
            bad.append(reason)
    check(m['resolution']==[1280,720] and m['mood']==mood,'viewport/mood')
    check(m['eye'] is not None and abs(m['eye']-1.65)<=.001,'support')
    check(not m['issues'] and m['glError']==0,'WebGL/accounting')
    check(0<m['calls']<=250,'calls')
    check(0<m['triangles']<=(650000 if hero in ('wukang','arcade') else 1000000),'triangles')
    check(any(p['name']=='canvas' and p['triangles']>0 for p in m['passes']),'canvas')
    for key in ['calls','triangles']:
        check(sum(p[key] for p in m['passes'])==m[key]==m['three'][key],'counter '+key)
    for stage in ['before','after']:
        t=m[stage]
        check(0<t['bytes']<=300*MIB and t['textures']>0 and
              t['bytes']==sum(f['bytes'] for f in t['formats'].values()) and
              all('0' in f['imagesByMip'] for f in t['formats'].values()),stage+' textures')
    if hero=='bund':
        check({l['id'] for l in m['landmarks']}==IDS and len(IDS)==len(m['landmarks'])==4,'coverage')
        for l in m['landmarks']:
            check(l.get('onScreen') and len(l['error'])==2 and
                  all(math.isfinite(x) and 0<=x<=.5 for x in l['error']),l['name'])
    return bad


def transfer_ok(rows):
    return ({'?review','tour.js'} <= {r['path'] for r in rows}
            and all(r['bytes'] and r['bytes']>0 for r in rows)
            and sum(r['bytes'] for r in rows)<=12*MIB)


def assess(report, mode):
    """Only measured defects may be deferred. Bad evidence fails both modes."""
    if mode not in ('development','release'):
        raise ValueError(mode)
    errors=list(report['errors'])
    cold=report['cold']
    if not ({'?review','tour.js'} <= {r['path'] for r in cold}
            and all(r['bytes'] and r['bytes']>0 for r in cold)
            and sum(r['bytes'] for r in cold)==report['initialBytes']):
        errors.append('missing transfer')
    expected={f'{hero}-{j}-{d}':(hero,pose,mood)
              for hero,(_,views) in VIEWS.items() for j,pose in enumerate(views,1)
              for d,mood in MOODS.items()}
    frames=report['frames']
    if len(frames)!=120 or len(expected)!=120 or {f['name'] for f in frames}!=set(expected):
        errors.append('incomplete coverage')
    failures={}
    if not transfer_ok(cold):
        failures['initial']=['initial transfer']
    seen=set()
    for m in frames:
        key=m['name']
        hero,pose,mood=expected[key]
        bad=defects(m,hero,mood)
        if bad:
            failures[key]=bad
        identity=(hero,mood,*m['position'])
        valid=(identity not in seen and len(m['position'])==3 and m['pose']==pose
               and all(math.isfinite(x) for x in m['position'])
               and m['eye'] is not None and math.isfinite(m['eye']) and m['eye']>0
               and m['calls']>0 and m['triangles']>0 and m['transfer']
               and all(r['bytes']>0 for r in m['transfer'])
               and not m['issues'] and not m['glError'] and bad==m['failures'])
        seen.add(identity)
        for stage in ['before','after']:
            t=m[stage]
            valid=valid and t['textures']>0 and t['bytes']>0 and t['bytes']==sum(
                f['bytes'] for f in t['formats'].values()) and all(
                f['imagesByMip'].get('0',0)>0 for f in t['formats'].values())
        permitted={'calls','triangles','support','before textures','after textures'}
        if hero=='bund':
            for l in m['landmarks']:
                valid=valid and not l.get('missing') and all(
                    len(l[field])==2 and all(math.isfinite(x) for x in l[field])
                    for field in ('expected','measured','error','pixel'))
                permitted.add(l['name'])
        if not valid or set(bad)-permitted:
            errors.append('untrustworthy frame '+key)
    return dict(mode=mode,errors=errors,releaseDefects=failures,
                hardware='unverified',exitCode=int(bool(errors or (mode=='release' and failures))))


def finish(report,mode,out):
    verdict=assess(report,mode)
    (out/(mode+'.json')).write_text(json.dumps(verdict,indent=2))
    print(mode,'measurement errors',verdict['errors'],'release defects',verdict['releaseDefects'],
          'Hardware and visual signoff remain separate required checks.',flush=True)
    if verdict['exitCode']:
        raise SystemExit(1)


def run(mode='release'):
    out=Path('review/phase0-v2')
    out.mkdir(parents=True,exist_ok=True)
    frames=[]
    errors=[]
    requests={}
    with app_server() as url,sync_playwright() as pw:
        browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),
                                   args=['--no-sandbox','--enable-unsafe-swiftshader'])
        page=browser.new_page(viewport={'width':1280,'height':720},device_scale_factor=1)
        page.on('pageerror',lambda e: errors.append(str(e)))
        page.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
        page.on('requestfailed',lambda r:errors.append(r.failure))
        page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
        cdp=page.context.new_cdp_session(page)
        cdp.send('Network.enable')
        cdp.send('Network.setCacheDisabled',{'cacheDisabled':True})
        def request(e):
            path=e['request']['url']
            if path.startswith(('data:','blob:')): return
            if not path.startswith(url): errors.append('external request')
            requests[e['requestId']]={'path':path.removeprefix(url),'bytes':None}
        def request_finished(e):
            if e['requestId'] in requests:
                requests[e['requestId']]['bytes']=e['encodedDataLength']
        cdp.on('Network.requestWillBeSent',request)
        cdp.on('Network.loadingFinished',request_finished)
        page.goto(url+'?review')
        page.wait_for_function('!!window.review',timeout=60000)
        page.evaluate('review.start()')
        for dial,mood in MOODS.items():
            for hero,(i,views) in VIEWS.items():
                positions=set()
                for j,pose in enumerate(views):
                    name=f'{hero}-{j+1}-{dial}'
                    m=page.evaluate("""async args=>{
                       review.pose(...args)
                       if(review.prepareStreaming)await review.prepareStreaming()
                       review.draw(0)
                       return review.metrics()
                    }""",[i,*pose,dial])
                    if not frames:
                        page.wait_for_load_state('networkidle')
                        cold=list(requests.values())
                        size=sum(r['bytes'] or 0 for r in cold)
                        print('cold',size,cold,m['after'],m['issues'],flush=True)
                    failures=defects(m,hero,mood)
                    if (stream:=m.get('streaming')) is not None:
                        expected=['wukang','yuyuan','bund','ferry','lujiazui'][min(i,4)]
                        active=stream.get('active') or []
                        if stream.get('pending') is not None or stream.get('lastError') or stream.get('failedDisposals') or len(active) not in (2,3) or active[0]!='horizon' or active[1]!=expected:
                            errors.append('invalid pocket state '+name)
                    if (light:=m.get('lighting')) is not None and (light.get('emitterViolations')!=0 or light.get('glowingMatte')!=0):
                        errors.append('invalid emitter selection '+name)
                    position=tuple(m['position'])
                    if position in positions: failures.append('duplicate')
                    positions.add(position)
                    data=page.evaluate("review.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]")
                    (out/(name+'.jpg')).write_bytes(base64.b64decode(data))
                    frames.append(dict(name=name,pose=pose,failures=failures,**m))
                    bearing_values=[h['error'][0] for h in m.get('landmarks',[]) if h.get('error')]
                    print(name,m['calls'],m['triangles'],m['eye'],failures,'estimatedTextureBytes',m['after']['bytes'],'maxProxyBearingError',max(bearing_values) if bearing_values else None,flush=True)
                    (out/'report.json').write_text(json.dumps(dict(cold=cold,initialBytes=size,
                        errors=errors,frames=frames),indent=1,allow_nan=False))
        browser.close()
    finish(dict(cold=cold,initialBytes=size,errors=errors,frames=frames),mode,out)
