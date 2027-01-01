"""Actual matched independent walking-height V22/V23 review, with expensive local probe/animated actors off."""
import argparse,base64,http.server,json,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--views',choices=['central','both'],default='both');ap.add_argument('--candidate-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=server.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&bootonly=1'
report={}
def save(): (a.out/'report.json').write_text(json.dumps(report,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in ([True] if a.candidate_only else [False,True]):
   key='candidate' if candidate else 'baseline';errors=[];failed=[];external=[];res=report[key]={'errors':errors,'failed':failed,'external':external,'views':[],'scope':{'people':False,'probe':False,'ferryPassengers':False}}
   page=b.new_page(viewport={'width':640,'height':410})
   page.on('pageerror',lambda er:(errors.append(str(er)),print('PAGE ERROR',er,flush=True)));page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None);page.on('response',lambda r:failed.append(r.url) if r.status>=400 else None);page.on('requestfailed',lambda r:failed.append(r.url));page.on('request',lambda r:external.append(r.url) if not r.url.startswith((f'http://127.0.0.1:{server.server_port}/','data:','blob:')) else None)
   try:
    # V23 flag off reproduces the exact V22 path with controls. Use the actual V22 entry as baseline.
    page.goto(f'http://127.0.0.1:{server.server_port}/act34-roam-v{23 if candidate else 22}.html?{q}'+('&bank12=1&wash12=1' if candidate else ''),wait_until='domcontentloaded',timeout=200000)
    page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle',timeout=60000)
    res['connector']=page.evaluate('act34Review.auditConnectorNative()');res['terminal']=page.evaluate('act34Review.auditTerminalIntegration()')
    assert not res['connector']['failed'] and not res['terminal']['failed']
    if candidate:
     res['bank']=page.evaluate('act34Review.bank12Audit()');assert res['bank']['enabled'] and res['bank']['wash']
    print(key,'BOOT native tests passed',flush=True);save()
    for i,coords in enumerate([[42,186,1.65,269,9],[50,210,1.65,284,8]][:1 if a.views=='central' else 2]):
     result=page.evaluate('c=>{act34Review.landStations.bank12=c;return act34Review.select("bank12","dusk")}',coords)
     assert abs(result['eyeHeight']-1.65)<.002
     res['views'].append(result)
     (a.out/f'{key}-{i}.jpg').write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
     save();print(key,'captured',i,result['worldEN'],flush=True)
    assert not errors and not failed and not external,(errors,failed,external)
   finally:save();page.close()
  b.close()
 if not a.candidate_only:
  assert len(report['baseline']['views'])==len(report['candidate']['views'])
  for b,c in zip(report['baseline']['views'],report['candidate']['views']):assert b['worldEN']==c['worldEN'] and abs(b['eyeHeight']-c['eyeHeight'])<1e-10
finally:server.shutdown();save()
