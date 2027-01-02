#!/usr/bin/env python3
"""Actual source-native map mirror hall screen-off / cached probe review. No live capture during normal rendering. Root's sole browser slot required."""
from pathlib import Path
import argparse,base64,hashlib,http.server,functools,json,os,threading,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
DEFAULT_QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&streetCanyon=review&traffic=0&mapMirror=review'
ap=argparse.ArgumentParser();ap.add_argument('--root',required=True,type=Path);ap.add_argument('--out',required=True,type=Path);ap.add_argument('--views',nargs='+',choices=['reveal','revealShift','centralEast'],default=['reveal']);ap.add_argument('--mood',choices=['day','dusk','night'],default='dusk');ap.add_argument('--capture',action='store_true',help='Explicit one-time 3 fixed source scene probes, export packed color/depth for later cached runtime reuse. No normal live render passes.');ap.add_argument('--atlas-url',help='Optional relative local metadata from previous exact source/mode capture, never external');ap.add_argument('--atlas-sha',help='Trusted private manifest SHA-256 for cached atlas');ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--scope',choices=['all','east-local'],default='all');ap.add_argument('--proxy',action='store_true');ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'));a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
if a.capture and a.scope!='all':raise ValueError('Capture requires actual complete west/east source environment visible')
if a.capture and a.atlas_url:raise ValueError('Choose current capture or previous atlas')
if a.atlas_url and not a.atlas_sha:raise ValueError('Trusted private manifest SHA required')
if a.atlas_url and (a.atlas_url.startswith(('/', 'http:', 'https:')) or '..' in a.atlas_url):raise ValueError('Local relative exact atlas asset required')
report={'scope':a.scope,'views':a.views,'mood':a.mood,'size':a.size,'capture':a.capture,'atlasURL':a.atlas_url,'proxy':a.proxy,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False}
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
   p.goto(f'{url}/act34-roam-v89-map-mirror.html?{DEFAULT_QUERY}',wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle');
   native=p.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit(),waterfront:pudongReview.waterfrontMetrics}}''');report['native']=native;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces']);assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed'];assert native['waterfront']['scope'];
   for k in ['retail','cream','warm','museum','ring','upholstery','roof']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   assert not report['errors'] and not report['failed'] and not report['external'];report['nativeQualified']=True;save();print('V89 MAP native qualified',flush=True)
   p.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mood)
   p.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''')
   if not a.proxy:assert p.evaluate('act34Review.prepareSkyline()')
   report['pin']=p.evaluate('act34Review.prepareMapMirrorReview()');assert report['pin']['materialRestore'];save()
   if a.scope=='east-local':report['scopeNote']='Optional actual visibility mask for approximate east bank review; no full-scene reflection claim';report['hidden']=p.evaluate('''()=>{const S=pudongReview.scene;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','source mapped inland Nanjing context reviewed','wet-ground-actual-mirrored-view'];return S.children.filter(x=>names.includes(x.name)).map(x=>{x.visible=false;return x.name;});}''');save()
   captured=False
   def shot(st,name,on):
    report['runningVariant']=f'{st}-{name}';save();begin=time.monotonic()
    row=p.evaluate('''([s,m,on])=>{const A=act34Review;A.setMapMirrorV89(on);A.resetExactRange();const view=A.select(s,m,.35);return {view,map:A.mapMirrorAudit(),sky:A.skylineAudit(),range:A.exactRangeAudit()}}''',[st,a.mood,on]);assert abs(row['view']['eyeHeight']-1.65)<.002 and row['map']['enabled']==on and row['map']['runtimeRenderPasses']==0
    path=a.out/(st+'-'+name+'.png');path.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row.update({'station':st,'variant':name,'file':path.name,'sha256':hashlib.sha256(path.read_bytes()).hexdigest(),'softwareWallSeconds':time.monotonic()-begin});base=a.out/(st+'-off.png');
    if name!='off':
     d=np.abs(np.asarray(Image.open(base).convert('RGB')).astype(np.int16)-np.asarray(Image.open(path).convert('RGB')).astype(np.int16));row['difference']={'exact':bool((d==0).all()),'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max())}
    report['frames'].append(row);save();print('V89 MAP',st,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True);assert not report['errors'] and not report['failed'] and not report['external'];return row
   for st in a.views:
    shot(st,'off',False)
    if not captured and (a.capture or a.atlas_url):
     # First passive proof without probe, then explicit one-time capture with source restored.
     shot(st,'passive',True);p.evaluate('act34Review.setMapMirrorV89(false)');report['runningVariant']='source-static-probe-capture';save()
     if a.capture:
      result=p.evaluate('m=>act34Review.captureMapReview(m)',a.mood);meta=result['meta'];raws={k:base64.b64decode(result[k]) for k in ['color','depth']}
      for k,v in raws.items():assert hashlib.sha256(v).hexdigest()==meta[k+'SHA256'];(a.out/meta[k+'File']).write_bytes(v)
      (a.out/f'map-mirror-{a.mood}.json').write_text(json.dumps(meta,indent=2));report['captureMeta']=meta;save();print('MAP static packed assets verified',meta['totalPixels'],meta['skyPixels'],meta['saturatedRgbmPixels'],flush=True)
     else:report['loadedAtlas']=p.evaluate('([url,sha])=>act34Review.loadMapMirrorAtlas(url,sha)',[a.atlas_url,a.atlas_sha])
     captured=True
    shot(st,'on',True);restore=shot(st,'restore',False);assert restore['difference']['exact'],'Original source restore not exact'
    im0=Image.open(a.out/(st+'-off.png')).convert('RGB');im1=Image.open(a.out/(st+'-on.png')).convert('RGB');w,h=im0.size;out=Image.new('RGB',(2*w,h+32),'#191d22');out.paste(im0,(0,32));out.paste(im1,(w,32));d=ImageDraw.Draw(out);d.text((8,8),'Native V89',fill='white');d.text((w+8,8),'M1 source-backed passive/cached mirror candidate',fill='white');out.save(a.out/(st+'-comparison.jpg'),quality=95)
   report['actualPairQualified']=True;report['runningVariant']=None;save()
  finally:p.close()
  b.close()
finally:s.shutdown();save()
