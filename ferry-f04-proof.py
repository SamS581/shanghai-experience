from pathlib import Path
import threading,http.server,json,argparse
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--lite',action='store_true');ap.add_argument('--quick',action='store_true');ap.add_argument('--city-off',action='store_true');ap.add_argument('--final',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  errs=[];failed=[];external=[];p=b.new_page(viewport={'width':800,'height':520});p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda e:errs.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f04-review.html?capture=1'+('&lite=1' if a.lite else '')+('&city=0' if a.city_off else '')
  p.goto(url);p.wait_for_function('!!window.f04Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  result['quality']='lite floor proof; no mirror/shadow' if a.lite else 'full twilight real water mirror and shadows'
  result['audit']=p.evaluate('f04Review.audit()');print('NATIVE',result['audit'],flush=True)
  result['views']={}
  stations=['exterior','exteriorAft','upperRing','upperRingShift','upperInterior','upperAft','upperBowOut','lowerAisle','dockSide','stair']
  if a.final:stations=['exteriorAft','upperRing','upperRingShift','upperInterior','upperInteriorShift','lowerAisle','dockSide','stair','upperBowOut']
  if a.quick:stations=['exterior','upperRing','upperInterior','lowerAisle','stair']
  for n in stations:
   result['views'][n]=p.evaluate('n=>f04Review.view(n)',n);p.screenshot(path=str(a.out/f'{n}.png'),timeout=180000);print(n,flush=True)
  result['traversal']={}
  for n,state,delta in [('door',{'level':'upper','x':4.42,'z':1.0},[-2.2,0]),('lower-stair',{'level':'lower','x':-.86,'z':7.7},[0,4.1]),('upper-stair',{'level':'upper','x':-.86,'z':11.72},[0,-4.1])]:
   p.evaluate('s=>f04Review.setState(s)',state);result['traversal'][n]=p.evaluate('d=>f04Review.advance(...d)',delta)
  result.update(errors=errs,failedRequests=failed,externalRequests=external);print('TRAVERSE',result['traversal'],'errors',errs,flush=True)
  assert not errs and not failed and not external,(errs,failed,external)
  assert result['audit']['missN']==0,result['audit']['missN']
  assert result['traversal']['door']['x']<3.0
  assert result['traversal']['lower-stair']['level']=='upper'
  assert result['traversal']['upper-stair']['level']=='lower'
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
