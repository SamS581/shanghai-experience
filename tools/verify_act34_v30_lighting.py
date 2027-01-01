"""Matched native west-bank review of structural lighting changes. Actual
browser framebuffers, one page, same source geometry, four weather/camera
conditions. Both banks, water mirror, crowd are deliberately excluded
from this structural step; no full scene or physical GPU timing claim."""
from pathlib import Path
import argparse,base64,http.server,json,threading,time,os
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True);ap.add_argument('--short',action='store_true');ap.add_argument('--later',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=server.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&lighting30=review'
report={'errors':[],'failed':[],'external':[],'frames':[]}
def save():(a.out/'report.json').write_text(json.dumps(report,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--disable-dev-shm-usage','--enable-unsafe-swiftshader','--use-angle=swiftshader','--num-raster-threads=2'])
  page=b.new_page(viewport={'width':640,'height':410});page.set_default_timeout(240000)
  page.on('pageerror',lambda e:(report['errors'].append(str(e)),print('PAGE ERROR',e,flush=True)))
  page.on('console',lambda m:(report['errors'].append(m.text),print('CONSOLE ERROR',m.text[:1200],flush=True)) if m.type=='error' else None)
  page.on('requestfailed',lambda r:report['failed'].append(r.url))
  page.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None)
  page.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{server.server_port}/','data:','blob:')) else None)
  try:
   page.goto(f'http://127.0.0.1:{server.server_port}/act34-roam-v30.html?{q}',wait_until='domcontentloaded',timeout=240000)
   page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle',timeout=60000)
   report['connector']=page.evaluate('act34Review.auditConnectorNative()');report['terminal']=page.evaluate('act34Review.auditTerminalIntegration()');report['nanjing']=page.evaluate('act34Review.nanjingAudit()')
   assert not report['connector']['failed'] and not report['terminal']['failed'] and not report['nanjing']['fail']
   report['scope']=page.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','mapped-edge provisional river rail','source-bounded near-field physical plants','source-informed central axis lighting row','infinite world-direction sky background'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,type:o.type,keep:!!keep};});}""")
   report['initialRig']=page.evaluate('pudongReview.physicalLighting30.audit()');assert report['initialRig']['materials']>3
   print('BOOT native geometry and physical light rig passed',report['initialRig'],flush=True);save()
   configs=[('centralWest','day',1.65),('nanjingMid','dusk',1.65),('centralWestShift','night',1.65),('contact','dusk',.95)]
   page.evaluate('act34Review.landStations.contact=[13.5,5,.95,65,-23]')
   if a.short:configs=configs[:1]
   if a.later:configs=configs[1:]
   settings=[('baseline',{'ibl':False,'ao':False,'sun':False,'bloom':False}),('full',{'ibl':True,'ao':True,'sun':True,'bloom':True})]
   for station,mode,height in configs:
    variants=settings if a.short else [settings[0],('bloom-only',{'ibl':False,'ao':False,'sun':False,'bloom':True}),settings[1]]
    for key,opt in variants:
     t=time.monotonic();result=page.evaluate('([name,mode,o])=>{pudongReview.physicalLighting30.setOptions(o);const v=act34Review.select(name,mode);return {view:v,rig:pudongReview.physicalLighting30.audit()};}',[station,mode,opt])
     assert abs(result['view']['eyeHeight']-height)<.002,(station,result)
     result.update({'name':f'{station}-{mode}-{key}','softwareWallSeconds':time.monotonic()-t})
     report['frames'].append(result);save()
     (a.out/(result['name']+'.jpg')).write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
     print(result['name'],result['view']['triangles'],result['view']['calls'],round(result['softwareWallSeconds'],2),flush=True)
     assert not report['errors'] and not report['failed'] and not report['external']
   # restore exact prior material and renderer state; no new runtime claims.
   page.evaluate('pudongReview.physicalLighting30.setOptions({ibl:false,ao:false,sun:false,bloom:false})')
   report['restored']=page.evaluate('pudongReview.physicalLighting30.audit()');assert report['restored']['activeMaterials']==0 and not report['restored']['shadowMapEnabled']
  finally:save();page.close()
  b.close()
finally:server.shutdown();save()
