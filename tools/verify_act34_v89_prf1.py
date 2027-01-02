"""PRF1 actual matched native west-local OFF / depth capture / ON / OFF.
Unrun until the parent grants an exclusive actual browser slot.
Run only in authorized browser slot, from exact V89 root after pinned adapter.
Native source bays ON in every frame. This is diagnostic, not final scene.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--face',choices=['peace','palace'],required=True)
ap.add_argument('--heading',type=float,default=None)
ap.add_argument('--view',choices=['mid','start','both'],default='mid')
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--size',type=int,nargs=2,default=(480,308))
ap.add_argument('--scope',choices=['all','local-west'],default='local-west')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&streetFacadePRF1=review'
views={'mid':('nanjingMid',[287 if a.face=='peace' else 167,4]),'start':('nanjingStart',[58 if a.face=='peace' else 172,4])}
if a.heading is not None:
 for k in views:views[k][1][0]=a.heading
out={'face':a.face,'scope':a.scope,'scopeNote':'Preserve entire physical west heritage including opposite Palace, urban context, actual street/ground, sky and local lights; no river, east model or transient actors; wet reflector excluded from explicit capture only' if a.scope=='local-west' else 'Full root selected native scene; recursive water/mirror/transient roots excluded from explicit capture only; proxy skyline held constant','mode':a.mode,'size':a.size,'requestedViews':['mid','start'] if a.view=='both' else [a.view],'errors':[],'failed':[],'external':[],'views':{},'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-prf1.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
   n=p.evaluate("""()=>{const A=act34Review;return {nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),hotel:A.nanjingHotelAudit(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),planar:A.streetFacadePRF1Audit()}}""")
   out['native']=n;save()
   assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed']
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in n['hotel']['targetFaces'])
   for k in ['retail','cream','warm','planar']:assert n[k]['requested'] and not n[k]['error'], (k,n[k])
   assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   prep=p.evaluate("""()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);return {retail:A.peaceRetailAudit(),bake:A.palaceBakeAudit(),planar:A.streetFacadePRF1Audit()}}""")
   assert prep['retail']['review']['removedSourceTriangles']==3648 and prep['retail']['review']['retainedSourceTriangles']==41882 and prep['retail']['review']['enabled'];out['prep']=prep
   if a.scope=='local-west':
    v=p.evaluate('act34Review.setStreetFacadePRF1Scope(true)');assert v['active'] and v['westSourcePresent'] and v['oppositePalaceGeometry'] and v['actualPaving'];out['initialVisibility']=v;save()
   for key in out['requestedViews']:
    station,look=views[key];here={'station':station,'heading':look[0],'pitch':look[1],'frames':[]};out['views'][key]=here
    out['runningView']=key;save()
    for name in ['off','on','restore']:
     out['runningVariant']=name;save()
     if name=='on':
      begin=time.monotonic();here['prepare']=p.evaluate('act34Review.prepareStreetFacadePRF1()');here['capture']=p.evaluate('face=>act34Review.captureStreetFacadePRF1(face)',a.face);here['captureWallSeconds']=time.monotonic()-begin;save()
      assert here['capture']['ok'],here['capture']
      assert here['capture']['faces'][a.face]['cached']['mode']==a.mode
      assert here['capture']['livePasses']==0
      p.evaluate('face=>act34Review.setStreetFacadePRF1(face,true)',a.face)
     elif name=='restore':
      v=p.evaluate('face=>act34Review.setStreetFacadePRF1(face,false)',a.face);assert v['faces'][a.face]['restored'],v
     begin=time.monotonic()
     row=p.evaluate("""([station,mode,look])=>{const A=act34Review;A.resetExactRange();const view=A.select(station,mode,.35,look);return {view,retail:A.peaceRetailAudit(),planar:A.streetFacadePRF1Audit(),scope:A.streetFacadePRF1ScopeAudit(),sky:A.skylineAudit()}}""",[station,a.mode,look])
     row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});assert abs(row['view']['eyeHeight']-1.65)<.002 and row['retail']['review']['enabled']
     assert row['scope']['westSourcePresent'] and row['scope']['oppositePalaceGeometry'] and row['scope']['actualPaving']
     if name=='on':
      here['onBeforeAssertions']=row;save()
      assert row['planar']['review']['faces'][a.face]['enabled'] and row['planar']['review']['faces'][a.face]['primaryPoseQualified']>0,row['planar']
     if name=='restore':assert row['planar']['review']['faces'][a.face]['restored']
     img=a.out/(key+'-'+name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
     if name!='off':
      d=np.abs(np.asarray(Image.open(a.out/(key+'-off.png')).convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())}
      if name=='restore':assert row['difference']['exact'],row['difference']
     here['frames'].append(row);save();print('PRF1',key,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    p.evaluate('act34Review.disposeStreetFacadePRF1()')
    here['actualPairQualified']=True;save()
   if a.scope=='local-west':out['restoredVisibility']=p.evaluate('act34Review.setStreetFacadePRF1Scope(false)')
   out['runningView']=None;out['runningVariant']=None;out['actualQualified']=True;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
