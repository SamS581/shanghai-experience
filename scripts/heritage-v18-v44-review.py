"""One isolated V44 browser for reversible cone off/on parity or optional source group test.
Do not launch without root grant. No crowd default activation; no source changes.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,threading,http.server,json,base64,time,os,math,hashlib
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--groups',choices=['original','source'],default='original');ap.add_argument('--codec',choices=['ktx2','webp'],default='ktx2');ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid');ap.add_argument('--full',action='store_true');ap.add_argument('--native-only',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='rangeCull=v1&bankChunks=v1&hdrStream=v1&frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1'+f'&approachPeople=v18&crowdcodec={a.codec}&crowdgroups={a.groups}&crowdcull=off'
out={'scope':'full V44' if a.full else 'actual V44 west-only scoped with retained wet mirror; not whole scene','groups':a.groups,'codec':a.codec,'rootEntrySHA256':hashlib.sha256(Path('act34-roam-v44-stream-cull.js').read_bytes()).hexdigest(),'rootCompiledSHA256':hashlib.sha256(Path('staged-dist/act34-roam-v44-stream-cull.js').read_bytes()).hexdigest(),'adapterCompiledSHA256':hashlib.sha256(Path('staged-dist/heritage-v18-v44-preview.js').read_bytes()).hexdigest(),'frames':[],'errors':[],'failed':[],'external':[]}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
def image_stats(x,y):
 x=np.asarray(Image.open(x).convert('RGBA')).astype(np.int16);y=np.asarray(Image.open(y).convert('RGBA')).astype(np.int16);d=np.abs(x-y);return {'exact':bool(np.array_equal(x,y)),'meanAbsoluteChannel255':float(d.mean()),'pixelsMaxChannelAbove8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(120000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)));p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/heritage-v18-v44-preview.html?{q}',wait_until='domcontentloaded')
   try:p.wait_for_function('!!window.act34Review',timeout=120000)
   except Exception:out['bootTrace']=p.evaluate('window.act34BootTrace??[]');out['pendingMaterials']=p.evaluate('window.act34PendingMaterials?.()??null');save();raise
   p.wait_for_load_state('networkidle');out['native']=p.evaluate('act34Review.approachCrowdAudit()');out['nanjing']=p.evaluate('act34Review.nanjingAudit()');out['hotel']=p.evaluate('act34Review.hr2bAudit()');out['rootRange']=p.evaluate('act34Review.exactRangeAudit()');out['rootBank']=p.evaluate('act34Review.bankChunksAudit()');out['rootHdr']=p.evaluate('act34Review.deferredHdrAudit()');out['rootTexture']=p.evaluate('act34Review.textureShareAudit()');out['nativeWire']=p.evaluate('act34Review.wireTextureAudit()');assert out['native']['valid'] and not out['nanjing']['fail'] and out['hotel']['enabled'] and not out['rootTexture']['error'] and not out['nativeWire']['error'];assert out['native']['sourceModels']==12 and out['native']['actors']==(12 if a.groups=='source' else 22);assert out['native']['twinPairs']==(0 if a.groups=='source' else 10);assert out['rootHdr']['loaded']==['dusk'];save();print('V44 CROWD NATIVE PASS',out['native'],flush=True)
   out['poses']=[p.evaluate("t=>act34Review.approachCrowdMotion('nanjingMid',t)",t) for t in (0,2)];a0,a1=out['poses'];out['motion']=[{'id':x['id'],'clip':x['source'],'stepM':math.hypot(x['e']-y['e'],x['s']-y['s']),'foot0M':x['actualFootY']-x['y'],'foot1M':y['actualFootY']-y['y']} for x,y in zip(a0,a1)];assert all(abs(x['foot0M']-.006)<.018 and abs(x['foot1M']-.006)<.018 for x in out['motion'] if a0[x['id']]['visible'] and a1[x['id']]['visible']);assert all(x['stepM']<1e-6 for x in out['motion'] if x['clip']!='Walk')
   for x,y,m in zip(a0,a1,out['motion']):
    if x['source']!='Walk':continue
    travel=y['travelDistanceM']-x['travelDistanceM'];m['exactTravelM']=travel;m['sourceClipExpectedT2']=(y['sourcePhaseS']+y['travelDistanceM']/(y['sourceSpeedMps']*y['scale']))%y['clipDurationS'];assert 1.8<travel<2.5 and abs(travel-m['stepM'])<1e-6 and abs(m['sourceClipExpectedT2']-y['clipTime'])<1e-6
   save();print('V44 SOURCE MOTION PASS',flush=True);assert not out['errors'] and not out['failed'] and not out['external']
   if not a.native_only:
    if not a.full:out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','optional anonymous HN1 source-wardrobe pedestrians V18'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""")
    # Freeze source time, re-render baseline off, candidate on, same-state
    # baseline off again. The same wet mirror remains enabled in all three.
    for name,on in [('off',False),('cone',True),('offRepeat',False)]:
     p.evaluate('on=>act34Review.setApproachCrowdCull(on)',on)
     t=time.monotonic();v=p.evaluate("station=>({view:act34Review.approachCrowdSelect(station,0),crowd:act34Review.approachCrowdAudit()})",a.station);v['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()');v['softwareWallSeconds']=time.monotonic()-t;v['name']=name;out['frames'].append(v);save();assert abs(v['view']['eyeHeight']-1.65)<.002
     (a.out/f'{name}.png').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));print(name,v['view']['triangles'],v['view']['calls'],v['crowd']['visibleActors'],flush=True);assert not out['errors'] and not out['failed'] and not out['external']
    out['candidateParity']=image_stats(a.out/'off.png',a.out/'cone.png');out['baselineRepeatParity']=image_stats(a.out/'off.png',a.out/'offRepeat.png');out['selectedForParity']=out['candidateParity']['exact'] and out['baselineRepeatParity']['exact'] and out['frames'][1]['crowd']['spatiallyCulled']>0
    save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
