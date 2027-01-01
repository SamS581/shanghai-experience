"""V31 whole native scene and scoped review entry. Do not imply full scene
if --scope west/east is used. Native geometry and route preflight is full.
Actual full frame only when no visibility scope is used."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, threading,http.server,json,base64,time,os
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--scope',choices=['all','west','east'],default='all');ap.add_argument('--native-only',action='store_true');ap.add_argument('--one',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hn1&canopy=v16&water=f10v2&contextbatch=v1'
out={'scope':a.scope,'frames':[],'errors':[],'failed':[],'external':[],'nativeOnly':a.native_only}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)));p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v32.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   for k,x in [('connector','auditConnectorNative'),('terminal','auditTerminalIntegration'),('nanjing','nanjingAudit'),('rail','rail28Audit'),('hotel','nanjingHotelAudit'),('canopy','heroV15bAudit'),('water','f10Audit'),('joined','auditJoinedRoute'),('batch','contextBatchAudit')]:out[k]=p.evaluate(f'act34Review.{x}()')
   out['bloom']=p.evaluate('pudongReview.selectiveBloom31Audit()');out['codecs']=p.evaluate('pudongReview.staticCodecs31');out['canopyVersion']=p.evaluate('act34Review.canopyVersion');assert out['canopyVersion']=='V16';out['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()')
   assert all(out[k] is not None for k in ('hotel','canopy','water','bloom')) and out['codecs']
   assert not out['connector']['failed'] and not out['terminal']['failed'] and not out['nanjing']['fail'] and out['rail']['enabled']
   assert not out['errors'] and not out['failed'] and not out['external'];save();print('FULL NATIVE BOOT',flush=True)
   if a.native_only:returnNone=True
   else:returnNone=False
   if not returnNone:
    if a.scope=='west':
     out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""")
     stations=[('nanjingStart','dusk'),('centralWest','dusk'),('centralWestShift','day')]
    elif a.scope=='east':
     out['visibility']=p.evaluate("""()=>{const R=pudongReview;const exclude=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','wet-ground-actual-mirrored-view'];return R.scene.children.map(o=>{if(exclude.includes(o.name))o.visible=false;return {name:o.name,visible:o.visible};});}""")
     stations=[('centralEast','dusk'),('ferryEast','dusk')]
    else:stations=[('nanjingStart','dusk'),('centralWest','dusk'),('centralEast','dusk'),('ferryEast','dusk')]
    for station,mode in stations[:1 if a.one else len(stations)]:
     t=time.monotonic();v=p.evaluate("([station,mode])=>{const view=act34Review.select(station,mode);return {view,bloom:pudongReview.selectiveBloom31Audit(),hotel:act34Review.nanjingHotelAudit(),canopy:act34Review.heroV15bAudit(),water:act34Review.f10Audit()};}",[station,mode]);v['softwareWallSeconds']=time.monotonic()-t;v['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()');out['frames'].append(v);save()
     assert abs(v['view']['eyeHeight']-1.65)<.002;assert v['bloom']['enabled']==(mode!='day') and v['water']['enabled']==(mode=='dusk')
     (a.out/f'{station}-{mode}.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
     print(station,mode,v['view']['triangles'],v['view']['calls'],flush=True);assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
