"""Actual keyboard and mouse interaction from the checksummed extracted private bundle."""
import sys,json,time,tempfile,zipfile,threading,http.server
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
z=Path(sys.argv[1]);out=Path(sys.argv[2]);result={}
with tempfile.TemporaryDirectory(prefix='F04-exact-') as td:
 with zipfile.ZipFile(z) as f:f.extractall(td)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(http.server.SimpleHTTPRequestHandler,directory=str(Path(td)/'F04')));threading.Thread(target=srv.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':520,'height':350});p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/ferry-f04-review.html?lite=1');p.wait_for_function('!!window.f04Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   a=p.evaluate('f04Review.getState()');p.keyboard.down('w');p.wait_for_timeout(1600);p.keyboard.up('w');c=p.evaluate('f04Review.getState()')
   result['keyboard']={'start':a,'end':c,'distanceM':abs(c['z']-a['z'])};assert c['z']<a['z']-.04
   a=p.evaluate('f04Review.drawLive()');p.mouse.move(250,170);p.mouse.down();p.mouse.move(300,170,steps=4);p.mouse.up();c=p.evaluate('f04Review.drawLive()');result['drag']={'startAz':a['az'],'endAz':c['az']};assert abs(c['az']-a['az'])>3
   p.keyboard.press('2');p.wait_for_timeout(1000);c=p.evaluate('f04Review.getState()');result['upperShortcut']=c;assert c['level']=='upper'
   result.update(errors=errors,failedRequests=failed,externalRequests=external);assert not errors and not failed and not external,(errors,failed,external);b.close()
 finally:
  srv.shutdown();out.write_text(json.dumps(result,indent=2));print(json.dumps(result))
