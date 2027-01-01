"""Check the actual joined V19 candidate and its ground ray test at two translated views."""
import base64,http.server,threading,sys,os,json
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
root=Path(sys.argv[1]).resolve()
out=Path('private/bank12' if '--unlit' in sys.argv else 'private/wash12');out.mkdir(exist_ok=True,parents=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(Quiet,directory=str(root)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
q='wash12=1&bootonly=1&frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6'
if '--unlit' in sys.argv:q=q.replace('wash12=1','wash12=0')
errors=[];report={}
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--js-flags=--max-old-space-size=3800'])
 for mode in ([1] if '--wash-only' in sys.argv else [1,0]):
  p=b.new_page(viewport={'width':640,'height':410})
  p.on('pageerror',lambda e:(print(e,flush=True),errors.append(str(e))))
  p.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
  p.on('console',lambda m:print(m.text[:280],flush=True) if m.type=='error' else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/bank12-v19.html?{q}&bank12={mode}',wait_until='domcontentloaded',timeout=180000)
  p.wait_for_function('!!window.act34Review',timeout=320000)
  print('ready',mode,flush=True)
  report[mode]=[]
  for i,coords in enumerate([[42,186,1.65,269,9],[50,210,1.65,284,8]]):
   result=p.evaluate('c=>{act34Review.landStations.bank12=c;return act34Review.select("bank12","dusk")}',coords)
   print(result['eyeHeight'],flush=True)
   assert abs(result['eyeHeight']-1.65)<.002
   report[mode].append(result)
   data=p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")
   (out/f'joined-{i}-{mode}.jpg').write_bytes(base64.b64decode(data))
   (out/'joined-progress.json').write_text(json.dumps(report,indent=2))
   print('Captured',mode,i,flush=True)
  p.close()
 b.close()
srv.shutdown()
assert not errors,errors
(out/'joined.json').write_text(json.dumps(report,indent=2))
