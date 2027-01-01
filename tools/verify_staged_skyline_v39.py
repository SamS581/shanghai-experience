"""V31 whole native scene and scoped review entry. Do not imply full scene
if --scope west/east is used. Native geometry and route preflight is full.
Actual full frame only when no visibility scope is used."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, threading,http.server,json,base64,time,os
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--scope',choices=['all','west','east'],default='all');ap.add_argument('--native-only',action='store_true');ap.add_argument('--one',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
transfers=[]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def send_response(self,code,message=None):
  self.status_code=code;self.content_length=0;return super().send_response(code,message)
 def send_header(self,keyword,value):
  if keyword.lower()=='content-length':self.content_length=int(value)
  return super().send_header(keyword,value)
 def end_headers(self):
  transfers.append({'path':self.path,'status':self.status_code,'contentLength':self.content_length})
  return super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='skylineLOD=2048&frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1'
out={'scope':a.scope,'frames':[],'errors':[],'failed':[],'external':[],'nativeOnly':a.native_only}
def save():
 out['httpTransfer']=[*transfers];out['httpTransferDeclaredBytes']=sum(x['contentLength'] for x in transfers if x['status']==200);(a.out/'report.json').write_text(json.dumps(out,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)));p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v39-skyline.html?{q}',wait_until='domcontentloaded')
   try:p.wait_for_function('!!window.act34Review',timeout=180000)
   except Exception:
    out['bootTrace']=p.evaluate('window.act34BootTrace??[]')
    out['pendingMaterials']=p.evaluate('window.act34PendingMaterials?.()??null');save();print(out['bootTrace'],out['pendingMaterials'],flush=True);raise
   p.wait_for_load_state('networkidle')
   for k,x in [('connector','auditConnectorNative'),('terminal','auditTerminalIntegration'),('nanjing','nanjingAudit'),('rail','rail28Audit'),('hotel','nanjingHotelAudit'),('canopy','heroV15bAudit'),('water','f10Audit'),('joined','auditJoinedRoute'),('batch','contextBatchAudit')]:out[k]=p.evaluate(f'act34Review.{x}()')
   out['bloom']=p.evaluate('pudongReview.selectiveBloom31Audit()');out['codecs']=p.evaluate('pudongReview.staticCodecs31');out['canopyVersion']=p.evaluate('act34Review.canopyVersion');assert out['canopyVersion']=='V16';out['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()')
   assert all(out[k] is not None for k in ('hotel','canopy','water','bloom')) and out['codecs']
   assert not out['connector']['failed'] and not out['terminal']['failed'] and not out['nanjing']['fail'] and out['rail']['enabled']
   assert not out['errors'] and not out['failed'] and not out['external'];save();print('FULL NATIVE BOOT',flush=True)
   if a.native_only:returnNone=True
   else:returnNone=False
   out['hr2b']=p.evaluate('act34Review.hr2bAudit()');out['paving']=p.evaluate('act34Review.paving33Audit()');out['textureShare']=p.evaluate('act34Review.textureShareAudit()');out['reflection']=p.evaluate('act34Review.nanjingReflection35Audit()');save()
   assert out['hr2b']['enabled'] and not out['hr2b']['error'] and out['hr2b']['codec']=='ktx2'
   assert not out['textureShare']['error'] and out['paving']['geometryUnchanged'];assert out['hr2b']['palaceV37']['enabled'] and out['hr2b']['sourceDirectionalHDRProbeCount']==3;assert next(x for x in out['hr2b']['hotel']['targetFaces'] if x['kind']=='palace')['profiledReturns']==24;assert next(x for x in out['hr2b']['hotel']['targetFaces'] if x['kind']=='peace')['upper']['apertures']==504
   out['skylineBefore']=p.evaluate('act34Review.skylineAudit()');assert out['skylineBefore']['boot']['kind']=='proxy' and out['skylineBefore']['stage']['status']=='proxy';assert out['terminal']['cityRemediation']['exactAtlasProxy']
   out['firstLoadDeclaredBytes']=sum(t['contentLength'] for t in transfers if t['status']==200);save();print('STAGED NATIVE PASS',out['firstLoadDeclaredBytes'],flush=True)
   if not returnNone:
    def shot(station,mode):
     t=time.monotonic();v=p.evaluate("([station,mode])=>act34Review.select(station,mode,.57)",[station,mode]);assert abs(v['eyeHeight']-1.65)<.002
     (a.out/f'{station}-{mode}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     out['frames'].append({'view':v,'softwareWallSeconds':time.monotonic()-t});save();print(station,mode,v['triangles'],v['calls'],flush=True)
    shot('nanjingStart','dusk')
   out['preparationGate']=p.evaluate("()=>{try{act34Review.select('ferryEast','dusk',.57);return false}catch(e){return String(e).includes('Full skyline detail is not yet ready')}}")
   assert out['preparationGate'];assert p.evaluate('act34Review.prepareSkyline()');out['skylineAfter']=p.evaluate('act34Review.skylineAudit()')
   assert out['skylineAfter']['stage']['ready'] and out['skylineAfter']['stage']['source']=='separate-atlas'
   assert out['skylineAfter']['stage']['upgradeAudit']['status']=='retired'
   out['deckAfter']=p.evaluate("act34Review.modernDeckFloor('upper',4.42,3.8)");assert out['deckAfter']['valid']
   out['bootCityRequests']=[t for t in transfers if 'skyline-atlas-lod-2048.glb' in t['path'] or 'pudong-architectural-heroes-meshopt.glb' in t['path']];assert len(out['bootCityRequests'])==1 and 'skyline-atlas-lod-2048.glb' in out['bootCityRequests'][0]['path']
   out['resourceAfter']=p.evaluate('pudongReview.resourceBudgetAudit()');save();print('FULL ATLAS READY',flush=True)
   if not returnNone:shot('ferryEast','dusk')
   assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
