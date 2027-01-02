import os,json,threading,http.server,argparse,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument('--source',type=Path,required=True)
ap.add_argument('--out',type=Path,required=True)
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir(a.source)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
errors=[];warn=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--num-raster-threads=1'])
 p=b.new_page(accept_downloads=True)
 p.on('pageerror',lambda e: errors.append(str(e)))
 p.on('console',lambda e: warn.append(e.text) if e.type=='warning' else errors.append(e.text) if e.type=='error' else None)
 p.goto(f'http://127.0.0.1:{s.server_port}/ferry-native-export.html')
 p.wait_for_function('window.ferryNative||window.ferryNativeError',timeout=120000)
 error=p.evaluate('window.ferryNativeError||null')
 if error:raise RuntimeError(error)
 d=p.evaluate('({report:ferryNative.report,bytes:ferryNative.bytes})')
 with p.expect_download(timeout=120000) as download:
  p.evaluate("()=>{const a=document.createElement('a');a.href=ferryNative.url;a.download='Ferry11-native.glb';a.click();}")
 target=a.out/'Ferry11-native.glb';download.value.save_as(target)
 assert target.stat().st_size==d['bytes'],d
 d['sha256']=hashlib.sha256(target.read_bytes()).hexdigest();d['browserErrors']=errors;d['browserWarnings']=warn
 assert not errors,errors
 (a.out/'Ferry11-native-report.json').write_text(json.dumps(d,indent=2))
 print(json.dumps({k:d[k] for k in ['bytes','sha256','browserErrors','browserWarnings']}))
 print(json.dumps({k:d['report'][k] for k in ['bounds','triangles','meshes','lights','gateSeams','safeRoute']}))
 b.close()
