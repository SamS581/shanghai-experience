"""Root-owned actual browser A/B, optional FDT1 source-pinned facade day visibility.
Never run concurrently with root exclusive browser. This script itself is not a render proof."""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,time,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);ap.add_argument('--views',choices=['palace','peace'],nargs='+',default=['peace']);ap.add_argument('--mode',choices=['day','dusk','night'],default='day');ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--variants',choices=['direct','sky','joint'],nargs='+',default=['direct','sky','joint']);ap.add_argument('--full',action='store_true');ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&ferryCabin=review&palaceCeramicFascia=review&palaceHeroExtension=review&facadeDaylight=review&traffic=0'
views={'palace':('nanjingMid',[195,4]),'peace':('nanjingMid',[287,14]),'down':('nanjingMid',[287,-14])};variants=[('off',False,False)]+[(s,s in ['direct','joint'],s in ['sky','joint'])for s in a.variants]+[('restore',False,False)]
report={'scope':'native whole scene' if a.full else 'source west-local native heritage, pavement, mirror and context; no distant river/skyline/full scene performance claim','mode':a.mode,'size':a.size,'views':a.views,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 p=a.out/'report.tmp';p.write_text(json.dumps(report,indent=2));os.replace(p,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);page=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});page.set_default_timeout(240000)
  page.on('pageerror',lambda x:report['errors'].append(str(x)));page.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);page.on('requestfailed',lambda r:report['failed'].append(r.url));page.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);page.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   page.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-facade-daylight.html?{QUERY}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle');n=page.evaluate('''()=>{const A=act34Review;return {nanjing:A.nanjingAudit(),hotel:A.nanjingHotelAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),fdt1:A.fdt1Audit()}}''');report['native']=n;save();assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed'];assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in n['hotel']['targetFaces']);assert n['fdt1']['requested'] and not n['fdt1']['error']
   page.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   page.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPCF1Options({cream:true,trim:true,fascia:true});A.setPCF1(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''');report['prep']=page.evaluate('async()=>{const A=act34Review;await A.preparePHB2();A.setPHB2(true);return await A.prepareFDT1();}');assert not report['prep']['active'] and len(report['prep']['sourceReceivers'])==14;assert not report['errors'] and not report['failed'] and not report['external'];save();print('FDT1 native prepared, selected PHB2/PCF source',flush=True)
   if not a.full:report['scopeCurrent']=page.evaluate('act34Review.setFDT1Scope(true)');assert report['scopeCurrent']['sourceWest'];save()
   for v in a.views:
    station,look=views[v];base=None;baseView=None
    for name,direct,sky in variants:
     report['runningVariant']=[v,name];save();start=time.monotonic();row=page.evaluate('''([s,m,h,direct,sky])=>{const A=act34Review;A.setFDT1({direct,sky});A.resetExactRange();const view=A.select(s,m,.35,h);return {view,review:A.fdt1Audit(),reflection:A.nanjingReflection35Audit(),scope:A.fdt1ScopeAudit()}}''',[station,a.mode,look,direct,sky]);assert abs(row['view']['eyeHeight']-1.65)<.002;q=row['review']['review'];assert q['direct']==(direct and a.mode=='day') and q['sky']==(sky and a.mode=='day') and q['sourceGeometryRestored'] and len(q['sourceReceivers'])==14 and q['newRenderPasses']==0;assert q['sourceCallbackRestored']==(not(q['direct'] or q['sky']));
     f=a.out/f'{v}-{name}.png';f.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row.update({'name':v,'variant':name,'softwareWallSeconds':time.monotonic()-start,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()});pix=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
     if name=='off':base=pix;baseView=row['view']
     else:
      delta=np.abs(pix-base);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())};assert row['view']['camera']==baseView['camera'] and row['view']['triangles']==baseView['triangles'] and row['view']['calls']==baseView['calls']
      if name=='restore' or a.mode!='day':assert row['difference']['exact']
     report['frames'].append(row);save();print('FDT1',v,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True);assert not report['errors'] and not report['failed'] and not report['external']
    w,h=a.size;im=Image.new('RGB',(w*len(variants),h+35),'#181c24');d=ImageDraw.Draw(im)
    for i,(name,_,_) in enumerate(variants):im.paste(Image.open(a.out/f'{v}-{name}.png'),(i*w,35));d.text((i*w+8,8),name,fill='white')
    im.save(a.out/f'{v}-comparison.jpg',quality=94)
   page.evaluate('act34Review.disposeFDT1()');report['scopeRestored']=page.evaluate('act34Review.setFDT1Scope(false)');report['runningVariant']=None;report['actualQualified']=True;save()
  finally:page.close()
  b.close()
finally:s.shutdown();save()
