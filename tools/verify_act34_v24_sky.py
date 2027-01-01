"""Actual matched V16/V17 fixed eye-height render and native review.
No external runtime requests; one page at a time; diagnostic boot-only suppresses
initial automatic draw but all evidence below comes from actual scene rendering.
"""
from pathlib import Path
import argparse,threading,http.server,json,base64
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--candidate-only',action='store_true');ap.add_argument('--boot-only',action='store_true');ap.add_argument('--no-probe',action='store_true');ap.add_argument('--version',type=int,choices=[17,18,19,22,24],default=17);ap.add_argument('--views',default='west-dusk,east-dusk,ferry-night,west-terminal-reverse,people-motion2');ap.add_argument('--viewport',type=int,default=640);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
srv=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler);threading.Thread(target=srv.serve_forever,daemon=True).start();out={}
base='connector=f03b&terminals=f02&frontage=v10&blueglass=1&stalecontext=1&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&bootonly=1'+('&probe=0' if a.no_probe else '')
extra='&people=1&southerncontext=f03c&venttower=v4&ferryappearance=f06'+('&wetstone=1' if a.version>=18 else '')+('&mall=v5&adjacent=v6&ferrypassengers=f07' if a.version>=19 else '')+('&darkmedia=v7&riverwing=v81&rivertraffic=f08' if a.version>=22 else '')+('&infiniteSky=1' if a.version>=24 else '');chosen=set(a.views.split(','))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path='/tmp/chromium',args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in ([True] if a.candidate_only else [False,True]):
   name='candidate' if candidate else 'baseline';res=out[name]={'scope':{'localProbeEnabled':not a.no_probe,'diagnosticBootOnly':True}};err=[];f=[];e=[]
   p=b.new_page(viewport={'width':a.viewport,'height':round(a.viewport*410/640)});p.on('pageerror',lambda x:(err.append(str(x)),print('PAGEERROR',x,flush=True)));p.on('console',lambda x:(err.append(x.text),print('CONSOLE',x.text,flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:f.append(r.url));p.on('request',lambda r:e.append(r.url) if not r.url.startswith(f'http://127.0.0.1:{srv.server_port}/') and not r.url.startswith(('data:','blob:')) else None)
   url=f'http://127.0.0.1:{srv.server_port}/act34-roam-v{a.version if candidate else 16}.html?'+base+(extra if candidate else '')
   try:
    p.goto(url);p.wait_for_function('!!window.act34Review',timeout=200000);p.wait_for_load_state('networkidle',timeout=60000)
    res['boot']=p.evaluate('window.act34BootTrace');print(name,'BOOT',res['boot'],flush=True)
    res['native']=p.evaluate('act34Review.auditConnectorNative()');res['terminal']=p.evaluate('act34Review.auditTerminalIntegration()');assert res['native']['failed']==0 and res['terminal']['failed']==0
    if candidate:
     res['people']=p.evaluate('act34Review.auditPeople()');res['context']=p.evaluate('act34Review.southContextAudit()');res['clearance']=p.evaluate('act34Review.auditSouthernClearance()');res['vent']=p.evaluate('pudongReview.ventTowerMetrics');res['ferryAppearance']=p.evaluate('act34Review.ferryAppearance');assert res['people']['enabled'] and res['people']['actors']==22 and res['clearance']['failed']==0 and res['vent'] and res['ferryAppearance'];print(name,'NATIVE PEOPLE CONTEXT VENT',res['people']['actors'],res['clearance'],flush=True)
     if a.version>=18:res['wetstone']=p.evaluate('act34Review.wetStoneAudit()');assert res['wetstone']['enabled']
     if a.version>=19:
      res['mall']=p.evaluate('pudongReview.mallMetrics');res['adjacent']=p.evaluate('pudongReview.adjacentMetrics');res['ferryPassengers']=p.evaluate('act34Review.ferryPassengerAudit()');assert res['mall'] and res['adjacent'] and res['ferryPassengers']['enabled'] and res['ferryPassengers']['standingActors']==12
     if a.version>=22:
      res['riverWing']=p.evaluate('pudongReview.riverWingMetrics');res['riverTraffic']=p.evaluate('act34Review.riverTrafficAudit()');assert res['riverWing'] and res['riverTraffic']['checks']==14778 and not res['riverTraffic']['bad'];print('V22 hotel and river traffic native passed',flush=True)
    if not a.boot_only:
     def save(tag):
      (a.out/f'{name}-{tag}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));print(name,tag,flush=True)
     res['views']={}
     for tag,station,mode,progress in [('west-dusk','centralWest','dusk',.35),('east-dusk','reveal','dusk',.35),('ferry-night','ferryEast','night',.50)]:
      if tag not in chosen:continue
      res['views'][tag]=p.evaluate('(q)=>act34Review.select(...q)',[station,mode,progress]);save(tag)
     if 'cargo-dusk' in chosen:
      res['views']['cargo-dusk']=p.evaluate("act34Review.select('ferryWest','dusk',31.7/82,[28.013040519635883,5])");save('cargo-dusk')
     if 'west-terminal-reverse' in chosen:
      p.evaluate("act34Review.roam.startTerminalRoam('west','dusk');act34Review.roam.look(180,0)")
      res['views']['west-terminal-reverse']=p.evaluate("act34Review.roam.advanceRoam(2.2,{forward:1},true)");save('west-terminal-reverse')
     if candidate and 'people-motion2' in chosen:
      p.evaluate("act34Review.select('centralWest','dusk')");res['motion0']=p.evaluate('act34Review.peopleSnapshot()');p.evaluate('act34Review.peopleProbe(2)');res['motion2']=p.evaluate('act34Review.peopleSnapshot()');save('people-motion2')
    if a.version>=24 and candidate:
     res['infiniteSky']=p.evaluate('pudongReview.infiniteSkyAudit()');assert res['infiniteSky']['enabled'] and res['infiniteSky']['renderCalls']>0
    res.update(errors=err,failedRequests=f,externalRequests=e);assert not err and not f and not e
   finally:
    res.update(errors=err,failedRequests=f,externalRequests=e)
    p.close();(a.out/'report.json').write_text(json.dumps(out,indent=2))
  b.close()
finally:
 srv.shutdown();(a.out/'report.json').write_text(json.dumps(out,indent=2))
