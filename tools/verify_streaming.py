"""Actual forward/backward controller replay of the native district lifecycle.
Run after node tools/build-static.mjs --stream-arcade.
"""
import base64, json, os, hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
from .http_review import app_server

out=Path('review/pocket-stream');out.mkdir(parents=True,exist_ok=True)
errors=[];requests=[];reports=[]
# At the other local pockets, the Wukang GLB must genuinely be retired.
poses=[(0,10,-.2,1.13,.27,1),(1,132,.2,-.49,.12,2),(2,353,-1,0,.2,2),(3,490,0,0,.17,4),(4,565,.5,.6,.48,4),(5,657,4,3.14,-.46,4),(3,490,0,0,.17,4),(2,353,-1,0,.2,2),(1,132,.2,-.49,.12,2),(0,10,-.2,1.13,.27,1)]
with app_server() as url,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':720})
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' or 'GL_INVALID' in m.text else None)
    page.on('requestfailed',lambda r:errors.append(r.failure))
    page.on('response',lambda r:errors.append(str(r.status)) if r.status>=400 else None)
    page.on('request',lambda r:requests.append(r.url.removeprefix(url)))
    page.goto(url+'?review');page.wait_for_function('!!window.review',timeout=90000);page.evaluate('review.start()')
    for index,pose in enumerate(poses):
        page.evaluate('args=>{review.pose(...args);review.draw(0)}',list(pose))
        result=page.evaluate('async()=>{const r=await review.streamingReady();review.draw(0);return {result:r,metrics:review.metrics()}}')
        m=result['metrics'];s=m['streaming'];path=out/f'{index:02d}-{pose[0]}.jpg'
        data=page.evaluate("review.renderer.domElement.toDataURL('image/jpeg',.94).split(',')[1]");path.write_bytes(base64.b64decode(data))
        assert not errors and m['glError']==0 and not m['issues'],(errors,m.get('issues'))
        assert len(s['active'])<=3 and not s['pending'] and not s['lastError'] and not s['failedDisposals'],s
        assert s['slot']['horizon']==reports[0]['metrics']['streaming']['slot']['horizon'] if reports else True
        expect='wukang' in s['active']
        assert bool(m.get('arcade'))==expect and bool(s['slot']['native'])==expect,s
        assert s['slot']['placements']==33 and (not expect or s['slot']['fallback']==0)
        assert len(s['assets'])==(2 if expect else 0),s
        compressed=sum(v['bytes'] for k,v in m['after']['formats'].items() if k.startswith(('BC','ETC2','ASTC')))
        assert (compressed>0 if expect else compressed==0),(compressed,s)
        if expect and reports: assert compressed==reports[0]['compressedBytes'],(compressed,s)
        assert all(a['refs']==1 and a['phase']=='ready' for a in s['assets']),s
        life=s['lifecycle']
        assert life['decoded']['glb']-life['disposed']['glb']==int(expect)
        assert life['decoded']['ktx2']-life['disposed']['ktx2']==int(expect)
        if index==1: assert life['disposalEvents']==life['ownedEvents'] and life['ownedEvents']['geometry']==1 and life['ownedEvents']['material']==1 and life['ownedEvents']['texture']>=5,life
        assert m['lighting']['emitterViolations']==m['lighting']['glowingMatte']==0,m['lighting']
        reports.append({'index':index,'pose':pose,'frame_sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'compressedBytes':compressed,'metrics':m})
        print(index,pose[0],s['active'],s['generation'],len(s['assets']),m['calls'],m['after']['bytes'],flush=True)
    assert reports[0]['metrics']['streaming']['generation']<reports[-1]['metrics']['streaming']['generation']
    assert reports[0]['frame_sha256']==reports[-1]['frame_sha256'],('revisit visual changed',reports[0]['frame_sha256'],reports[-1]['frame_sha256'])
    assert sum('arcade.glb' in x for x in requests)>=2 and sum('indirect.ktx2' in x for x in requests)>=2,requests
    browser.close()
(out/'report.json').write_text(json.dumps({'views':reports,'errors':errors,'requests':requests,'mode':'optional authored Wukang slot; persistent legacy fallback/horizon; actual controller'},indent=2))
