"""V96 combined actual source-native architecture geometry daylight review.
Optional, no production defaults; do not use for hardware FPS claims.
"""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True);ap.add_argument('--views',nargs='+',choices=['palace','peace'],default=['palace','peace'])
ap.add_argument('--size',type=int,nargs=2,default=(680,460));ap.add_argument('--mode',choices=['day'],default='day');ap.add_argument('--joint-only',action='store_true')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&stoneFinish=review&peaceLowerRelief=review&palaceLowerV94=review&palaceCeramicFascia=review&palaceHeroBay=review'
views={'palace':('nanjingMid',[195,4]),'peace':('nanjingMid',[287,14])}
report={'scope':'actual native west-local fixed eye-height source scene, day; PHB1 geometry unbaked, lower arch structural correction / no artificial night glow; no production or full scene claim','size':a.size,'mode':a.mode,'requestedViews':a.views,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 t=a.out/'report.tmp';t.write_text(json.dumps(report,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  page=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});page.set_default_timeout(240000)
  page.on('pageerror',lambda x:report['errors'].append(str(x)));page.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);page.on('requestfailed',lambda r:report['failed'].append(r.url));page.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);page.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   page.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v96-architecture-lab.html?{QUERY}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle')
   native=page.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),retail:A.peaceRetailAudit(),lower:A.palaceLowerV94Audit(),hero:A.phb1Audit(),pcf:A.pcf1Audit()}}''')
   report['native']=native;save()
   assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed']
   assert native['retail']['requested'] and not native['retail']['error']
   assert native['lower']['requested'] and not native['lower']['error'] and native['hero']['requested'] and not native['hero']['error'] and native['pcf']['requested']
   assert not report['errors'] and not report['failed'] and not report['external']
   page.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   report['prep']=page.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);return {hotel:A.nanjingHotelAudit(),retail:A.peaceRetailAudit()}}''');save()
   report['prepared']=page.evaluate('act34Review.preparePeaceLowerReliefReview()');save()
   report['heroPrepared']=page.evaluate('''async()=>{const A=act34Review;A.setPCF1(true);return await A.preparePHB1();}''');save();assert report['heroPrepared']['newGeometryUnbaked'] and report['heroPrepared']['enabled'] is False
   assert report['prepared']['relief']['active'] is False and report['prepared']['granite']['active'] is False
   scope=page.evaluate('act34Review.setStoneScope(true)');assert scope['sourceWest'];report['scope']=scope;save()
   for v in a.views:
    station,look=views[v];base=None
    variants=[('off',False),('joint',True),('restore',False)]
    for name,on in variants:
     report['runningVariant']=[v,name];save();start=time.monotonic()
     row=page.evaluate('''([s,m,h,on])=>{const A=act34Review;A.setPeaceLowerReliefReview(on,on);A.setPHB1(on);A.setPalaceLowerV94(on);A.resetExactRange();const view=A.select(s,m,.35,h);return {view,review:A.peaceLowerReliefAudit(),hero:A.phb1Audit(),lower:A.palaceLowerV94Audit(),pcf:A.pcf1Audit(),scope:A.stoneScopeAudit()}}''',[station,a.mode,look,on])
     assert abs(row['view']['eyeHeight']-1.65)<.002
     assert row['review']['relief']['active']==on and row['review']['granite']['active']==on and row['hero']['review']['enabled']==on and row['hero']['review']['newGeometryUnbaked'] and row['lower']['review']['enabled']==on and row['pcf']['review']['enabled'] and row['scope']['sourceWest']
     f=a.out/f'{v}-{name}.png';f.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     row.update({'name':v,'variant':name,'softwareWallSeconds':time.monotonic()-start,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
     pix=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
     if name=='off':base=pix
     else:
      delta=np.abs(pix-base);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())}
     report['frames'].append(row);save();print('V96 architecture',v,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not report['errors'] and not report['failed'] and not report['external']
     if name=='restore':assert row['difference']['exact'],'Original source restore failed'
    w,h=a.size;im=Image.new('RGB',(2*w,h+35),'#181c24');im.paste(Image.open(a.out/f'{v}-off.png'),(0,35));im.paste(Image.open(a.out/f'{v}-joint.png'),(w,35));dd=ImageDraw.Draw(im);dd.text((8,8),'Native source review baseline',fill='white');dd.text((w+8,8),'Actual source geometry combined, daylight',fill='white');im.save(a.out/f'{v}-comparison.jpg',quality=95)
   page.evaluate('''()=>{const A=act34Review;A.disposePHB1();A.setStoneScope(false);}''');report['runningVariant']=None;report['actualQualified']=True;save()
  finally:page.close()
  b.close()
finally:s.shutdown();save()
