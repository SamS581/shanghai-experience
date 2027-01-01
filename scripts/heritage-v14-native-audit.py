"""One real renderer with fixed V12 ground and V10 local irradiance probe.
Actual matched baseline/candidate before/after full eye-height native frames."""
from pathlib import Path
import argparse,threading,http.server,json,base64,time
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--browser',default='/tmp/chromium');ap.add_argument('--width',type=int,default=640);ap.add_argument('--height',type=int,default=416);ap.add_argument('--views',default='centralWest,centralWestShift');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start();result={};errors=[];failed=[];external=[];last=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.browser,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':a.width,'height':a.height});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None);p.on('response',lambda r:last.append([r.status,r.url]))
  url=f'http://127.0.0.1:{srv.server_port}/act34-heritage-canopy-v14.html?frontage=v10&blueglass=1&stalecontext=1&wetstone=1'
  print('BOOT',url,flush=True);p.goto(url,wait_until='domcontentloaded',timeout=120000);p.wait_for_function('!!window.act34Review?.canopy13',timeout=240000)
  p.wait_for_load_state('networkidle',timeout=60000)
  result['pre']=p.evaluate('({ground:act34Review.auditJoinedRoute(),canopy:act34Review.canopy13.audit(),light:act34Review.auditHeritageLight()})');print('NATIVE BASE',result['pre'],flush=True)
  names=p.evaluate('Object.keys(act34Review.landStations)');assert all(n in names for n in a.views.split(',')),f'Unknown station; valid stations {names}'
  result['views']={}
  for name in a.views.split(','):
   result['views'][name]={}
   for enabled in (False,True):
    k='candidate' if enabled else 'baseline'
    d=p.evaluate('([n,on])=>{act34Review.canopy13.setEnabled(on);let view=act34Review.select(n,"dusk",.35);return {view,canopy:act34Review.canopy13.audit(),png:window.pudongReview.renderer.domElement.toDataURL("image/png")}}',[name,enabled])
    assert abs(d['view']['eyeHeight']-1.65)<1e-8,d
    png=d.pop('png');(a.out/f'{k}-{name}.png').write_bytes(base64.b64decode(png.split(',')[1]));result['views'][name][k]=d
    print(name,k,d['view'],flush=True)
  result['post']=p.evaluate('({ground:act34Review.auditJoinedRoute(),canopy:act34Review.canopy13.audit(),light:act34Review.auditHeritageLight()})')
  assert result['pre']['ground']==result['post']['ground'], 'Route ground audit changed'
  b.close()
  assert not errors and not failed and not external,(errors,failed,external)
finally:
 srv.shutdown();result.update(errors=errors,failed=failed,external=external,lastResponses=last[-15:]);(a.out/'report.json').write_text(json.dumps(result,indent=2))
