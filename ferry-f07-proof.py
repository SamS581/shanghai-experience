"""Prepared actual WebGL proof; current checkpoint is CPU native only until run."""
from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--lite',action='store_true');ap.add_argument('--city-off',action='store_true');ap.add_argument('--quick',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  for mode in ['0','1']:
   errs=[];failed=[];external=[];p=b.new_page(viewport={'width':520 if a.quick else (700 if a.lite else 800),'height':338 if a.quick else (455 if a.lite else 520)});p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda e:errs.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   url=f'http://127.0.0.1:{srv.server_port}/ferry-f07-review.html?capture=1&people={mode}'+('&lite=1' if a.lite else '')+('&city=0' if a.city_off else '')
   p.goto(url,timeout=150000);p.wait_for_function('!!window.f05Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
   m=a.out/('before' if mode=='0' else 'after');m.mkdir(exist_ok=True);data=result[mode]={};data['appearance']=p.evaluate('f05Review.f06');data['passengers']=p.evaluate('f05Review.f07');data['views']={}
   for n in (['lowerInterior','upperInterior'] if a.quick else ['lowerInterior','lowerSideTranslated','upperInterior','upperInteriorShift','upperWindow','westSeam','midUpperRing']):
    data['views'][n]=p.evaluate('n=>f05Review.view(n)',n);p.screenshot(path=str(m/f'{n}.png'),timeout=180000);assert abs(data['views'][n]['eyeHeight']-1.65)<1e-8;print(mode,n,flush=True)
   if not a.quick:
    aud=data['nativeFloor']=p.evaluate('f05Review.audit()');assert aud['failN']==0 and aud['firstObstructionN']==0
    clear=data['nativeRouteBody']=p.evaluate('f05Review.nativeBodyClearance()');assert clear['obstructionN']==0
   if mode=='1':
    p.evaluate('f05Review.progress(.45)');data['poseA']=p.evaluate('f05Review.passengerSnapshot()');p.evaluate('f05Review.progress(.49)');data['poseB']=p.evaluate('f05Review.passengerSnapshot()');assert len(data['poseA'])==12
    assert any(a['headQuaternion']!=b['headQuaternion'] for a,b in zip(data['poseA'],data['poseB']));data['currentPassengerAudit']=p.evaluate('f05Review.passengerAudit()');assert data['currentPassengerAudit']['maxFootErrorM']<.018
   data.update(errors=errs,failedRequests=failed,externalRequests=external);assert not errs and not failed and not external,(errs,failed,external)
   p.close();(a.out/'report.json').write_text(json.dumps(result,indent=2))
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
