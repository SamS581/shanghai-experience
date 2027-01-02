"""Representative ACT34 source-backed integrated visual review, all geometry visible.
No claim of hardware FPS, final visual selection, or exact reference photo camera.
V89 keeps all candidates optional. Inspect the actual frames before any promotion.
"""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,time
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--views',nargs='+',choices=['start','mid','reveal','ferryEast','ferryWest','cabin','night'],default=['start','mid','reveal','ferryEast']);ap.add_argument('--canyon',action='store_true',help='Optional prior wall-only radiance candidate');ap.add_argument('--proxy',action='store_true',help='Staged skyline only; no ferry views');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&approachPeople=v61&nearDensity=v65&farNativeLOD=v64&humanLook=v70&midLife=v70&distinctPeople=all&crowdTier=distal512&streetFlow=v79&expandedFlow=1&streetCanyon=review'
if a.proxy and any(v in a.views for v in ['ferryEast','ferryWest','cabin','night']):raise ValueError('Ferry views require exact skyline upgrade')
views={'start':['nanjingStart','dusk',[78,4]],'mid':['nanjingMid','dusk',[195,4]],'reveal':['reveal','dusk',[95,6]],'ferryEast':['ferryEast','dusk',[80,5]],'ferryWest':['ferryWest','dusk',[270,5]],'night':['ferryEast','night',[80,5]]}
report={'scope':'all source geometry and normal renderer visible','size':a.size,'requestedViews':a.views,'skylineProxy':a.proxy,'optionalWallCanyon':a.canyon,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 p=a.out/'report.json.tmp';p.write_text(json.dumps(report,indent=2));os.replace(p,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:report['errors'].append(str(x)));p.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:report['failed'].append(r.url));p.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-ferry-cabin.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle');
   native=p.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),distinct:A.distinctPeopleAudit(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit()}}''');report['native']=native;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces']);assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed'];assert not native['distinct']['error'] and native['distinct']['review']['sourceModelCount']==32
   for k in ['retail','cream','warm','museum','ring','upholstery','roof']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   assert not report['errors'] and not report['failed'] and not report['external'];report['nativeQualified']=True;save();print('V89 integrated native qualified',flush=True)
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)','dusk')
   prep=p.evaluate('''(ucf)=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setStreetLife(true);A.setDistinctPeople(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);if(ucf){A.prepareStreetCanyon(1.1,.5,0);A.setStreetCanyon(true);}return {bake:A.palaceBakeAudit(),retail:A.peaceRetailAudit(),distinct:A.distinctPeopleAudit(),museum:A.ferryMuseumAudit(),canyon:A.streetCanyonAudit(),roof:A.ferrySkylightAudit(),warm:A.surveyWarmAudit()}}''',a.canyon);report['prep']=prep;save()
   if not a.proxy:
    report['skylineReady']=p.evaluate('act34Review.prepareSkyline()');save();assert report['skylineReady']
   for name in a.views:
    report['runningView']=name;save();begin=time.monotonic()
    if name=='cabin':
     row=p.evaluate('''()=>{const A=act34Review;const view=A.inspectFerryMuseum({level:'upper',x:0,z:-2,progress:.35,mode:'dusk',target:[0,4],pitch:21});return {view,sky:A.skylineAudit(),retail:A.peaceRetailAudit(),crowd:A.distinctPeopleAudit()}}''');assert abs(row['view']['actualEyeHeight']-1.65)<.002
    else:
     st,mode,look=views[name];p.evaluate('m=>act34Review.prepareAppearanceMode(m)',mode)
     row=p.evaluate('''([s,m,h])=>{const A=act34Review;A.resetExactRange();const view=A.select(s,m,.35,h);return {view,sky:A.skylineAudit(),range:A.exactRangeAudit(),retail:A.peaceRetailAudit(),crowd:A.distinctPeopleAudit(),bake:A.palaceBakeAudit(),wire:A.wireTextureAudit()}}''',[st,mode,look]);assert abs(row['view']['eyeHeight']-1.65)<.002
    row.update({'name':name,'softwareWallSeconds':time.monotonic()-begin});img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest();report['frames'].append(row);save();print('V89 integrated',name,row['view']['triangles'],row['view']['calls'],round(row['softwareWallSeconds'],2),flush=True);assert not report['errors'] and not report['failed'] and not report['external']
   report['runningView']=None;report['actualQualified']=True;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
