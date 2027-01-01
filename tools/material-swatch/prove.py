"""One tiny local sequential browser; no live browsing, no external traffic."""
import argparse,contextlib,http.server,json,os,threading,functools
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chromium',default='/usr/bin/chromium');a=ap.parse_args();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
root=Path(__file__).resolve().parents[2]
class Handler(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Handler,directory=str(root)))
thread=threading.Thread(target=server.serve_forever,daemon=True);thread.start()
url=f'http://127.0.0.1:{server.server_port}'
errors=[];failed=[];external=[];messages=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chromium,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-background-networking'])
  p=b.new_page(viewport={'width':960,'height':820},device_scale_factor=1)
  p.on('pageerror',lambda e: errors.append(str(e)))
  p.on('console',lambda e: (errors.append(e.text) if e.type=='error' else messages.append(e.text) if e.type=='warning' else None))
  p.on('requestfailed',lambda r:failed.append({'url':r.url,'failure':r.failure}))
  p.on('request',lambda r:external.append(r.url) if not r.url.startswith(url+'/') and not r.url.startswith(('data:','blob:')) else None)
  try:
   p.goto(url+'/tools/material-swatch/index.html',wait_until='load',timeout=90000)
   p.wait_for_function('window.swatchDone===true',timeout=180000)
   data=p.evaluate('window.swatchReport')
   p.screenshot(path=str(a.out/'actual-material-swatch-sheet.png'),full_page=True,timeout=60000)
   (a.out/'report.json').write_text(json.dumps({**data,'browser':{'errors':errors,'failed':failed,'external':external,'warnings':messages}},indent=2))
   assert not errors and not failed and not external,(errors,failed,external)
  except Exception:
   (a.out/'failure.json').write_text(json.dumps({'errors':errors,'failed':failed,'external':external,'warnings':messages},indent=2));raise
  finally:b.close()
finally:server.shutdown()
