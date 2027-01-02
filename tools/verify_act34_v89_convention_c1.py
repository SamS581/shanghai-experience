"""Actual optional C1 source review driver. Do not execute without root browser slot."""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--views',choices=['reveal','revealShift','ferryEast'],nargs='+',default=['reveal','revealShift']);ap.add_argument('--mood',choices=['day','dusk','night'],default='dusk');ap.add_argument('--size',nargs=2,type=int,default=[768,512]);ap.add_argument('--full',action='store_true');ap.add_argument('--joint-only',action='store_true');ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
Q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&ferryCabin=review&traffic=0&conventionC1=review'
views={'reveal':('reveal',[95,6]),'revealShift':('revealShift',[112,8]),'ferryEast':('ferryEast',[60,5])}
report={'scope':'full actual source scene' if a.full else 'named east geometry and sky only; NOT reflection/full scene proof','frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False,'mood':a.mood}
def save():
 t=a.out/'report.tmp';t.write_text(json.dumps(report,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),functools.partial(Quiet,directory=str(a.root.resolve())));threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=a.chrome,args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  page=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});page.set_default_timeout(240000)
  page.on('pageerror',lambda x:report['errors'].append(str(x)));page.on('console',lambda x:report['errors'].append(x.text) if x.type=='error' else None);page.on('requestfailed',lambda r:report['failed'].append(r.url));page.on('response',lambda r:report['failed'].append(r.url) if r.status>=400 else None);page.on('request',lambda r:report['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   page.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-convention-c1.html?{Q}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle')
   report['native']=page.evaluate('act34Review.conventionC1Audit()');assert report['native']['sourceRestored'] and report['native']['requested'];save()
   page.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mood)
   page.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''')
   assert page.evaluate('act34Review.prepareSkyline()')
   if not a.full:
    # Preserve exact east source native geometry roots; draw's own culling
    # may change source-visible children but never reactivate omitted west.
    report['hidden']=page.evaluate("""()=>{const S=pudongReview.scene,keep=new Set(['Bund_•_eastern_skyline','Prior-bank planting appearance trial','Source-supported Pudong context architecture candidate','Distant bank activity and candidate recessed lighting','Source-bounded Convention Centre and MAP V3','MAP second sign tower (source-fitted ventilation housing)','Source conditioned Super Brand Mall V5','Source-observed MAP adjacent pale podium','Pudong Shangri-La original River Wing source-conditioned reconstruction','infinite world-direction sky background']);window.__c1Hidden=S.children.filter(o=>!keep.has(o.name)&&!o.isLight&&!(o.isMesh&&o.material?.uniforms?.pureSkyTexture)).map(o=>[o,o.visible]);for(const [o] of __c1Hidden)o.visible=false;return __c1Hidden.map(([o,v])=>({name:o.name,v}));}""")
   for v in a.views:
    station,look=views[v];base=None
    variants=[('off',False,False,False)]+([] if a.joint_only else [('geometry',True,False,False),('glazing',False,True,False),('stone',False,False,True)])+[('joint',True,True,True),('restore',False,False,False)]
    for name,g,l,t in variants:
     report['runningVariant']=[v,name];save()
     row=page.evaluate("""([s,m,h,g,l,t,full])=>{if(!full)for(const [o] of __c1Hidden)o.visible=false;const A=act34Review;A.setConventionC1({geometry:g,glazing:l,stone:t});A.resetExactRange();const view=A.select(s,m,.35,h);return {view,review:A.conventionC1Audit(),hidden:full?[]:__c1Hidden.filter(([o])=>o.visible).map(([o])=>o.name)}}""",[station,a.mood,look,g,l,t,a.full])
     assert abs(row['view']['eyeHeight']-1.65)<.002 and not row['hidden'];assert row['review']['state']=={'geometry':g,'glazing':l,'stone':t}
     assert row['review']['addedRenderPasses']==0
     f=a.out/f'{v}-{name}.png';f.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     pix=np.asarray(Image.open(f).convert('RGB')).astype(np.int16);row.update({'name':v,'variant':name,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
     if name=='off':base=pix
     else:
      delta=np.abs(pix-base);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())}
     if name=='restore':assert row['difference']['exact'] and row['review']['sourceRestored']
     report['frames'].append(row);save();assert not report['errors'] and not report['failed'] and not report['external'];print(v,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
    w,h=a.size;im=Image.new('RGB',(2*w,h+35),'#181c24');im.paste(Image.open(a.out/f'{v}-off.png'),(0,35));im.paste(Image.open(a.out/f'{v}-joint.png'),(w,35));d=ImageDraw.Draw(im);d.text((8,8),'Exact native source',fill='white');d.text((w+8,8),'C1 source architecture/glazing/stone',fill='white');im.save(a.out/f'{v}-comparison.jpg',quality=95)
   if not a.full:page.evaluate("()=>{for(const [o,v] of __c1Hidden)o.visible=v;delete window.__c1Hidden;}")
   report['runningVariant']=None;report['actualQualified']=True;save()
  finally:page.close()
  b.close()
finally:s.shutdown();save()
