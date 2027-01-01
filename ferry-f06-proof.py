"""Fixed-camera native WebGL material comparisons; never claims photoreal by metric."""
import argparse,threading,http.server,json
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--lite',action='store_true');ap.add_argument('--city-off',action='store_true');ap.add_argument('--quick',action='store_true');ap.add_argument('--after-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  for mode in ['f06'] if a.after_only else ['f04','f06']:
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':560 if a.lite else 800,'height':365 if a.lite else 520});p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   url=f'http://127.0.0.1:{srv.server_port}/ferry-f06-review.html?capture=1&appearance={mode}'+('&lite=1' if a.lite else '')+('&city=0' if a.city_off else '')
   p.goto(url,timeout=150000);p.wait_for_function('!!window.f05Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   m=a.out/mode;m.mkdir(exist_ok=True);data=result[mode]={}
   data['appearance']=p.evaluate('f05Review.f06');print(mode,'appearance',data['appearance'],flush=True)
   data['views']={}
   stations=['lowerInterior','lowerSideTranslated','lowerNearSeat','lowerAft','upperInterior','upperInteriorShift','upperNearSeat','upperWindow','stair','westSeam','midUpperRing']
   if a.quick:stations=['lowerInterior','lowerAft','upperInterior','upperNearSeat']
   for n in stations:
    data['views'][n]=p.evaluate('n=>f05Review.view(n)',n);p.screenshot(path=str(m/f'{n}.png'),timeout=180000);print(mode,n,flush=True)
    assert abs(data['views'][n]['eyeHeight']-1.65)<1e-8
   data['audit']=p.evaluate('f05Review.audit()');aud=data['audit'];print(mode,'native floor',aud['nativeFloorRays'],aud['failN'],aud['maxDeltaM'],flush=True)
   assert aud['failN']==0 and aud['firstObstructionN']==0
   if not a.quick:
    data['nativeHull']=p.evaluate('f05Review.nativeHullMapAudit()');data['nativeClearance']=p.evaluate('f05Review.nativeBodyClearance()');assert data['nativeHull']['overlap']==0 and data['nativeClearance']['obstructionN']==0
   data.update(errors=errors,failedRequests=failed,externalRequests=external);assert not errors and not failed and not external,(errors,failed,external)
   p.close();(a.out/'report.json').write_text(json.dumps(result,indent=2))
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
