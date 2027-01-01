"""Actual joined modern side-berth candidate, source connector into lower deck,
native staircase/upper deck, crossing, disembarking from actual opposite side.
Nominal tide only; not a timetable, surveyed access or hardware frame rate.
"""
from pathlib import Path
import argparse,threading,http.server,json,math
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  err=[];f=[];e=[];p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda x:err.append(str(x)));p.on('console',lambda x:err.append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{srv.server_port}/act34-roam-v15.html?connector=f03b&terminals=f02&frontage=v9&blueglass=1&stalecontext=1&vessel=f04');p.wait_for_function('!!window.act34Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
  R='act34Review'
  assert p.evaluate('act34Review.modern')
  out['native']=p.evaluate('act34Review.auditConnectorNative()')
  out['projection']=p.evaluate('act34Review.auditConnectorProjection()')
  out['terminal']=p.evaluate('act34Review.auditTerminalIntegration()')
  out['map']=p.evaluate('act34Review.modernMapAudit()')
  print('NATIVE',out['native'],out['projection'],out['terminal'],flush=True)
  assert out['native']['failed']==0 and out['terminal']['failed']==0 and out['native']['heightSeamM']<.045
  assert [q['canTransition'] for q in out['projection']]==[True,True,False]
  # Actual connector; preceding root land route independently passed V14.
  out['start']=p.evaluate("act34Review.roam.startLandRoam('end','dusk')");p.evaluate('act34Review.roam.setGuide(true)')
  for n,dt in [('join',.1),('connector-1',180),('connector-2',180),('connector-3',180)]:
   out[n]=p.evaluate('dt=>act34Review.roam.advanceRoam(dt,{},false)',dt);print(n,out[n],flush=True)
  z=p.evaluate('act34Review.roam.state()');out['boarded']=z
  assert z['area']=='terminal' and z['stage']=='deck' and z['level']=='lower' and z['blockedMoves']==0,z
  assert not p.evaluate('act34Review.roam.terminalDepart()'), 'must not depart while in transfer zone'
  out['lowerBoard']=p.evaluate('act34Review.roam.drawRoam()');p.screenshot(path=str(a.out/'lower-board.png'),timeout=180000)
  # Walk in vessel-local coordinates by choosing a real world gaze and WASD
  # distance. No direct state inspection/mutation after initial normal spawn.
  def move_to(targetX=None,targetZ=None,name=''):
   st=p.evaluate('act34Review.roam.state()');dx=0 if targetX is None else targetX-st['x'];dz=0 if targetZ is None else targetZ-st['z']
   dist=math.hypot(dx,dz)
   if dist<.015:return st
   bank='west' if st['progress']<.5 else 'east';yaw=p.evaluate("(bank)=>act34Review.modernBerth(bank).yaw",bank)
   de=-math.cos(yaw)*dx-math.sin(yaw)*dz;ds=math.sin(yaw)*dx-math.cos(yaw)*dz
   bearing=math.degrees(math.atan2(de,-ds))
   p.evaluate('b=>act34Review.roam.look(b-act34Review.roam.state().bearing,0)',bearing)
   s=p.evaluate('dt=>act34Review.roam.advanceRoam(dt,{forward:1},false)',dist/1.28)
   if name:out[name]=s;print(name,s,flush=True)
   return s
  step=move_to(targetX=2.6,name='inside')
  assert step['x']<4.4 and step['stage']=='deck'
  move_to(targetX=-.80,name='toStairX')
  step=move_to(targetZ=11.70,name='climb')
  assert step['level']=='upper',step
  # Take view from open upper aft deck; user's gaze can face any direction.
  p.evaluate('act34Review.roam.look(80-act34Review.roam.state().bearing,1)')
  out['upperDeck']=p.evaluate('act34Review.roam.drawRoam()');p.screenshot(path=str(a.out/'upper-deck.png'),timeout=180000)
  assert out['upperDeck']['nativeTerminalSupported']
  assert p.evaluate('act34Review.roam.terminalDepart()')
  out['mid']=p.evaluate('act34Review.roam.advanceRoam(41,{},true)');p.screenshot(path=str(a.out/'crossing.png'),timeout=180000)
  assert abs(out['mid']['state']['progress']-.5)<1e-5 and out['mid']['state']['level']=='upper'
  out['arrive']=p.evaluate('act34Review.roam.advanceRoam(41.1,{},false)')
  assert abs(out['arrive']['progress']-1)<1e-6
  step=move_to(targetZ=7.65,name='descend')
  assert step['level']=='lower',step
  move_to(targetZ=0,name='toSideMidship')
  step=move_to(targetX=-5.10,name='eastSideExit')
  assert step['stage']=='east',step
  p.evaluate('act34Review.roam.setGuide(true)')
  out['eastExit']=p.evaluate('act34Review.roam.advanceRoam(14,{},true)');p.screenshot(path=str(a.out/'east-exit.png'),timeout=180000)
  assert out['eastExit']['state']['stage']=='east' and out['eastExit']['state']['arc']>15 and out['eastExit']['state']['blockedMoves']==0
  p.evaluate('act34Review.roam.endLoop()')
  out.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(out,indent=2))
