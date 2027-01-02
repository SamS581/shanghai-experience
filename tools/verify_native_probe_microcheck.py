"""Strictly synthetic GPU engineering microcheck; no realism claim."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,http.server,json,os,threading
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
report={'passed':False,'errors':[]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':128,'height':128});p.set_default_timeout(30000)
  p.on('pageerror',lambda x:report['errors'].append(str(x)));p.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/native-probe-microcheck.html');p.wait_for_function('!!window.nativeProbeMicrocheck');report['result']=p.evaluate('nativeProbeMicrocheck()');report['passed']=report['result']['passed'] and not report['errors']
  finally:p.close();b.close()
finally:
 s.shutdown();(a.out/'report.json').write_text(json.dumps(report,indent=2))
print({k:v for k,v in report.items() if k!='result'},flush=True)
if not report['passed']:raise SystemExit(1)
