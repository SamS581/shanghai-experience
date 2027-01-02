#!/usr/bin/env python3
"""Optional actual source-native Shanghai Tower T1 paired review. Root browser slot only."""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,time,functools
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--root',type=Path,required=True);ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--views',nargs='+',choices=['reveal','revealShift','ferryEast'],default=['reveal'])
ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--moods',nargs='+',choices=['day','dusk','night'],default=['dusk','day','night'])
ap.add_argument('--full',action='store_true',help='Render complete scene, including reflections. Default east assets scope is diagnostic only.')
ap.add_argument('--proxy',action='store_true');ap.add_argument('--chrome',default=os.getenv('CHROME','/tmp/chromium'))
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&ferryCabin=review&towerT1=review&traffic=0'
views={'reveal':('reveal',[95,6]),'revealShift':('revealShift',[112,8]),'ferryEast':('ferryEast',[80,5])}
report={'scope':'complete native scene' if a.full else 'named native east geometry and sky only; water/west/rail/ferry absent, not a reflection proof','size':a.size,'requestedMoods':a.moods,'requestedViews':a.views,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False,'proxy':a.proxy}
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
   page.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v89-tower-t2.html?{QUERY}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle')
   native=page.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit()}}''')
   report['native']=native;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces'])
   assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed']
   for k in ['retail','cream','warm','museum','ring','upholstery','roof']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   assert not report['errors'] and not report['failed'] and not report['external'];report['nativeQualified']=True;save();print('T1 native qualified',flush=True)
   page.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.moods[0])
   page.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);}''')
   if not a.proxy:assert page.evaluate('act34Review.prepareSkyline()')
   report['pin']=page.evaluate('act34Review.prepareTowerT1Review()');assert report['pin']['sourceRestored'];save()
   if not a.full:report['scopeCurrent']=page.evaluate('act34Review.setTowerT1Scope(true)');assert report['scopeCurrent']['active'];save()
   for mood in a.moods:
    page.evaluate('m=>act34Review.prepareAppearanceMode(m)',mood)
    for v in a.views:
     station,look=views[v];base=None
     for name,on in [('off',False),('on',True),('restore',False)]:
      report['runningVariant']=[mood,v,name];save();start=time.monotonic()
      row=page.evaluate('''([s,m,h,on])=>{const A=act34Review;A.setTowerT1(on);A.resetExactRange();const view=A.select(s,m,.35,h);return {view,tower:A.towerT1Audit(),scope:A.towerT1ScopeAudit(),sky:A.skylineAudit()}}''',[station,mood,look,on]);assert abs(row['view']['eyeHeight']-1.65)<.002
      assert row['tower']['enabled']==on and row['tower']['active']==(on and mood=='dusk') and row['tower']['physicalHeightActive']==on
      assert row['tower']['additionalRenderPasses']==0 and row['tower']['additionalTriangles']==0
      if on:assert row['tower']['compiled'],'Native T1 shader not compiled; no actual visible proof'
      if not a.full:assert row['scope']['active'] and not any(x['visible'] and not x['keep'] for x in row['scope']['roots'])
      f=a.out/f'{mood}-{v}-{name}.png';f.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
      row.update({'name':v,'mood':mood,'variant':name,'softwareWallSeconds':time.monotonic()-start,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()});pix=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
      if name=='off':base=pix
      else:
       delta=np.abs(pix-base);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum()),'maxChannel':int(delta.max())}
       if name=='restore':assert row['difference']['exact'],'Source restore mismatch'
      report['frames'].append(row);save();print('T2',mood,v,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True);assert not report['errors'] and not report['failed'] and not report['external']
     w,h=a.size;im=Image.new('RGB',(2*w,h+35),'#181c24');im.paste(Image.open(a.out/f'{mood}-{v}-off.png'),(0,35));im.paste(Image.open(a.out/f'{mood}-{v}-on.png'),(w,35));d=ImageDraw.Draw(im);d.text((8,8),'Native source review baseline',fill='white');d.text((w+8,8),'T2 world-height all moods and bounded dusk radiant core',fill='white');im.save(a.out/f'{mood}-{v}-comparison.jpg',quality=95)
   if not a.full:report['scopeRestored']=page.evaluate('act34Review.setTowerT1Scope(false)');assert not report['scopeRestored']['active']
   report['runningVariant']=None;report['actualQualified']=True;save()
  finally:page.close()
  b.close()
finally:s.shutdown();save()
