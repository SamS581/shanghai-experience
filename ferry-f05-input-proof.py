"""Actual keyboard/drag/guide boarding from checksummed extracted private runtime."""
import sys,json,time,tempfile,zipfile,threading,http.server
from pathlib import Path
from functools import partial
from playwright.sync_api import sync_playwright
z=Path(sys.argv[1]);out=Path(sys.argv[2]);result={}
with tempfile.TemporaryDirectory(prefix='F05-exact-') as td:
 with zipfile.ZipFile(z) as f:f.extractall(td)
 srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),partial(http.server.SimpleHTTPRequestHandler,directory=str(Path(td)/'F05')));threading.Thread(target=srv.serve_forever,daemon=True).start()
 try:
  with sync_playwright() as pw:
   b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
   errors=[];failed=[];external=[];p=b.new_page(viewport={'width':520,'height':350});p.on('pageerror',lambda e:errors.append(str(e)));p.on('console',lambda e:errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   p.goto(f'http://127.0.0.1:{srv.server_port}/ferry-f05-review.html?lite=1');p.wait_for_function('!!window.f05Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
   p.bring_to_front();p.mouse.click(260,175);a=p.evaluate('f05Review.getState()');p.keyboard.down('w')
   try:p.wait_for_function("f05Review.getState().arc>0.04",timeout=30000)
   finally:p.keyboard.up('w')
   c=p.evaluate('f05Review.getState()')
   result['keyboard']={'start':a,'end':c,'distanceM':c['arc']-a['arc']};assert c['arc']>a['arc']+.03
   v=p.evaluate('f05Review.drawLive()');p.mouse.move(260,175);p.mouse.down();p.mouse.move(310,175,steps=4);p.mouse.up();q=p.evaluate('f05Review.drawLive()');result['drag']={'startHeading':v['heading'],'endHeading':q['heading']};assert abs(q['heading']-v['heading'])>3
   p.keyboard.press('2');p.wait_for_function("f05Review.getState().arc>65",timeout=30000);before=p.evaluate('f05Review.getState()');result['boardingStart']=before;assert before['stage']=='west'
   p.keyboard.press('g');p.wait_for_function("f05Review.getState().stage==='deck'",timeout=70000);p.keyboard.press('g');board=p.evaluate('f05Review.getState()');result['actualGuideBoards']=board;assert board['level']=='lower' and abs(board['x']-4.88)<.20
   # Face into the vessel from dock heading; walk actual keyboard into cabin.
   p.keyboard.down('w')
   try:p.wait_for_function("f05Review.getState().x<4.4",timeout=30000)
   finally:p.keyboard.up('w')
   inside=p.evaluate('f05Review.getState()');result['actualInside']=inside
   assert inside['x']<4.4,inside
   p.keyboard.press('Space');p.wait_for_function("f05Review.getState().progress>0.001",timeout=30000);moving=p.evaluate('f05Review.getState()');result['actualDeparture']=moving;assert moving['stage']=='deck' and moving['riding']
   result.update(errors=errors,failedRequests=failed,externalRequests=external);assert not errors and not failed and not external,(errors,failed,external);b.close()
 finally:
  srv.shutdown();out.write_text(json.dumps(result,indent=2));print(json.dumps(result))
