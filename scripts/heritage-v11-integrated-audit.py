"""Actual matched V10/V11 native eye-height evidence from exact V10 base."""
from pathlib import Path
import argparse,threading,http.server,json,math,base64
from playwright.sync_api import sync_playwright
p=argparse.ArgumentParser();p.add_argument('--out',type=Path,required=True);a=p.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();r={}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader']);errors=[];failed=[];external=[];page=b.new_page(viewport={'width':800,'height':520});page.on('pageerror',lambda e:errors.append(str(e)));page.on('console',lambda e: errors.append(e.text) if e.type=='error' else None);page.on('requestfailed',lambda q:failed.append(q.url));page.on('request',lambda q:external.append(q.url) if not q.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not q.url.startswith(('data:','blob:')) else None)
  page.goto(f'http://127.0.0.1:{srv.server_port}/act34-heritage-v11.html?frontage=v11');page.wait_for_function('!!window.act34Review',timeout=200000);page.wait_for_load_state('networkidle',timeout=90000)
  r['native']=page.evaluate('act34Review.auditJoinedRoute()');r['people']=page.evaluate('act34Review.auditPeople()');r['light']=page.evaluate('act34Review.auditHeritageLight()');print('NATIVE V11',r['people'],r['light'],flush=True)
  r['views']={}
  def capture(name):
   # Direct actual renderer framebuffer. Browser compositor screenshot failed
   # on the initial high-memory software render; never synthesize an image.
   out=page.evaluate("()=>{const r=pudongReview.renderer,c=r.domElement;return {lost:r.getContext().isContextLost(),width:c.width,height:c.height,png:c.toDataURL('image/png')}}")
   assert not out['lost'] and out['width']==800 and out['height']==520 and out['png'].startswith('data:image/png;base64,');(a.out/name).write_bytes(base64.b64decode(out['png'].split(',',1)[1]));assert (a.out/name).stat().st_size>10000
  for name in ['centralWest','centralWestShift','heritage','centralEast']:
   v=page.evaluate('(c)=>act34Review.select(...c)',[name,'dusk',.35]);assert abs(v['eyeHeight']-1.65)<1e-8;r['views'][name]=v;capture(f'frontage11-{name}.png');print('V11',name,v,flush=True)
  page.evaluate("act34Review.select('centralWest','dusk',.35)");r['before']=page.evaluate('act34Review.peopleSnapshot()');page.evaluate('act34Review.peopleProbe(2.0)');r['after']=page.evaluate('act34Review.peopleSnapshot()');capture('frontage11-centralWest-2s.png')
  r['distancesM']=[math.hypot(y['e']-x['e'],y['s']-x['s']) for x,y in zip(r['before'],r['after'])];assert sum(x>.65 for x in r['distancesM'])==r['people']['walkers'];assert max(r['distancesM'])<2.30;assert all(x<1e-7 for i,x in enumerate(r['distancesM']) if r['before'][i]['clip']!='Walk');assert any(x.get('headQuaternion')!=y.get('headQuaternion') for x,y in zip(r['before'],r['after']));r['maxActualSkinnedFootErrorM']=max(abs(x['actualSkinnedFootY']) for x in r['before']+r['after']);assert r['maxActualSkinnedFootErrorM']<.10
  r['start']=page.evaluate("act34Review.roam.startLandRoam('centralWest','dusk')");r['step']=page.evaluate('act34Review.roam.advanceRoam(.55,{forward:1},true)');r['end']=page.evaluate('act34Review.roam.state()');page.evaluate('act34Review.roam.endLoop()');assert r['end']['distanceM']>.7 and r['end']['blockedMoves']==0;
  r.update(errors=errors,failed=failed,external=external);assert not errors and not failed and not external,(errors,failed,external);print('V11 PASS',r['distancesM'],r['end']['distanceM'],flush=True);b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(r,indent=2))
