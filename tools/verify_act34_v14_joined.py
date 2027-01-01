"""Actual runtime integration of V12 lighting, V13 geographic connector, F03B source-authored frontage.
Test exact native floor, reversible seam and entire root->terminal->historical F01 deck->east path.
Logical time is advanced in the actual 0.05s controller substeps; not hardware-FPS benchmark.
"""
from pathlib import Path
import argparse,threading,http.server,json,math
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v14.html?connector=f03b&terminals=f02&frontage=v10&blueglass=1&stalecontext=1');p.wait_for_function('!!window.act34Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  R='act34Review'
  out['native']=p.evaluate('act34Review.auditConnectorNative()')
  out['projection']=p.evaluate('act34Review.auditConnectorProjection()')
  out['terminal']=p.evaluate('act34Review.auditTerminalIntegration()')
  out['root']=p.evaluate('act34Review.auditJoinedRoute()')
  out['traffic']=p.evaluate('act34Review.auditTraffic()')
  out['stale']=p.evaluate('pudongReview.staleContext')
  print('NATIVE',out['native'],'PROJECTION',out['projection'],flush=True)
  assert out['native']['failed']==0 and out['terminal']['failed']==0 and out['native']['heightSeamM']<.045
  assert [q['canTransition'] for q in out['projection']]==[True,True,False]
  # Test centerline reverse from real F02 west, then restart normal root route.
  out['reverseStart']=p.evaluate("act34Review.roam.startTerminalRoam('west','dusk')")
  p.evaluate("act34Review.roam.look(180,0)")
  out['reverse']=p.evaluate('act34Review.roam.advanceRoam(2.2,{forward:1},true)')
  print('REVERSE',out['reverse']['state'],flush=True)
  assert out['reverse']['state']['area']=='connector' and out['reverse']['state']['arc']<611.62 and out['reverse']['nativeConnectorSupported'],out['reverse']
  p.screenshot(path=str(a.out/'reverse-join.png'),timeout=180000)
  # Normal root start, actual user can guide without forced gaze.
  out['start']=p.evaluate("act34Review.roam.startLandRoam('streetApproach','dusk')")
  p.evaluate('act34Review.roam.setGuide(true)')
  # Advance in chunks to preserve exact stage transitions. 1.35m/s.
  for i,dt in enumerate([120,120,120,120,120,120,60]):
   z=p.evaluate('dt=>act34Review.roam.advanceRoam(dt,{},false)',dt);out[f'walk-{i}']=z
   print('WALK',i,z,flush=True)
   if z['area']=='terminal' and z['stage']=='deck':break
   if i in (0,2,4):
    cam=p.evaluate('act34Review.roam.drawRoam()');out[f'view-{i}']=cam;p.screenshot(path=str(a.out/f'walk-{i}.png'),timeout=180000)
  z=p.evaluate('act34Review.roam.state()');out['boarded']=z
  assert z['area']=='terminal' and z['stage']=='deck' and z['blockedMoves']==0,z
  # Gaze at a fixed heading while ferry moves; user may move on deck.
  assert p.evaluate('act34Review.roam.terminalDepart()')
  out['crossMid']=p.evaluate('act34Review.roam.advanceRoam(41,{},true)');p.screenshot(path=str(a.out/'crossing.png'),timeout=180000)
  assert abs(out['crossMid']['state']['progress']-.5)<1e-5
  out['crossArrival']=p.evaluate('act34Review.roam.advanceRoam(41.1,{},false)')
  assert abs(out['crossArrival']['progress']-1)<1e-6
  p.evaluate('act34Review.roam.look(108.415-act34Review.roam.state().bearing,0)')
  out['eastExit']=p.evaluate('act34Review.roam.advanceRoam(21,{forward:1},true)');p.screenshot(path=str(a.out/'east-exit.png'),timeout=180000)
  assert out['eastExit']['state']['stage']=='east' and out['eastExit']['state']['blockedMoves']==0,out['eastExit']
  p.evaluate('act34Review.roam.endLoop()')
  out['westDusk']=p.evaluate("act34Review.select('centralWest','dusk',.35)");p.screenshot(path=str(a.out/'west-dusk.png'),timeout=180000)
  out['eastDusk']=p.evaluate("act34Review.select('reveal','dusk',.35)");p.screenshot(path=str(a.out/'east-dusk.png'),timeout=180000)
  out['probe']=p.evaluate('act34Review.auditHeritageLight()')
  assert out['probe']['localOnly'] and out['probe']['probeCount']>=1
  out.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(out,indent=2))
