"""Fresh separate browser roots, exact source geometry comparison at the same camera.
Both use the exact V79 metric source and PCW1 warm correction; only engineering V80 actual lightmap toggles.
Compare native day to isolate geometry; dusk is a separate optional comparison.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
import numpy as np
from PIL import Image
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid')
ap.add_argument('--heading',type=float,default=195)
ap.add_argument('--pitch',type=float,default=4)
ap.add_argument('--size',type=int,nargs=2,default=(480,308))
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--variant',choices=['native','candidate','both'],default='both')
ap.add_argument('--hero-local',action='store_true',help='Explicit isolated heritage/sky/lighting review only; not full integrated rendering.')
ap.add_argument('--proxy',action='store_true',help='Use matched staged skyline proxy only, no full atlas upgrade.')
ap.add_argument('--enhance-baseline',action='store_true',help='Dusk only: baseline V72/V75 prior lit apertures; geometry-only comparison leaves both off.')
ap.add_argument('--compensation',type=float,default=.50);ap.add_argument('--gain',type=float,default=18.);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review'
if a.enhance_baseline and a.mode=='day':raise ValueError('baseline lighting option only for dusk/night')
out={'scope':'actual hero-local native heritage lighting/sky, no full-scene reflection' if a.hero_local else 'same exact engineering geometry; same engineering geometry and metric source; V80 new exact illumination only','station':a.station,'heading':a.heading,'pitch':a.pitch,'mode':a.mode,'size':a.size,'daylightCompensation':a.compensation,'gain':a.gain,'sameSkylineProxy':a.proxy,'enhanceBaseline':a.enhance_baseline,'frames':[],'errors':[],'failed':[],'external':[],'nativeQualified':False,'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  variants=['native','candidate'] if a.variant=='both' else [a.variant]
  for name in variants:
   candidate=name=='candidate';out['runningVariant']=name;save()
   p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
   requested=[]
   p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
   p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
   p.on('request',lambda r:requested.append(r.url));p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
   try:
    begin=time.monotonic();url=f'http://127.0.0.1:{s.server_port}/act34-roam-v85-survey-denoised.html?{q}'+ '&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review'
    p.goto(url,wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
    n=p.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),hr2:A.hr2bAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),retail61:A.no61RetailAudit(),terminus:A.terminusLODAudit(),inlandLOD:A.inlandLODAudit()}}''')
    h=next(x for x in n['hotel']['targetFaces'] if x['kind']=='palace');assert h.get('engineeringSurveyV76')
    assert h['retail']==6 and h['upperBays']==14
    assert h['westArches']==5 and h['centralFlankArches']==2 and abs(h['actualPortalX']-36.0467103574)<1e-5
    assert n['hr2']['enabled'] and n['hr2']['cornerPC1Core']['applied']
    assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed']
    assert n['retail61']['requested'] and not n['retail61']['error'] and n['terminus']['verified'] and n['inlandLOD']['verified']
    assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;out['lastNative']=n;save()
    if not a.proxy:assert p.evaluate('act34Review.prepareSkyline()')
    p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
    row=p.evaluate('''([s,m,look,enhance,hero,candidate,comp,gain])=>{const A=act34Review;A.setFinish56(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(comp);A.setSurveyWarm(true);A.setPalaceGain(gain);A.setPalaceBake(candidate);A.setContinuationReflection(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setNo61Retail(true);A.setJialing(true);A.setTerminusContext(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setInland(true);A.setInlandLOD(true);if(enhance){A.setPalaceTransom(true);A.setPalaceDisplay(true);}if(hero){const scene=pudongReview.scene;for(const o of scene.children){const keep=o.isLight||o.name==='heritage-geometry'||o.name==='infinite world-direction sky background'||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;}}A.resetExactRange();const view=A.select(s,m,.35,look);return {view,hotel:A.nanjingHotelAudit(),range:A.exactRangeAudit(),sky:A.skylineAudit(),bake:A.palaceBakeAudit(),warm:A.surveyWarmAudit(),cream:A.surveyCreamAudit(),brick:A.palaceBrickAudit()}}''',[a.station,a.mode,[a.heading,a.pitch],False,a.hero_local,candidate,a.compensation,a.gain])
    row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin})
    assert abs(row['view']['eyeHeight']-1.65)<.002 and row['cream']['review']['enabled'] and row['brick']['enabled'] and row['warm']['requested'] and not row['warm']['error'] and row['warm']['review']['enabled'] and row['bake']['enabled']==candidate and row['bake']['sourceTriangles']==93136
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest();out['frames'].append(row);save()
    print('V85 FRAME',name,row['view']['triangles'],row['view']['calls'],flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   finally:p.close()
  b.close()
 if len(out['frames'])==2:
  x=np.array(Image.open(a.out/'native.png').convert('RGB')).astype(np.int16);y=np.array(Image.open(a.out/'candidate.png').convert('RGB')).astype(np.int16);d=np.abs(x-y)
  assert out['frames'][0]['view']['camera']==out['frames'][1]['view']['camera']
  out['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())};out['actualPairQualified']=True
 else:out['actualSingleQualified']=True
 out['runningVariant']=None;save()
finally:s.shutdown();save()
