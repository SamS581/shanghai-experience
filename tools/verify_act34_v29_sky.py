"""Actual matched native Bund rail and lantern morphology. Sequential river-edge scoped pages."""
import argparse,base64,http.server,json,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--views',choices=['central','both','three'],default='three');ap.add_argument('--candidate-only',action='store_true');ap.add_argument('--scoped-west',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=server.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28'
report={}
def save(): (a.out/'report.json').write_text(json.dumps(report,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in ([True] if a.candidate_only else [False,True]):
   key='candidate' if candidate else 'baseline';errors=[];failed=[];external=[];res=report[key]={'errors':errors,'failed':failed,'external':external,'views':[],'scope':{'people':False,'probe':False,'ferryPassengers':False,'riverEdgeOnly':True}}
   page=b.new_page(viewport={'width':640,'height':410})
   page.on('pageerror',lambda er:(errors.append(str(er)),print('PAGE ERROR',er,flush=True)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None);page.on('response',lambda r:failed.append(r.url) if r.status>=400 else None);page.on('requestfailed',lambda r:failed.append(r.url));page.on('request',lambda r:external.append(r.url) if not r.url.startswith((f'http://127.0.0.1:{server.server_port}/','data:','blob:')) else None)
   try:
    # V23 flag off reproduces the exact V22 path with controls. Use the actual V22 entry as baseline.
    page.goto(f'http://127.0.0.1:{server.server_port}/act34-roam-v{29 if candidate else 28}.html?{q}'+('&observedsky=v29' if candidate else ''),wait_until='domcontentloaded',timeout=200000)
    page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle',timeout=60000)
    res['connector']=page.evaluate('act34Review.auditConnectorNative()');res['terminal']=page.evaluate('act34Review.auditTerminalIntegration()')
    assert not res['connector']['failed'] and not res['terminal']['failed']
    if candidate:
     res['sky']=page.evaluate('pudongReview.observedSky29Audit()');assert res['sky']['bins']==3477
    res['nanjing']=page.evaluate('act34Review.nanjingAudit()');assert res['nanjing']['enabled'] and not res['nanjing']['fail'];res['bank']=page.evaluate('act34Review.bank12Audit()');assert res['bank']['enabled'] and res['bank']['wash'];
    if True:
     res['visibility']=page.evaluate("() => {const R=pudongReview;const accept=['mapped-edge provisional river rail','heritage-ground-prototype','infinite world-direction sky background'];const rows=[];for(const o of R.scene.children){let keep=o===R.water||o.isLight||accept.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);rows.push({name:o.name,type:o.type,keep:!!keep});if(!keep)o.visible=false;}return rows;}")
    res['joined']=page.evaluate('act34Review.auditJoinedRoute()');assert res['joined']['rootRailGroups']==1;print(key,'BOOT native tests passed',flush=True);save()
    for i,coords in enumerate([[13.5,5,1.65,65,16],[13.2,0,1.65,240,20],[13.5,5,1.65,65,16]][:1 if a.views=='central' else (2 if a.views=='both' else 3)]):
     result=page.evaluate('([c,m])=>{act34Review.landStations.railStation=c;return act34Review.select("railStation",m)}',[coords,'day' if i==2 else 'dusk'])
     assert abs(result['eyeHeight']-1.65)<.002
     res['views'].append(result)
     (a.out/f'{key}-{i}.jpg').write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
     if candidate:res['skyMode']=page.evaluate('({sky:pudongReview.observedSky29Audit(),mask:pudongReview.v29BloomAudit()})');
     save();print(key,'captured',i,result['worldEN'],flush=True)
    assert not errors and not failed and not external,(errors,failed,external)
   finally:save();page.close()
  b.close()
 if not a.candidate_only:
  assert len(report['baseline']['views'])==len(report['candidate']['views'])
  for b,c in zip(report['baseline']['views'],report['candidate']['views']):assert b['worldEN']==c['worldEN'] and abs(b['eyeHeight']-c['eyeHeight'])<1e-10
finally:server.shutdown();save()
