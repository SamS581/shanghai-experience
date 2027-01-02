import os,json,threading,http.server,argparse,hashlib
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--source',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args()
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
os.chdir(a.source)
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
errors=[]
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.environ.get('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-gpu','--disable-dev-shm-usage','--num-raster-threads=1'])
 p=b.new_page();p.on('pageerror',lambda e: errors.append(str(e)));p.goto(f'http://127.0.0.1:{s.server_port}/terminal-native-verify.html')
 p.wait_for_function('window.terminalVerify||window.terminalVerifyError',timeout=120000);e=p.evaluate('window.terminalVerifyError||null')
 if e:raise RuntimeError(e)
 d=p.evaluate('window.terminalVerify');d['errors']=errors;assert not errors,errors;(a.out/'Phase2-terminal-import-verification.json').write_text(json.dumps(d,indent=2));print(json.dumps(d));b.close()
