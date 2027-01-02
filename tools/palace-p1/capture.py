from playwright.sync_api import sync_playwright
from pathlib import Path
import threading,http.server,functools,base64,json,os
p=Path('private')
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=str(p)))
threading.Thread(target=srv.serve_forever,daemon=True).start()
with sync_playwright() as w:
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 t=b.new_page();errors=[];report=[]
 def fail(e):print(e,flush=True);errors.append(str(e))
 t.on('pageerror',fail);t.on('console',lambda m:fail(m.text) if m.type=='error' else None)
 t.on('requestfailed',lambda r:fail(r.url))
 t.on('response',lambda r:fail(r.url) if r.status>=400 else None)
 t.on('request',lambda r:fail(r.url) if not r.url.startswith(('blob:','data:','http://127.0.0.1:')) else None)
 t.goto('http://127.0.0.1:%d/?audit'%srv.server_port)
 t.wait_for_function('!!window.draw',timeout=100000)
 for i in range(4):
  for mode in ['control','master','packed']:
   row=t.evaluate('args=>draw(...args)',[mode,i])
   print(row,flush=True);report.append(row)
   (p/f'{mode}{i}.png').write_bytes(base64.b64decode(t.evaluate("document.querySelector('canvas').toDataURL().split(',')[1]")))
 assert not errors,errors
 (p/'eyes.json').write_text(json.dumps(report,indent=2));b.close()
srv.shutdown()
