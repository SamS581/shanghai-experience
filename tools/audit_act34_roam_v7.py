"""Actual WebGL integrated prototype movement audit, not a real-world certified route.
Test continuous native-supported land traversal and F01 vessel-local movement.
No transition between geographically separated land/pier is claimed.
"""
from pathlib import Path
import argparse,threading,http.server,json
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--chrome',default='/tmp/chromium');ap.add_argument('--visual-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={};errors=[];failed=[];external=[]
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader'])
  p=b.new_page(viewport={'width':1000,'height':650});p.on('pageerror',lambda e: errors.append(str(e)));p.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v7.html');p.wait_for_function('!!window.act34Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  result['audit']=p.evaluate('act34Review.auditJoinedRoute()');print('NATIVE AUDIT',result['audit'],flush=True)
  result['fixed']={}
  for n,m,t in [('streetApproach','dusk',.35),('reveal','dusk',.35),('heritage','dusk',.35),('centralWest','dusk',.35),('centralEast','dusk',.35),('ferryEast','night',.35),('ferryEast','dusk',.35)]:
   k=f'{n}-{m}';v=p.evaluate('([n,m,t])=>act34Review.select(n,m,t)',[n,m,t]);assert abs(v['eyeHeight']-1.65)<1e-8;result['fixed'][k]=v;p.screenshot(path=str(a.out/(k+'.png')),timeout=180000);print(k,v,flush=True)
  if not a.visual_only:
   result['land']=[]
   start=p.evaluate('act34Review.roam.startLandRoam("streetApproach","dusk")');result['land'].append(start)
   p.evaluate('act34Review.roam.look(30,0)');p.evaluate('act34Review.roam.setGuide(true)')
   st=p.evaluate('act34Review.roam.drawRoam()');p.screenshot(path=str(a.out/'guided-start.png'),timeout=180000);startBearing=st['state']['bearing']
   # Real controller substeps verify every movement against source-derived ground rays.
   for i in range(20):
    st=p.evaluate('act34Review.roam.advanceRoam(10,{},false)');result['land'].append(st);print('guided seconds',10*(i+1),st['e'],st['s'],st['distanceM'],st['blockedMoves'],flush=True)
    assert st['bearing']==startBearing
    if i in (4,10,19):
     shot=p.evaluate('act34Review.roam.drawRoam()');assert abs(shot['actualEyeHeight']-1.65)<1e-8;p.screenshot(path=str(a.out/f'guided-{10*(i+1)}s.png'),timeout=180000)
    if not st['guide']:break
   assert st['distanceM']>235 and st['blockedMoves']==0 and abs(st['s']-27.40565)<.12,st
   # Deliberately test sideways rail collision; controller must never step into water.
   p.evaluate('act34Review.roam.startLandRoam("centralEast","dusk")');p.evaluate('act34Review.roam.look(-5,0)')
   side=p.evaluate('act34Review.roam.advanceRoam(10,{forward:1},false)');result['railStop']=side;assert side['blockedMoves']>0
   # Ferry cruise is invoked only explicitly, not teleport-connected to the shore.
   s=p.evaluate('act34Review.roam.startDeckRoam("ferryEast",0,"night")');result['ferry']=[p.evaluate('act34Review.roam.drawRoam()')];p.screenshot(path=str(a.out/'ferry-roam-0.png'),timeout=180000)
   p.evaluate('act34Review.roam.cruise(true)');p.evaluate('act34Review.roam.look(20,0)')
   for t in (41,41):
    v=p.evaluate('(seconds)=>act34Review.roam.advanceRoam(seconds,{},true)',t);result['ferry'].append(v);assert v['nativeDeckSupported'];assert abs(v['actualEyeHeight']-1.65)<1e-8
    p.screenshot(path=str(a.out/f'ferry-roam-{round(v["state"]["ferryProgress"]*82)}.png'),timeout=180000)
   assert abs(result['ferry'][-1]['state']['ferryProgress']-1)<1e-8
   assert result['ferry'][0]['worldEN']!=result['ferry'][1]['worldEN']!=result['ferry'][2]['worldEN']
   p.evaluate('act34Review.roam.startDeckRoam("ferryEast",.35,"night")')
   p.evaluate('act34Review.roam.look(0,0)')
   stopped=p.evaluate('act34Review.roam.advanceRoam(15,{forward:1},false)');result['ferryBlocked']=stopped;assert stopped['blockedMoves']>0
  b.close()
finally:
 srv.shutdown();result['errors']=errors;result['failedRequests']=failed;result['externalRequests']=external;(a.out/'report.json').write_text(json.dumps(result,indent=2))
assert not errors and not failed and not external,(errors,failed,external)
