"""Actual native loaded Ferry11 lower-only corridor sampled body clearance."""
import os,json,threading,http.server,argparse,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument('--source',type=Path,required=True)
ap.add_argument('--out',type=Path,required=True)
a=ap.parse_args();source=a.source.resolve();out=a.out.resolve();out.mkdir(parents=True,exist_ok=True)
glb=source/'Ferry11-native.glb'
assert hashlib.sha256(glb.read_bytes()).hexdigest()=='08220a4b8e937840bc7cfc1b0a236a6a0b7740410d8cdf879f39390c71e6c215'
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir(source)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--num-raster-threads=1'])
 p=b.new_page();p.goto(f'http://127.0.0.1:{s.server_port}/ferry-lower-proof.html')
 p.wait_for_function('window.ferryLowerProof||window.ferryLowerError',timeout=120000);e=p.evaluate('window.ferryLowerError||null')
 if e:raise RuntimeError(e)
 d=p.evaluate('window.ferryLowerProof');(out/'Phase2-ferry-lower-corridor-proof.json').write_text(json.dumps(d,indent=2));assert not d['blocked'],d;print(json.dumps(d));b.close()
