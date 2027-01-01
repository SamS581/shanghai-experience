"""Actual WebGL F05 native lower side seams and eye-height comparison."""
from pathlib import Path
import threading,http.server,json,argparse,math
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--lite',action='store_true');ap.add_argument('--city-off',action='store_true');ap.add_argument('--tide',type=float,default=0);ap.add_argument('--audit-only',action='store_true');ap.add_argument('--quick',action='store_true');ap.add_argument('--native-deep',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();result={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  errs=[];failed=[];external=[];p=b.new_page(viewport={'width':700 if a.lite else 800,'height':455 if a.lite else 520});p.on('pageerror',lambda e:errs.append(str(e)));p.on('console',lambda e:errs.append(e.text) if e.type=='error' else None);p.on('requestfailed',lambda r:failed.append(r.url));p.on('request',lambda r:external.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
  url=f'http://127.0.0.1:{srv.server_port}/ferry-f05-review.html?capture=1&tide={a.tide}'+('&lite=1' if a.lite else '')+('&city=0' if a.city_off else '')
  p.goto(url);p.wait_for_function('!!window.f05Review',timeout=150000);p.wait_for_load_state('networkidle',timeout=60000)
  result['quality']='lite floor proof; no mirror/shadow' if a.lite else 'full twilight real water mirror and shadows'
  result['audit']=p.evaluate('f05Review.audit()');aud=result['audit'];print('NATIVE',json.dumps({k:v for k,v in aud.items() if k!='mapAudit'}),flush=True);result['cityRemediation']=p.evaluate('f05Review.cityRemediation')
  if a.native_deep:
   result['nativeHull']=p.evaluate('f05Review.nativeHullMapAudit()');result['nativeClearance']=p.evaluate('f05Review.nativeBodyClearance()');print('NATIVE HULL',json.dumps(result['nativeHull']),flush=True);print('NATIVE BODY',json.dumps(result['nativeClearance']),flush=True)
  result['views']={}
  stations=['westApproach','westGangway','westGangwayLow','westPontoon','westBerth','westBerthShift','westHinge','westSeam','westLower','midUpperRing','eastLower','eastSeam','eastHinge','eastBerth','eastBerthShift','eastGangway','eastForecourt']
  if a.quick:stations=['westGangway','westBerth','westSeam','westLower','eastSeam','eastBerth','eastGangway']
  if not a.audit_only:
   for n in stations:
    try:
     result['views'][n]=p.evaluate('n=>f05Review.view(n)',n);p.screenshot(path=str(a.out/f'{n}.png'),timeout=180000);print(n,flush=True)
    except Exception as e:result['views'][n]={'error':str(e)};print(n,e,flush=True)
  result['traversal']=steps={}
  lens=p.evaluate('f05Review.routeLengths')
  steps['start']=p.evaluate('p=>f05Review.inspect(p)',{'stage':'west','arc':lens['west']-.30,'lateral':.30,'progress':0,'riding':False})
  steps['board']=p.evaluate('f05Review.advanceRoute(.30,0)');assert steps['board']['stage']=='deck'
  steps['boardView']=p.evaluate("f05Review.drawDeck('lower',f05Review.getState().x,f05Review.getState().z,48,1,0)");assert abs(steps['boardView']['eyeHeight']-1.65)<1e-8
  if not a.audit_only:p.screenshot(path=str(a.out/'traversal-board.png'),timeout=180000)
  steps['inside']=p.evaluate('f05Review.advanceDeck(-2.2,0,0)');assert steps['inside']['x']<4.4
  steps['depart']=p.evaluate('f05Review.depart()');assert steps['depart']
  steps['mid']=p.evaluate('f05Review.advanceDeck(0,0,41)');assert abs(steps['mid']['progress']-.5)<1e-8
  steps['arrive']=p.evaluate('f05Review.advanceDeck(-5.3,0,41.01)');assert steps['arrive']['progress']==1 and steps['arrive']['stage']=='deck'
  steps['exit']=p.evaluate('f05Review.advanceDeck(-5.0,0,0)');assert steps['exit']['stage']=='east'
  steps['exitView']=p.evaluate("f05Review.drawRoute('east',f05Review.getState().arc,f05Review.getState().lateral,43,1,1)");assert abs(steps['exitView']['eyeHeight']-1.65)<1e-8
  if not a.audit_only:p.screenshot(path=str(a.out/'traversal-exit.png'),timeout=180000)
  steps['exitWalk']=p.evaluate('f05Review.advanceRoute(19,0)');assert steps['exitWalk']['arc']>18
  result.update(errors=errs,failedRequests=failed,externalRequests=external);print('TRAVERSE',json.dumps(steps),flush=True)
  assert not errs and not failed and not external,(errs,failed,external)
  assert aud['failN']==0,aud['failN'];assert aud['firstObstructionN']==0,aud['firstObstructionN'];assert aud['mapAudit']['passage']['intersections']==0
  assert all(s['geometricSeamM']<.001 and s['nativeSideSupport'] and s['nativeHandoffSupport'] for s in aud['seams'].values()),aud['seams']
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(result,indent=2))
