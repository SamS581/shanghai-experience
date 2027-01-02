#!/usr/bin/env python3
"""Actual full-scene root A/B only. Run after root assigns its one browser slot.
All source geometry and normal renderer visible. No FPS or final visual claim.
"""
from pathlib import Path
import argparse,base64,hashlib,http.server,functools,json,os,threading,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
DEFAULT_QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&approachPeople=v61&nearDensity=v65&farNativeLOD=v64&humanLook=v70&midLife=v70&distinctPeople=all&crowdTier=distal512&streetFlow=v79&expandedFlow=1&streetCanyon=review'
ap=argparse.ArgumentParser();ap.add_argument('--root',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);ap.add_argument('--view',choices=['start','mid','reveal','ferryEast'],default='start');ap.add_argument('--mood',choices=['day','dusk','night'],default='dusk');ap.add_argument('--candidate',choices=['empty','crop','crop-scissor'],default='crop-scissor');ap.add_argument('--size',type=int,nargs=2,default=(480,308));ap.add_argument('--proxy',action='store_true');ap.add_argument('--no-crowd',action='store_true');ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
if a.proxy and a.view=='ferryEast':raise ValueError('Ferry requires full staged skyline')
query=DEFAULT_QUERY+'&reflection89=review'
if a.no_crowd:query='&'.join(x for x in query.split('&') if x.split('=')[0] not in {'approachPeople','nearDensity','farNativeLOD','humanLook','midLife','distinctPeople','crowdTier','streetFlow','expandedFlow'})
views={'start':['nanjingStart',[78,4]],'mid':['nanjingMid',[195,4]],'reveal':['reveal',[95,6]],'ferryEast':['ferryEast',[80,5]]}
report={'scope':'all source geometry and renderer visible','view':a.view,'mood':a.mood,'size':a.size,'candidate':a.candidate,'proxy':a.proxy,'crowd':not a.no_crowd,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 p=a.out/'report.json.tmp';p.write_text(json.dumps(report,indent=2));os.replace(p,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=s.serve_forever,daemon=True).start();save();url=f'http://127.0.0.1:{s.server_port}'
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:report['errors'].append(str(x)));p.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:report['failed'].append(r.url));p.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((url,'data:','blob:')) else None)
  try:
   p.goto(f'{url}/act34-roam-v89-reflection-review.html?{query}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle');
   native=p.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),distinct:A.distinctPeopleAudit(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit()}}''');report['native']=native;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces']);assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed'];
   if not a.no_crowd:assert not native['distinct']['error'] and native['distinct']['review']['sourceModelCount']==32
   for k in ['retail','cream','warm','museum','ring','upholstery','roof']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   assert not report['errors'] and not report['failed'] and not report['external'];report['nativeQualified']=True;save();print('V89 reflection native qualified',flush=True)
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mood)
   p.evaluate('''(crowd)=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);if(crowd){A.setStreetLife(true);A.setDistinctPeople(true);}A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''',not a.no_crowd)
   if not a.proxy:assert p.evaluate('act34Review.prepareSkyline()')
   report['pin']=p.evaluate('act34Review.prepareReflectionV89()');save();assert set(report['pin']['profiles'])=={'waterV44','wetV56'}
   st,look=views[a.view];off=None;moving=None
   for name,mode in [('off','profile'),('on',a.candidate),('restore','profile')]:
    report['runningVariant']=name;save();begin=time.monotonic()
    row=p.evaluate('''([s,m,h,mode,crowd])=>{const A=act34Review;A.setReflectionV89(mode);A.resetExactRange();const view=A.select(s,m,.35,h);return {view,reflection:A.reflectionV89Audit(),range:A.exactRangeAudit(),sky:A.skylineAudit(),moving:crowd?{old:A.streetLifeSnapshot(),distinct:A.distinctPeopleSnapshot()}:null}}''',[st,a.mood,look,mode,not a.no_crowd]);assert abs(row['view']['eyeHeight']-1.65)<.002
    if moving is None:moving=row['moving']
    else:assert row['moving']==moving,'Source actors changed between matched poses'
    row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest();row['passTotals']={k:sum(x[k] for x in row['reflection']['passes']) for k in ['calls','triangles','unmeasuredDraws']}
    if off is None:off=np.asarray(Image.open(img).convert('RGB')).astype(np.int16)
    else:
     delta=np.abs(off-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'maxChannel':int(delta.max()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())}
    report['frames'].append(row);save();print('V89 reflection',name,row['view']['triangles'],row['view']['calls'],row['passTotals'],row.get('difference'),flush=True)
    assert row['reflection']['rendererAutoReset'] is False, 'Renderer info reset invalidates direct-pass comparison'
    assert row['passTotals']['unmeasuredDraws']==0
    assert not report['errors'] and not report['failed'] and not report['external']
   report['actualPairQualified']=all(x.get('difference',{}).get('exact',False) for x in report['frames'][1:]);report['runningVariant']=None;save()
   h,w=off.shape[:2];im=Image.new('RGB',(w*2,h+30),'#171b20');im.paste(Image.open(a.out/'off.png'),(0,30));im.paste(Image.open(a.out/'on.png'),(w,30));d=ImageDraw.Draw(im);d.text((6,7),'Exact source profile baseline',fill='white');d.text((w+6,7),a.candidate+' optional candidate',fill='white');im.save(a.out/'comparison.jpg',quality=96)
   assert report['actualPairQualified'],'Pixel parity failed; keep source default'
  finally:p.close()
  b.close()
finally:s.shutdown();save()
