"""One isolated V47 candidate page, source pose gates then frozen A/B.
Do not start until root assigns the exclusive browser slot. No default changes.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,threading,http.server,json,base64,time,os,math,hashlib
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--codec',choices=['ktx2','webp'],default='webp')
ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid')
ap.add_argument('--scope',choices=['full','west'],default='full')
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--time',type=float,default=0)
ap.add_argument('--native-only',action='store_true')
ap.add_argument('--cone-proof',action='store_true')
ap.add_argument('--restore-frame',action='store_true')
ap.add_argument('--width',type=int,default=640)
ap.add_argument('--height',type=int,default=410)
ap.add_argument('--shared-ibl',action='store_true')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='lighting45=review&rangeCull=v1&bankChunks=v1&hdrStream=v1&frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1'+f'&approachPeople=v19&crowdcodec={a.codec}&crowdcull=off'+('&crowdibl=shared' if a.shared_ibl else '')
out={'scope':a.scope,'note':'West-only visibility scope is not whole root render; full scope retains all native scene groups. No arbitrary default selection.','codec':a.codec,'rootEntrySHA256':hashlib.sha256(Path('act34-roam-v47-wet-film.js').read_bytes()).hexdigest(),'adapterCompiledSHA256':hashlib.sha256(Path('staged-dist/act34-roam-v47-crowd-v19.js').read_bytes()).hexdigest(),'frames':[],'errors':[],'failed':[],'external':[]}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(x-y);return {'exact':bool(np.array_equal(x,y)),'meanAbsoluteChannel255':float(d.mean()),'pixelsMaxChannelAbove8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.width,'height':a.height});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)))
  p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v47-crowd-v19.html?{q}',wait_until='domcontentloaded')
   try:p.wait_for_function('!!window.act34Review',timeout=180000)
   except Exception:out['bootTrace']=p.evaluate('window.act34BootTrace??[]');out['pendingMaterials']=p.evaluate('window.act34PendingMaterials?.()??null');save();raise
   p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('act34Review.approachCrowd19Audit()')
   for k,x in [('connector','auditConnectorNative'),('terminal','auditTerminalIntegration'),('nanjing','nanjingAudit'),('hotel','hr2bAudit'),('textureShare','textureShareAudit'),('wireTexture','wireTextureAudit')]:out[k]=p.evaluate(f'act34Review.{x}()')
   assert out['native']['valid'] and out['native']['enabled'] and out['native']['sourceModels']==12 and out['native']['actors']==12 and len(out['native']['verifiedAssets'])==12
   assert out['native']['sideBySide'] and not out['connector']['failed'] and not out['terminal']['failed'] and not out['nanjing']['fail']
   assert out['hotel']['enabled'] and not out['textureShare']['error'] and not out['wireTexture']['error']
   save();print('V19 ACTUAL NATIVE SOURCE GATE PASS',out['native']['supportSamples'],flush=True)
   out['poses']=[p.evaluate('t=>act34Review.approachCrowd19Motion(t)',t) for t in (0,2,7.3,96.7)]
   for poses in out['poses']:
    for v in poses:
     assert abs(v['actualFootY']-v['y']-.006)<.018
     if v['source']=='Walk':
      d=abs((v['sourcePhaseS']+v['travelDistanceM']/(v['sourceSpeedMps']*v['scale']))%v['clipDurationS']-v['clipTime']);assert d<1e-6 or abs(d-v['clipDurationS'])<1e-6
   assert not out['errors'] and not out['failed'] and not out['external'];save()
   if not a.native_only:
    if a.scope=='west':
     out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','optional source-unique side-by-side Nanjing companion groups V19'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""")
    else:
     assert p.evaluate('act34Review.prepareSkyline()')
     out['skyline']=p.evaluate('act34Review.skylineAudit()')
    p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
    frames=[('baseline',False,False),('crowd',True,False)]
    if a.cone_proof:frames.extend([('cone',True,True),('crowdRepeat',True,False)])
    if a.restore_frame:frames.append(('baselineRepeat',False,False))
    for name,on,cull in frames:
     p.evaluate('args=>{act34Review.setApproachCrowd19Visible(args[0]);act34Review.setApproachCrowd19Cull(args[1]);}',[on,cull])
     t=time.monotonic();v=p.evaluate("([station,time,mode])=>({view:act34Review.approachCrowd19Select(station,time,null,mode),crowd:act34Review.approachCrowd19Audit()})",[a.station,a.time,a.mode]);v['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()');v['softwareWallSeconds']=time.monotonic()-t;v['name']=name;out['frames'].append(v);save();assert abs(v['view']['eyeHeight']-1.65)<.002
     (a.out/f'{name}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     print(name,v['view']['triangles'],v['view']['calls'],v['crowd']['visibleActors'],flush=True);assert not out['errors'] and not out['failed'] and not out['external']
    out['candidateDifference']=image_stats(a.out/'baseline.png',a.out/'crowd.png')
    if a.cone_proof:
     out['coneParity']=image_stats(a.out/'crowd.png',a.out/'cone.png');out['crowdRepeatParity']=image_stats(a.out/'crowd.png',a.out/'crowdRepeat.png')
    if a.restore_frame:out['baselineRepeatParity']=image_stats(a.out/'baseline.png',a.out/'baselineRepeat.png')
    save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
