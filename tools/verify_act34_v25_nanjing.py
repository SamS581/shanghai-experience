"""Actual native 80m route and eye-height street render, scoped no expensive actor/probe."""
import argparse,base64,http.server,json,threading,os
from pathlib import Path
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--scoped-west',action='store_true');ap.add_argument('--version',type=int,choices=[25,26],default=25);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&bootonly=1'
if a.version==26:q+='&wake=f09v2'
r={'errors':[],'failed':[],'external':[],'views':[],'scope':'V25 native candidate, optional actors/local reflection probe disabled, initial default infiniteSky off'}
def save():(a.out/'report.json').write_text(json.dumps(r,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.on('pageerror',lambda e:(r['errors'].append(str(e)),print('PAGE ERROR',e,flush=True)));p.on('console',lambda m:(r['errors'].append(m.text),print('CONSOLE',m.text[:500],flush=True)) if m.type=='error' else None);p.on('requestfailed',lambda e:r['failed'].append(e.url));p.on('response',lambda e:r['failed'].append(e.url) if e.status>=400 else None);p.on('request',lambda e:r['external'].append(e.url) if not e.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v{a.version}.html?{q}',wait_until='domcontentloaded',timeout=200000)
  p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle',timeout=60000)
  r['nanjing']=p.evaluate('act34Review.nanjingAudit()');r['connector']=p.evaluate('act34Review.auditConnectorNative()');r['terminal']=p.evaluate('act34Review.auditTerminalIntegration()')
  save();print('NATIVE',r['nanjing'],flush=True)
  assert r['nanjing']['enabled'] and not r['nanjing']['fail'] and r['nanjing']['maxStep']<=.225 and not r['connector']['failed'] and not r['terminal']['failed']
  if a.version==26:
   r['wakeBoot']=p.evaluate('act34Review.wakeAudit()');assert r['wakeBoot'] and not r['wakeBoot']['active']
  if a.scoped_west:
   r['scope']='actual root west pocket only; water, east model, southern context and other nonlocal objects suppressed for render; native route checks performed before scope.'
   r['visibility']=p.evaluate("() => {const R=pudongReview;const accept=['heritage-geometry','heritage-ground-prototype','OSM provisional west-bank context','source-informed central axis lighting row'];const rows=[];for(const o of R.scene.children){let keep=o.isLight||accept.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);rows.push({name:o.name,type:o.type,keep:!!keep});if(!keep)o.visible=false;}return rows;}")
  def take(tag,result):
   r['views'].append({'tag':tag,'result':result});(a.out/f'{tag}.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")));save();print('CAPTURED',tag,flush=True)
  # Starting actual walking eye-height frame and continuous guided advance; all
  # support checks occur on the native scene rather than a separate fake map.
  start=p.evaluate("act34Review.roam.startLandRoam('nanjingStart','dusk')");r['start']=start;take('start',start)
  p.evaluate("act34Review.roam.setGuide(true);act34Review.roam.look(20,0)")
  mid=p.evaluate("act34Review.roam.advanceRoam(28,{},false)");r['mid']=mid;take('translated',p.evaluate('act34Review.roam.drawRoam()'))
  end=p.evaluate("act34Review.roam.advanceRoam(36,{},false)");r['end']=end;save();print('WALK END',end,flush=True)
  assert end['distanceM']>82 and end['blockedMoves']==0 and end['e']>-76.6 and end['bearing']==98
  assert not r['errors'] and not r['failed'] and not r['external'];p.close();b.close()
finally:s.shutdown();save()
