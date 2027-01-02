"""Root-only actual native V76 source aperture A/B, exact independent return frame. No crowd review."""
from pathlib import Path
import argparse,base64,hashlib,http.server,functools,json,os,threading,time
from PIL import Image,ImageDraw
import numpy as np
from playwright.sync_api import sync_playwright
ap=argparse.ArgumentParser();ap.add_argument('--root',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);ap.add_argument('--views',nargs='+',choices=['mid','east','west'],default=['mid']);ap.add_argument('--mood',choices=['day','dusk','night'],default='dusk');ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));ap.add_argument('--query');ap.add_argument('--gain',type=float,default=1);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&palaceLowerV94=review'
query=a.query or QUERY;views={'mid':[195,4],'east':[145,4],'west':[225,4]}
report={'scope':'actual native heritage and candidate local physical case geometry with source sky and lights; no distant city, ground or optional crowd','mood':a.mood,'size':a.size,'views':a.views,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 t=a.out/'report.tmp';t.write_text(json.dumps(report,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=s.serve_forever,daemon=True).start();url=f'http://127.0.0.1:{s.server_port}';save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2']);p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:report['errors'].append(str(x)));p.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:report['failed'].append(r.url));p.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((url,'data:','blob:')) else None)
  try:
   p.goto(f'{url}/act34-roam-v94-palace-lower.html?{query}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
   native=p.evaluate('''()=>{const A=act34Review;return {lower:A.palaceLowerV94Audit(),hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration()}}''');report['native']=native;save()
   assert native['lower']['requested'] and not native['lower']['error'] and not native['lower']['review']['enabled'];assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed']
   assert not report['errors'] and not report['failed'] and not report['external']
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mood)
   p.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);}''')
   report['visibility']=p.evaluate("""()=>{const S=pudongReview.scene;const names=['heritage-geometry','PRV86 Peace source three-bay retail','V94 physical shallow window linings','infinite world-direction sky background'];return S.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   assert any(x['name']=='heritage-geometry' and x['keep'] for x in report['visibility'])
   for name in a.views:
    look=views[name];off=None
    for variant,state in [('off',False),('on',True),('restore',False)]:
     report['running']=[name,variant];save();start=time.monotonic()
     row=p.evaluate('''([m,h,on,g])=>{const A=act34Review;A.setPalaceLowerV94Gain(g);A.setPalaceLowerV94(on);A.resetExactRange();const view=A.select('nanjingMid',m,.35,h);return {view,lower:A.palaceLowerV94Audit(),sky:A.skylineAudit()}}''',[a.mood,look,state,a.gain])
     assert abs(row['view']['eyeHeight']-1.65)<.002
     assert row['lower']['review']['enabled']==state and row['lower']['review']['shadowCorrectionActive']==state
     row.update({'name':name,'variant':variant,'wallSecondsSoftware':time.monotonic()-start})
     f=a.out/f'{name}-{variant}.png';f.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     row['sha256']=hashlib.sha256(f.read_bytes()).hexdigest();im=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
     if off is None:off=im
     else:
      delta=np.abs(im-off);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())}
     report['frames'].append(row);save();print('V94 lower',name,variant,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not report['errors'] and not report['failed'] and not report['external']
     if variant=='restore':assert row['difference']['exact'],'Original framebuffer did not restore'
    w,h=a.size;sheet=Image.new('RGB',(2*w,h+30),'#171b20');sheet.paste(Image.open(a.out/f'{name}-off.png'),(0,30));sheet.paste(Image.open(a.out/f'{name}-on.png'),(w,30));d=ImageDraw.Draw(sheet);d.text((8,7),'Exact V76 Palace source',fill='white');d.text((w+8,7),'V94 recessed case review',fill='white');sheet.save(a.out/f'{name}-comparison.jpg',quality=96)
   report['actualQualified']=True;report['running']=None;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
