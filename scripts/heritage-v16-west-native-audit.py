"""One actual west-only page, same scope/lighting/cameras; source proof separate."""
from pathlib import Path
import argparse,threading,http.server,json,base64
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--browser',default='/tmp/chromium');ap.add_argument('--width',type=int,default=800);ap.add_argument('--height',type=int,default=520);ap.add_argument('--variants',default='v15b,v16');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*a):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=srv.serve_forever,daemon=True).start();result={};errors=[];failed=[];external=[];last=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.browser,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':a.width,'height':a.height});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None);p.on('response',lambda r:last.append([r.status,r.url]))
  url=f'http://127.0.0.1:{srv.server_port}/heritage-v16-west-preview.html';print('BOOT',url,flush=True);p.goto(url,wait_until='domcontentloaded',timeout=120000);p.wait_for_function('!!window.heritageV16Initial',timeout=150000);p.wait_for_load_state('networkidle',timeout=30000)
  result['pre']=p.evaluate('({ground:heritageV16.audit(),light:heritageV16.lightAudit()})');print('NATIVE BASE',result['pre'],flush=True)
  result['views']={}
  for name in ['centralWest','centralWestShift']:
   assert p.evaluate('(n)=>Object.hasOwn(heritageV16.stations,n)',name)
   result['views'][name]={}
   for variant in a.variants.split(','):
    d=p.evaluate('([n,v])=>({data:heritageV16.render(n,v),png:heritageV16.renderer.domElement.toDataURL("image/png")})',[name,variant]);assert abs(d['data']['eyeHeight']-1.65)<1e-8,d
    png=d.pop('png');(a.out/f'{variant}-{name}.png').write_bytes(base64.b64decode(png.split(',')[1]));result['views'][name][variant]=d['data'];print(name,variant,d['data']['triangles'],d['data']['cameraENY'],flush=True)
   assert len({tuple(v['cameraXYZ']) for v in result['views'][name].values()})==1
  result['post']=p.evaluate('({ground:heritageV16.audit(),light:heritageV16.lightAudit()})');assert result['pre']==result['post'],'Ground or probe changed';b.close();assert not errors and not failed and not external,(errors,failed,external)
finally:
 srv.shutdown();result.update(errors=errors,failed=failed,external=external,lastResponses=last[-15:]);(a.out/'report.json').write_text(json.dumps(result,indent=2))
