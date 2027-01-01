"""V47 physical wet-film review, exact V46 baseline, full unscoped scene.
Native-only and bounded image modes. Never run without assigned browser slot.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse, threading,http.server,json,base64,time,os,hashlib
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--native-only',action='store_true')
ap.add_argument('--variant',choices=['pair','candidate','baseline'],default='pair')
ap.add_argument('--pitch',type=float,default=None)
ap.add_argument('--restore-frame',action='store_true')
ap.add_argument('--station',default='nanjingMid')
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--one',action='store_true',help='Only fixed initial NanjingMid dusk, then same after full upgrade')
ap.add_argument('--initial-only',action='store_true',help='Boot and capture fixed initial view(s); no full atlas upgrade')
ap.add_argument('--fault',choices=['none','proxy','atlas'],default='none')
ap.add_argument('--baseline',type=Path,default=Path('../dusk-combined/private-review/v42-full'))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
transfers=[]
fault_path={'none':None,'proxy':'/staged-skyline-assets/skyline-atlas-lod-2048.glb','atlas':'/staged-skyline-assets/skyline-atlas-full-exact.jpg'}[a.fault]
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
 def do_GET(self):
  if fault_path and self.path.split('?')[0]==fault_path:return self.send_error(404,'Intentional exact asset fallback gate')
  return super().do_GET()
 def send_response(self,code,message=None):
  self.status_code=code;self.content_length=0;return super().send_response(code,message)
 def send_header(self,keyword,value):
  if keyword.lower()=='content-length':self.content_length=int(value)
  return super().send_header(keyword,value)
 def end_headers(self):
  transfers.append({'path':self.path,'status':self.status_code,'contentLength':self.content_length})
  return super().end_headers()
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1'
baseline_raw=(a.baseline/'report.json').read_bytes() if (a.baseline/'report.json').exists() else None
baseline=json.loads(baseline_raw) if baseline_raw else None
by_view={(x['view']['name'],x['view']['mode']):x['view'] for x in baseline['frames']} if baseline else {}
pins=json.load(open('wire-source-manifest-v43.json'))
by_path={'/'+e['path']:e for e in pins}
out={'scope':'all','frames':[],'errors':[],'failed':[],'external':[],'expectedFaults':[],'nativeOnly':a.native_only,'fault':a.fault,'baselineReportSHA256':hashlib.sha256(baseline_raw).hexdigest() if baseline_raw else None,'baselineDeclaredBytes':baseline['httpTransferDeclaredBytes'] if baseline else None}
def save():
 out['httpTransfer']=[*transfers];out['httpTransferDeclaredBytes']=sum(x['contentLength'] for x in transfers if x['status']==200);(a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(a,b):
 x=np.asarray(Image.open(a).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(b).convert('RGB')).astype(np.int16);d=np.abs(x-y);return {'pixels':len(x)*len(x[0]),'maeRGBChannel8Bit':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool(np.array_equal(x,y))}
def response(r):
 if r.status>=400:
  if fault_path and r.url.split('?')[0].endswith(fault_path):out['expectedFaults'].append({'url':r.url,'status':r.status})
  else:out['failed'].append(r.url)
def wire_audit():
 actual={}
 for record in transfers:
  if record['status']!=200:continue
  path=record['path'].split('?')[0];e=by_path.get(path)
  if e:
   assert record['contentLength']==e['bytes'],(path,record,e)
   actual.setdefault(e['sha256'],[]).append({'path':path,'bytes':record['contentLength']})
 return {'actualCanonical200Requests':sum(len(v) for v in actual.values()),'uniqueSHA256':len(actual),'actualManifestBytes':sum(x['bytes'] for v in actual.values() for x in v),'duplicateResponses':[v for v in actual.values() if len(v)>1]}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  # Browser devtools emits console errors on deliberate local 404; classify only
  # predeclared own path after matching expected fault record.
  def console(x):
   if x.type=='error':
    if fault_path and x.location.get('url','').endswith(fault_path):out['expectedFaults'].append({'console':x.text})
    else:out['errors'].append(x.text);print('ERR',x.text[:1000],flush=True)
  p.on('console',console)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',response)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v47-wet-film.html?wetfilm47=review&lighting45=review&rangeCull=v1&bankChunks=v1&hdrStream=v1&{q}',wait_until='domcontentloaded')
   try:p.wait_for_function('!!window.act34Review',timeout=180000)
   except Exception:
    out['bootTrace']=p.evaluate('window.act34BootTrace??[]');out['pendingMaterials']=p.evaluate('window.act34PendingMaterials?.()??null');save();raise
   p.wait_for_load_state('networkidle')
   for k,x in [('connector','auditConnectorNative'),('terminal','auditTerminalIntegration'),('nanjing','nanjingAudit'),('rail','rail28Audit'),('hotel','nanjingHotelAudit'),('canopy','heroV15bAudit'),('water','f10Audit'),('joined','auditJoinedRoute'),('batch','contextBatchAudit'),('hr2b','hr2bAudit'),('paving','paving33Audit'),('reflection','nanjingReflection35Audit'),('textureShare','textureShareAudit'),('wireTexture','wireTextureAudit'),('skylineBefore','skylineAudit')]:out[k]=p.evaluate(f'act34Review.{x}()')
   out['bloom']=p.evaluate('pudongReview.selectiveBloom31Audit()');out['codecs']=p.evaluate('pudongReview.staticCodecs31');out['canopyVersion']=p.evaluate('act34Review.canopyVersion');out['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()')
   assert out['canopyVersion']=='V16' and out['codecs'] and out['hr2b']['enabled'] and not out['hr2b']['error'] and out['hr2b']['codec']=='ktx2'
   assert out['hr2b']['palaceV37']['enabled'] and out['hr2b']['sourceDirectionalHDRProbeCount']==1
   assert next(x for x in out['hr2b']['hotel']['targetFaces'] if x['kind']=='palace')['profiledReturns']==24
   assert next(x for x in out['hr2b']['hotel']['targetFaces'] if x['kind']=='peace')['upper']['apertures']==504
   assert out['nanjing']['lightrowV40']['poles']==5
   assert out['hr2b']['cornerPC1Core']['applied'] and out['hr2b']['cornerPC1Core']['changedVertices']==50 and out['paving']['geometryUnchanged']
   assert not out['connector']['failed'] and not out['terminal']['failed'] and not out['nanjing']['fail'] and out['rail']['enabled']
   assert not out['wireTexture']['error'] and not out['textureShare']['error']
   wa=out['wireTexture']['pool'];assert wa['decoded']<=31 and wa['failed']==0 and wa['sourceUploadPreserved']==0 and wa['completed']==wa['requested'] and wa['loadErrors']==0 and wa['inFlight']==0
   out['wireObserved']=wire_audit();assert not out['wireObserved']['duplicateResponses'];assert out['wireObserved']['actualCanonical200Requests']==wa['fetches'] and out['wireObserved']['actualManifestBytes']==wa['bytesVerified']
   out['firstLoadDeclaredBytes']=sum(x['contentLength'] for x in transfers if x['status']==200);out['firstLoadSavingBytes']=baseline['httpTransferDeclaredBytes']-out['firstLoadDeclaredBytes'] if baseline else None
   expected_kind='original' if a.fault=='proxy' else 'proxy';assert out['skylineBefore']['boot']['kind']==expected_kind
   assert out['terminal']['cityRemediation']['exactAtlasProxy']==(expected_kind=='proxy')
   assert not out['errors'] and not out['failed'] and not out['external'];save();print('V47 FULL NATIVE BOOT',out['firstLoadDeclaredBytes'],out['wireObserved']['actualManifestBytes'],flush=True)
   out['deferredHdrInitial']=p.evaluate('act34Review.deferredHdrAudit()');assert out['deferredHdrInitial']['loaded']==['dusk']
   out['rangeInitial']=p.evaluate('act34Review.exactRangeAudit()');assert out['rangeInitial']['sourceMeshes']>0
   out['bankChunks']=p.evaluate('act34Review.bankChunksAudit()');assert out['bankChunks']['sourceTriangles']==737104
   assert sum(1 for x in transfers if 'lighting-v30/derived/' in x['path'] and x['status']==200)==1
   out['wetFilmBefore']=p.evaluate('act34Review.wetFilm47Audit()');assert out['wetFilmBefore']['nativeGeometryUnchanged'] and not out['wetFilmBefore']['enabled']
   out['sharedRigBefore']=p.evaluate('pudongReview.physicalLighting30.audit()')
   assert out['sharedRigBefore']['environmentBinding']['owner']=='shared-scene'
   assert out['sharedRigBefore']['environmentBinding']['loaded']==['dusk']
   assert out['sharedRigBefore']['activeMaterials']==0 and out['sharedRigBefore']['options']['bloom']
   assert p.evaluate('act34Review.prepareSkyline()')
   out['skylineAfter']=p.evaluate('act34Review.skylineAudit()');assert out['skylineAfter']['stage']['ready']
   save()
   modes=[(a.station,a.mode)] if a.one else [('nanjingMid','dusk'),('nanjingMid','day')]
   if not a.native_only:
    for station,mode in modes:
     p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',mode)
     variants=[('v35',False),('v47',True)] if a.variant=='pair' else [(a.variant,a.variant=='candidate')]
     if a.restore_frame and a.variant=='pair':variants.append(('restored',False))
     for tag,enabled in variants:
      t=time.monotonic()
      row=p.evaluate("""([n,m,on,pitch])=>{const R=pudongReview,A=act34Review;A.setWetFilm47(on);A.resetExactRange();const look=pitch===null?null:[A.landStations[n][3],pitch];const view=A.select(n,m,.35,look);return {view,wet:A.wetFilm47Audit(),reflection:A.nanjingReflection35Audit(),range:A.exactRangeAudit()};}""",[station,mode,enabled,a.pitch])
      row['stage']=tag;row['softwareWallSeconds']=time.monotonic()-t
      assert row['wet']['enabled']==enabled and row['wet']['nativeGeometryUnchanged'] and row['reflection']['geometryUnchanged']
      assert row['reflection']['inside'] and abs(row['view']['eyeHeight']-1.65)<.002
      name=f'{station}-{mode}-{tag}.png'
      (a.out/name).write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
      ref=a.out/f'{station}-{mode}-v35.png'
      if tag!='v35' and ref.exists():row['difference']=image_stats(a.out/name,ref)
      if tag=='restored':assert row['difference']['exact']
      if tag!='v35' and out['frames']:
       first=out['frames'][-1] if tag=='v47' else out['frames'][-2]
       assert row['view']['triangles']==first['view']['triangles'] and row['view']['calls']==first['view']['calls']
      out['frames'].append(row);save();print('V47',station,mode,tag,row['view']['triangles'],row['view']['calls'],flush=True)
      assert not out['errors'] and not out['failed'] and not out['external']
   p.evaluate('act34Review.setWetFilm47(false)')
   out['wetRestored']=p.evaluate('act34Review.wetFilm47Audit()');assert not out['wetRestored']['enabled']
   p.evaluate('pudongReview.physicalLighting30.setOptions({ibl:false,ao:false,sun:false,bloom:true})')
   out['restored']=p.evaluate('pudongReview.physicalLighting30.audit()');assert out['restored']['activeMaterials']==0
   out['modeHDRRequests']=[x for x in transfers if 'lighting-v30/derived/' in x['path'] and x['status']==200]
   assert sum('dusk-relative.hdr' in x['path'] for x in out['modeHDRRequests'])==1
   assert not out['errors'] and not out['failed'] and not out['external']
   out['qualifiedNative']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
