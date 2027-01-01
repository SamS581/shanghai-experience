"""Actual desktop click/keyboard/guide input smoke; no screenshot or hardware FPS claim."""
from playwright.sync_api import sync_playwright
import http.server,threading,json,argparse
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--html',default='act34-roam-v7.html');p.add_argument('--out',type=Path,required=True);a=p.parse_args()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=s.serve_forever,daemon=True).start()
err=[];failed=[];external=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e:err.append(str(e)));p.on('console',lambda e:err.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{s.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{s.server_port}/{a.html}');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  audit=p.evaluate('act34Review.auditJoinedRoute()')
  p.keyboard.press('3');p.locator('canvas').click(position={'x':450,'y':310},timeout=60000);p.wait_for_timeout(700)
  before=p.evaluate('act34Review.roam.state()');print('before',before,flush=True)
  p.keyboard.down('w');p.wait_for_function('(d)=>act34Review.roam.state().distanceM>d+.1',arg=before['distanceM'],timeout=60000);p.keyboard.up('w');p.keyboard.press('g');p.wait_for_timeout(1000);p.keyboard.press('b');p.wait_for_timeout(800);p.keyboard.press('Escape');p.evaluate('act34Review.roam.endLoop()')
  after=p.evaluate('act34Review.roam.drawRoam().state');print('after',after,flush=True)
  assert abs(before['bearing']-90)<.01 and abs(before['pitch']-4)<.01,before
  assert abs(after['bearing']-90)<.01 and abs(after['pitch']-4)<.01,after
  assert after['distanceM']>before['distanceM'],(before,after)
  assert not err and not failed and not external,(err,failed,external)
  assert p.evaluate('document.pointerLockElement===null')
  a.out.parent.mkdir(parents=True,exist_ok=True);a.out.write_text(json.dumps({'audit':audit,'before':before,'after':after,'errors':err,'failedRequests':failed,'externalRequests':external},indent=2))
  b.close()
finally:s.shutdown()
