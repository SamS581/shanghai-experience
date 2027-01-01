"""Frozen V36 HR2B source, one isolated scoped page at a time.
Run V17 then V18 separately, never loading both populations on one page. No
browser until root grants slot. Optional relative source HDR is actor-only;
not a measured local environment. WebP or KTX2 candidate explicitly labeled.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,threading,http.server,json,base64,time,os,math
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--variant',choices=['v17','v18'],required=True);ap.add_argument('--codec',choices=['webp','trial','ktx2'],default='webp');ap.add_argument('--ibl',choices=['off','relative'],default='off');ap.add_argument('--wardrobe',choices=['original','tee'],default='original');ap.add_argument('--native-only',action='store_true');ap.add_argument('--one',action='store_true');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1'+f'&approachPeople={a.variant}&crowdcodec={a.codec}&crowdibl={a.ibl}&crowdwardrobe={a.wardrobe}'
out={'scope':'actual V36 HR2B west-only equal poses, not whole-city proof','variant':a.variant,'codec':a.codec,'ibl':a.ibl,'wardrobe':a.wardrobe,'frames':[],'errors':[],'failed':[],'external':[],'nativeOnly':a.native_only}
def save():(a.out/'report.json').write_text(json.dumps(out,indent=2))
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410});p.set_default_timeout(120000)
  p.on('pageerror',lambda x:(out['errors'].append(str(x)),print('ERROR',x,flush=True)));p.on('console',lambda x:(out['errors'].append(x.text),print('ERR',x.text[:1000],flush=True)) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/heritage-v18-v36-preview.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=120000);p.wait_for_load_state('networkidle');out['native']=p.evaluate('act34Review.approachCrowdAudit()');out['nanjing']=p.evaluate('act34Review.nanjingAudit()');out['hotel']=p.evaluate('act34Review.hr2bAudit()');out['textureShare']=p.evaluate('act34Review.textureShareAudit()');assert out['native']['valid'] and not out['nanjing']['fail'] and out['hotel']['enabled'] and not out['textureShare']['error'];save();print('NATIVE HN1',out['native'],flush=True)
   out['poses']=[p.evaluate("t=>act34Review.approachCrowdMotion('nanjingMid',t)",t) for t in (0,2)];a0,a1=out['poses'];out['motion']=[{'id':x['id'],'clip':x['source'],'stepM':math.hypot(x['e']-y['e'],x['s']-y['s']),'foot0M':x['actualFootY']-x['y'],'foot1M':y['actualFootY']-y['y']} for x,y in zip(a0,a1)];
   assert all(abs(x['foot0M']-.006)<.018 and abs(x['foot1M']-.006)<.018 for x in out['motion'] if a0[x['id']]['visible'] and a1[x['id']]['visible']);assert all(x['stepM']<1e-6 for x in out['motion'] if x['clip']!='Walk')
   if a.variant=='v17':assert all(abs(x['stepM']-(2.08 if x['id']<8 else 2.24))<1e-6 for x in out['motion'] if x['clip']=='Walk')
   else:
    for x,y,m in zip(a0,a1,out['motion']):
     if x['source']!='Walk':continue
     travel=y['travelDistanceM']-x['travelDistanceM'];m['exactTravelM']=travel;m['sourceClipExpectedT2']=(y['sourcePhaseS']+y['travelDistanceM']/(y['sourceSpeedMps']*y['scale']))%y['clipDurationS'];assert 1.8<travel<2.5 and abs(travel-m['stepM'])<1e-6 and abs(m['sourceClipExpectedT2']-y['clipTime'])<1e-6
   save();print('MOTION PASS',flush=True);assert not out['errors'] and not out['failed'] and not out['external']
   if not a.native_only:
    out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','optional anonymous HN1 animated pedestrians V17','optional anonymous HN1 source-wardrobe pedestrians V18'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""")
    for station in (('nanjingStart',) if a.one else ('nanjingStart','nanjingMid')):
     t=time.monotonic();v=p.evaluate("station=>({view:act34Review.approachCrowdSelect(station,0),crowd:act34Review.approachCrowdAudit()})",station);v['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()');v['softwareWallSeconds']=time.monotonic()-t;out['frames'].append(v);save();assert abs(v['view']['eyeHeight']-1.65)<.002
     (a.out/f'{station}-{a.variant}.jpg').write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.96).split(',')[1]")));print(station,v['view']['triangles'],v['view']['calls'],flush=True);assert not out['errors'] and not out['failed'] and not out['external']
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
