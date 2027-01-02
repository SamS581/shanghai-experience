"""Actual optional NSF1 matched native West local / full A/B and exact restore.
Parent-authorized browser slot only; do not infer real hardware FPS.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--view',choices=['start','mid','both'],default='mid')
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--pitch',type=float,default=None)
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
ap.add_argument('--scope',choices=['all','local-west'],default='local-west')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&stoneFinish=review'
views={'start':('nanjingStart',[78,4]),'mid':('nanjingMid',[195,-15])}
out={'scope':a.scope,'scopeNote':'Entire native west heritage/Palace, mapped context, exact paving, shared wet reflector, sky/lights retained. East/ferry/transient actors outside bounded comparison' if a.scope=='local-west' else 'Actual all-scene constant geometry and staged skyline','mode':a.mode,'size':a.size,'requestedViews':['start','mid'] if a.view=='both' else [a.view],'errors':[],'failed':[],'external':[],'views':{},'visualSelected':False}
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
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-nanjing-stone.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
   native=p.evaluate("""()=>{const A=act34Review;return {nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),hotel:A.nanjingHotelAudit(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),stone:A.stoneFinishAudit()}}""")
   out['native']=native;save()
   assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed']
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces'])
   for k in ['retail','cream','warm','stone']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   assert native['stone']['review'] is None  # source V56 not selected until prep
   assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   prep=p.evaluate("""()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.prepareStoneFinish();return {retail:A.peaceRetailAudit(),bake:A.palaceBakeAudit(),stone:A.stoneFinishAudit()}}""")
   assert prep['retail']['review']['enabled'] and not prep['stone']['review']['active'] and prep['stone']['review']['selectedSource']=='v56' and prep['stone']['review']['sourceV56FinishPreserved'];assert prep['stone']['review']['sourceTriangles']==5760 and prep['stone']['review']['sourcePaverGeometryUnchanged'];out['prep']=prep
   if a.scope=='local-west':
    v=p.evaluate('act34Review.setStoneScope(true)');assert v['active'] and v['sourceWest'];out['initialVisibility']=v;save()
   for k in out['requestedViews']:
    station,look=views[k];look=list(look)
    if a.pitch is not None:look[1]=a.pitch
    here={'station':station,'heading':look[0],'pitch':look[1],'frames':[]};out['views'][k]=here;out['runningView']=k;save()
    for name,on in [('off',False),('on',True),('restore',False)]:
     out['runningVariant']=name;save();begin=time.monotonic()
     row=p.evaluate("""([station,mode,look,on])=>{const A=act34Review;A.setStoneFinish(on);A.resetExactRange();const view=A.select(station,mode,.35,look);return {view,stone:A.stoneFinishAudit(),retail:A.peaceRetailAudit(),scope:A.stoneScopeAudit(),reflection:A.nanjingReflection35Audit(),sky:A.skylineAudit()}}""",[station,a.mode,look,on])
     row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});here['preAssertions']=row;save()
     assert abs(row['view']['eyeHeight']-1.65)<.002 and row['retail']['review']['enabled']
     assert row['scope']['sourceWest'] and row['scope']['sharedMirrorVisible']
     r=row['stone']['review'];assert r['active']==on and r['sourcePaverGeometryUnchanged'] and r['sourceMaterialUnchanged'] and r['oneReflectionTarget'] and r['sourceStripePreserved']
     assert r['sourceScanShared']==on and r['sourceTileLUTShared']==on
     assert row['reflection']['inside'] and row['reflection']['geometryUnchanged'] and row['reflection']['sharedReflector']
     if name!='off':assert row['view']['triangles']==here['frames'][0]['view']['triangles'] and row['view']['calls']==here['frames'][0]['view']['calls']
     img=a.out/(k+'-'+name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
     if name!='off':
      d=np.abs(np.asarray(Image.open(a.out/(k+'-off.png')).convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())}
      if name=='restore':assert row['difference']['exact'],row['difference']
     here['frames'].append(row);save();print('NSF1',k,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    here['actualPairQualified']=True;save()
   if a.scope=='local-west':out['restoredVisibility']=p.evaluate('act34Review.setStoneScope(false)')
   out['runningView']=None;out['runningVariant']=None;out['actualQualified']=True;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
