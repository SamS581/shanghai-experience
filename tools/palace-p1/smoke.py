"""Fresh extraction, ordinary browser entry. No authoring files mounted."""
from playwright.sync_api import sync_playwright
from zipfile import ZipFile
from tempfile import TemporaryDirectory
import http.server,threading,functools,os,hashlib,json
from pathlib import Path
p=Path('private')
with TemporaryDirectory() as root,sync_playwright() as w:
 with ZipFile(p/'PalaceP1-runtime.zip') as z:z.extractall(root)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(http.server.SimpleHTTPRequestHandler,directory=root))
 threading.Thread(target=srv.serve_forever,daemon=True).start()
 b=w.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--use-angle=swiftshader','--disable-dev-shm-usage'])
 t=b.new_page();errors=[];seen=[]
 t.on('pageerror',lambda e:errors.append(str(e)))
 t.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
 t.on('requestfailed',lambda r:errors.append(r.url))
 t.on('response',lambda r:errors.append(r.url) if r.status>=400 else None)
 t.on('request',lambda r:seen.append(r.url))
 t.goto('http://127.0.0.1:%d/'%srv.server_port)
 t.wait_for_function('!!window.draw',timeout=100000)
 t.keyboard.press('4')
 import base64
 img=base64.b64decode(t.evaluate("document.querySelector('canvas').toDataURL().split(',')[1]"))
 assert all(u.startswith(('http://127.0.0.1:','data:','blob:')) for u in seen)
 assert not errors,errors
 assert img==(p/'packed3.png').read_bytes()
 print('Offline key 4 PNG matches',hashlib.sha256(img).hexdigest())
 b.close();srv.shutdown()
