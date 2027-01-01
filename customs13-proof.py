"""Exercise the browser entry and record actual framebuffer data for paired views."""
import http.server,threading,subprocess,json,base64,os,sys
from pathlib import Path
from playwright.sync_api import sync_playwright
out=Path('private/C13');out.mkdir(exist_ok=True,parents=True)
subprocess.run(['node_modules/.bin/esbuild','customs13-review.js','--bundle','--format=esm','--minify','--outfile=dist/customs13.js'],check=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet)
threading.Thread(target=srv.serve_forever,daemon=True).start()
errors=[];report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader'])
 for mode in [1,0]:
  p=b.new_page(viewport={'width':1280,'height':840})
  p.on('pageerror',lambda e:(print(e,flush=True),errors.append(str(e))))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  p.on('console',lambda m:(print(m.text[:600],flush=True),errors.append(m.text[:600])) if m.type=='error' else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/customs13.html?manual=1&customs13={mode}',wait_until='domcontentloaded',timeout=120000)
  p.wait_for_function('!!window.customsReview',timeout=180000)
  report[mode]=[]
  for i in range(6):
   row=p.evaluate('i=>customsReview.draw(i)',i)
   print(row,flush=True)
   assert abs(row['eye'][1]-row['floor']-1.65)<1e-6 and row['triangles']>100000
   if not mode:assert row['eye']==report[1][i]['eye'] and row['pose']==report[1][i]['pose']
   report[mode].append(row)
   data=p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.97).split(',')[1]")
   (out/f'view-{i}-{mode}.jpg').write_bytes(base64.b64decode(data))
  p.close()
 b.close()
srv.shutdown()
assert not errors,errors
(out/'pairs.json').write_text(json.dumps(report,indent=2))
