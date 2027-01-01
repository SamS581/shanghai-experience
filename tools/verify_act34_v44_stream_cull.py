"""V43 separate optional root from exact V42, full unscoped scene.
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
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v44-stream-cull.html?rangeCull=v1&bankChunks=v1&hdrStream=v1&{q}',wait_until='domcontentloaded')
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
   assert not out['errors'] and not out['failed'] and not out['external'];save();print('V44 FULL NATIVE BOOT',out['firstLoadDeclaredBytes'],out['wireObserved']['actualManifestBytes'],flush=True)
   out['deferredHdrInitial']=p.evaluate('act34Review.deferredHdrAudit()');assert out['deferredHdrInitial']['loaded']==['dusk']
   out['rangeInitial']=p.evaluate('act34Review.exactRangeAudit()');assert out['rangeInitial']['sourceMeshes']>0
   out['bankChunks']=p.evaluate('act34Review.bankChunksAudit()');assert out['bankChunks']['sourceTriangles']==737104
   assert sum(1 for x in transfers if 'lighting-v30/derived/' in x['path'] and x['status']==200)==1
   views=[('nanjingMid','dusk')] if a.one else [('nanjingMid','dusk'),('nanjingStart','dusk'),('nanjingMid','day')]
   def shot(stage,station,mode,progress=.35):
    p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',mode)
    p.evaluate('act34Review.resetExactRange()')
    t=time.monotonic();v=p.evaluate("([station,mode,progress])=>act34Review.select(station,mode,progress)",[station,mode,progress]);assert abs(v['eyeHeight']-1.65)<.002
    # Match the exact V42 JPEG encoder for quantitative before/after comparison.
    f=a.out/f'{station}-{mode}-{stage}.jpg';f.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")))
    row={'stage':stage,'view':v,'softwareWallSeconds':time.monotonic()-t,'exactRange':p.evaluate('act34Review.exactRangeAudit()'),'uploadedTextures':p.evaluate('''async ()=>{const {auditUploadedTextureHandles}=await import('/tools/act34-uploaded-texture-audit.js');const R=pudongReview;return auditUploadedTextureHandles(R.scene,R.renderer);}''')}
    assert row['exactRange']['fallbacks']==0
    if (station,mode) in by_view:
     bv=by_view[station,mode];assert v['worldEN']==bv['worldEN'],(v,bv)
     row['baselineSameGeometryCounter']={k:v[k]==bv[k] for k in ['triangles','calls']}
     if (a.baseline/f'{station}-{mode}.jpg').exists():row['baselineImage']=image_stats(f,a.baseline/f'{station}-{mode}.jpg')
    if stage=='full' and (a.out/f'{station}-{mode}-initial.jpg').exists():row['initialImage']=image_stats(f,a.out/f'{station}-{mode}-initial.jpg')
    out['frames'].append(row);save();print(station,mode,stage,v['triangles'],v['calls'],flush=True)
   if not a.native_only:
    for station,mode in views:shot('initial',station,mode)
   if not a.initial_only:
    out['resourceBeforeUpgrade']=p.evaluate('pudongReview.resourceBudgetAudit()')
    if expected_kind=='proxy':
     out['preparationGate']=p.evaluate("()=>{try{act34Review.select('ferryEast','dusk',.57);return false}catch(e){return String(e).includes('Full skyline detail is not yet ready')}}")
     assert out['preparationGate']
    assert p.evaluate('act34Review.prepareSkyline()');out['skylineAfter']=p.evaluate('act34Review.skylineAudit()')
    exp_source='original-glb' if expected_kind=='original' else 'original-glb-extract' if a.fault=='atlas' else 'separate-atlas'
    assert out['skylineAfter']['stage']['ready'] and out['skylineAfter']['stage']['source']==exp_source
    if expected_kind=='proxy':assert out['skylineAfter']['stage']['upgradeAudit']['status']=='retired'
    out['deckAfter']=p.evaluate("act34Review.modernDeckFloor('upper',4.42,3.8)");assert out['deckAfter']['valid']
    city_requests=[t for t in transfers if 'skyline-atlas-lod-2048.glb' in t['path'] or 'pudong-architectural-heroes-meshopt.glb' in t['path']]
    out['cityRequests']=city_requests
    if a.fault=='none':assert len(city_requests)==1 and 'skyline-atlas-lod-2048.glb' in city_requests[0]['path']
    out['resourceAfter']=p.evaluate('pudongReview.resourceBudgetAudit()')
    for key in ['meshObjects','uniqueGeometries','logicalTriangles','geometryBufferBytes']:assert out['resourceAfter'][key]==out['resourceBeforeUpgrade'][key]
    save();print('V43 FULL ATLAS READY',flush=True)
    if not a.native_only:
     for station,mode in views:shot('full',station,mode)
     if not a.one:shot('full','ferryEast','dusk',.57)
   assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()

