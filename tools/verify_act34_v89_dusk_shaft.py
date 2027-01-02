"""Matched source-relative red-shaft lighting proof; not hardware FPS or photo-match proof."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--view',choices=['start','mid'],default='start');ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk');ap.add_argument('--size',type=int,nargs=2,default=(480,308));ap.add_argument('--scope',choices=['hero-local','all'],default='hero-local');ap.add_argument('--restore',action='store_true');ap.add_argument('--amount',type=float,default=1);a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&duskShaft=review'
view={'start':('nanjingStart',[78,4]),'mid':('nanjingMid',[195,4])}[a.view]
out={'scope':'native heritage and sky only, no reflected city or route claim' if a.scope=='hero-local' else 'full native root staged proxy; actual source geometry','view':view,'mode':a.mode,'size':a.size,'amount':a.amount,'scopeChoice':a.scope,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
def save():
 p=a.out/'report.json.tmp';p.write_text(json.dumps(out,indent=2));os.replace(p,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-dusk-shaft.html?{q}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle');n=p.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),shaft:A.duskShaftAudit(),brick:A.palaceBrickAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),retail:A.peaceRetailAudit()}}''');out['native']=n;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in n['hotel']['targetFaces']);assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed'];assert not n['shaft']['error'] and n['shaft']['requested'] and not n['shaft']['review']['active'];assert not n['cream']['error'] and not n['warm']['error'] and not n['retail']['error'];assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   prep=p.evaluate('''(amount)=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setDuskShaftAmount(amount);return {shaft:A.duskShaftAudit(),bake:A.palaceBakeAudit(),warm:A.surveyWarmAudit()};}''',a.amount);assert prep['bake']['enabled'] and prep['bake']['sourceTriangles']==93136 and prep['shaft']['review']['sourceTriangles']==22428;out['prep']=prep;save()
   if a.scope=='hero-local':
    out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','PRV86 Peace source three-bay retail','infinite world-direction sky background'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   for name,on in [('off',False),('on',True)]+([('restore',False)] if a.restore else []):
    out['runningVariant']=name;save();begin=time.monotonic();row=p.evaluate('''([s,m,h,on])=>{const A=act34Review;A.setDuskShaft(on);A.resetExactRange();const view=A.select(s,m,.35,h);return {view,shaft:A.duskShaftAudit(),bake:A.palaceBakeAudit(),sky:A.skylineAudit()}}''',[view[0],a.mode,view[1],on]);row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});assert abs(row['view']['eyeHeight']-1.65)<.002;assert row['shaft']['review']['enabled']==on and row['shaft']['review']['active']==(on and a.mode=='dusk' and a.amount>0)
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    if name!='off':
     d=np.abs(np.asarray(Image.open(a.out/'off.png').convert('RGB')).astype(np.int16)-np.asarray(Image.open(img).convert('RGB')).astype(np.int16));row['difference']={'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'exact':bool((d==0).all())};assert row['view']['camera']==out['frames'][0]['view']['camera']
     if name=='restore' or a.mode!='dusk':assert row['difference']['exact']
    out['frames'].append(row);save();print('DVB1',name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True);assert not out['errors'] and not out['failed'] and not out['external']
   off=Image.open(a.out/'off.png');on=Image.open(a.out/'on.png');w,h=off.size;img=Image.new('RGB',(2*w,h+35),'#181c24');img.paste(off,(0,35));img.paste(on,(w,35));d=ImageDraw.Draw(img);d.text((8,8),'V85 exact source baseline',fill='white');d.text((w+8,8),'DVB1 source-relative shaft candidate',fill='white');img.save(a.out/'comparison.jpg',quality=95)
   out['runningVariant']=None;out['actualQualified']=True;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
