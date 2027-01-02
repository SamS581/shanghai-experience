"""One-boot RSP1 exact V97 river candidate paired review; native bank/map/T1 held active when viewing every variant. No actor additions.
Optional, no production defaults; do not use for hardware FPS claims.
"""
from pathlib import Path
import argparse,base64,hashlib,http.server,json,os,threading,time
from playwright.sync_api import sync_playwright
from PIL import Image,ImageDraw
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True);ap.add_argument('--views',nargs='+',choices=['reveal','ferryEast'],default=['reveal'])
ap.add_argument('--size',type=int,nargs=2,default=(640,410));ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk');ap.add_argument('--joint-only',action='store_true',help='Only off/joint/restore (individual component evidence still pending)')
ap.add_argument('--east-local',action='store_true',help='Omit expensive west roots during east views; no full-scene reflection claim')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
QUERY='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&palaceSurvey=v76&palaceBrick=review&palaceSurveyCream=review&surveyWarm=review&palaceSurveyBake=review&palaceSurveyDenoise=review&peaceRetail=review&ferryMuseum=review&ferryRing=review&ferryUpholstery=review&ferrySkylight=review&bankFoliage=review&palaceCeramicFascia=review&stoneFinish=review&mapMirror=review&eastAssetScope=review&ferryCabin=review&ferryPhysical=review&towerT1=review&traffic=0&riverRSP1=review&conventionC1=review'
views={'reveal':('reveal',[95,6],'east'),'ferryEast':('ferryEast',[80,5],'east'),'mid':('nanjingMid',[195,4],'west'),'start':('nanjingStart',[78,4],'west')}
report={'scope':'full native scene, river and shoreline retained; east-local only if explicitly requested','size':a.size,'mode':a.mode,'requestedViews':a.views,'frames':[],'errors':[],'failed':[],'external':[],'visualSelected':False,'jointOnly':a.joint_only,'eastLocal':a.east_local}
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
   page.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v98-river-convention-review.html?{QUERY}',wait_until='domcontentloaded');page.wait_for_function('!!window.act34Review',timeout=240000);page.wait_for_load_state('networkidle')
   native=page.evaluate('''()=>{const A=act34Review;return {hotel:A.nanjingHotelAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),pcf:A.pcf1Audit(),stone:A.stoneFinishAudit(),bank:A.bankFoliageV91Audit(),retail:A.peaceRetailAudit(),cream:A.surveyCreamAudit(),warm:A.surveyWarmAudit(),museum:A.ferryMuseumAudit(),ring:A.ferryRingAudit(),upholstery:A.ferryUpholsteryAudit(),roof:A.ferrySkylightAudit(),ferryPhysical:A.ferryPhysicalAudit()}}''')
   report['native']=native;save()
   assert any(x['kind']=='palace' and x.get('engineeringSurveyV76') for x in native['hotel']['targetFaces'])
   assert not native['nanjing']['fail'] and not native['connector']['failed'] and not native['terminal']['failed']
   for k in ['pcf','stone','bank','retail','cream','warm','museum','ring','upholstery','roof','ferryPhysical']:assert native[k]['requested'] and not native[k]['error'], (k,native[k])
   for k in ['pcf','bank']:assert native[k]['review'] is not None, (k,native[k])
   assert native['stone']['review'] is None, 'Selected V56 NSF1 must not register before source setup'
   assert not report['errors'] and not report['failed'] and not report['external'];report['nativeQualified']=True;save();print('V97 river tower native qualified',flush=True)
   page.evaluate('m=>act34Review.prepareAppearanceMode(m)',a.mode)
   report['prep']=page.evaluate('''()=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(18);A.setPalaceBake(true);A.setPalaceBrick(true);A.setSurveyCream(true);A.setSurveyWarmCompensation(.5);A.setSurveyWarm(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setPeaceRetail(true);A.setFerryMuseum(true);A.setFerryRing(true);A.setFerryUpholstery(true);A.setFerrySkylight(true);return {pcf:A.pcf1Audit(),stone:A.stoneFinishAudit(),bank:A.bankFoliageV91Audit()}}''');save()
   if any(views[x][2]=='west' for x in a.views):
    report['stonePrepared']=page.evaluate('act34Review.prepareStoneFinish()');save();assert report['stonePrepared']['active'] is False
   if any(views[x][2]=='east' for x in a.views):assert page.evaluate('act34Review.prepareSkyline()')
   else:report['skylineProxyHeld']=True;save()
   report['map']=page.evaluate('act34Review.prepareMapMirrorReview()');assert report['map']['materialRestore'];report['tower']=page.evaluate('act34Review.prepareTowerT1Review()');assert report['tower']['sourceRestored'];report['rsp1']=page.evaluate('act34Review.prepareRSP1Review()');assert not report['rsp1']['active'];report['c1']=page.evaluate('act34Review.conventionC1Audit()');assert report['c1']['requested'] and report['c1']['sourceRestored'];save()
   for v in a.views:
    station,look,side=views[v];assert side=='east';report['scopeCurrent']='east-local' if a.east_local else 'full';assert not page.evaluate('act34Review.eastAssetScopeAudit().active');save()
    if a.east_local and side=='east':
     report['eastScope']=page.evaluate('''()=>{const S=pudongReview.scene;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','source mapped inland Nanjing context reviewed','wet-ground-actual-mirrored-view'];window.__physicalEastHidden=S.children.filter(x=>names.includes(x.name)).map(x=>[x,x.visible]);for(const [x] of window.__physicalEastHidden)x.visible=false;return window.__physicalEastHidden.map(([x,v])=>({name:x.name,original:v}));}''')
     assert any(x['name']=='heritage-geometry' for x in report['eastScope']);save()
    variants=[('off',False,False,False)]+([] if a.joint_only else [('water',True,True,False),('convention',False,False,True)])+[('joint',True,True,True),('restore',False,False,False)]
    base=None
    for name,projective,calm,c1 in variants:
     report['runningVariant']=[v,name];save();start=time.monotonic()
     row=page.evaluate('''([s,m,h,side,p,c,c1])=>{const A=act34Review;A.setBankFoliageV91(true);A.setMapMirrorV89(true);A.setTowerT1(true);A.setRSP1({projection:p,calm:c});A.setConventionC1({geometry:c1,glazing:c1,stone:c1});A.resetExactRange();const view=A.select(s,m,.35,h);return {view,bank:A.bankFoliageV91Audit(),map:A.mapMirrorAudit(),assetScope:A.eastAssetScopeAudit(),sky:A.skylineAudit(),tower:A.towerT1Audit(),rsp1:A.rsp1Audit(),c1:A.conventionC1Audit(),wake:A.wakeAudit(),f10:A.f10Audit()}}''',[station,a.mode,look,side,projective,calm,c1]);assert abs(row['view']['eyeHeight']-1.65)<.002
     assert row['bank']['review']['enabled'] and row['map']['enabled'] and row['tower']['enabled']
     assert not row['assetScope']['active'] and row['rsp1']['projection']==projective and row['rsp1']['calm']==calm
     assert row['rsp1']['active']==((projective or calm) and a.mode=='dusk')
     assert row['c1']['state']==dict(geometry=c1,glazing=c1,stone=c1) and row['c1']['exactGlobeShell'] and row['c1']['addedRenderPasses']==0
     assert row['rsp1']['additionalPasses']==0 and row['rsp1']['originalReflectionTarget'] and row['rsp1']['originalGeometry'] and row['rsp1']['originalOnBeforeRender']
     f=a.out/f'{v}-{name}.png';f.write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
     if a.east_local and side=='east':
      row['eastScopeActual']=page.evaluate('''()=>window.__physicalEastHidden.map(([x])=>({name:x.name,visible:x.visible}))''')
      assert not any(x['visible'] for x in row['eastScopeActual']),'East-local scope was altered by native draw'
     row.update({'name':v,'variant':name,'scope':('east-local' if a.east_local and side=='east' else side),'softwareWallSeconds':time.monotonic()-start,'sha256':hashlib.sha256(f.read_bytes()).hexdigest()})
     pix=np.asarray(Image.open(f).convert('RGB')).astype(np.int16)
     if name=='off':base=pix
     else:
      delta=np.abs(pix-base);row['difference']={'exact':bool((delta==0).all()),'mae':float(delta.mean()),'pixelsMaxChannelGreater8':int((delta.max(axis=2)>8).sum())}
     report['frames'].append(row);save();print('V98',v,name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
     assert not report['errors'] and not report['failed'] and not report['external']
     if name=='restore':assert row['difference']['exact'],'Original lab restore failed'
    w,h=a.size;im=Image.new('RGB',(2*w,h+35),'#181c24');im.paste(Image.open(a.out/f'{v}-off.png'),(0,35));im.paste(Image.open(a.out/f'{v}-joint.png'),(w,35));d=ImageDraw.Draw(im);d.text((8,8),'Current V97 native river (fixed bank+museum+tower)',fill='white');d.text((w+8,8),'Joint RSP1 water + physical Convention Centre',fill='white');im.save(a.out/f'{v}-comparison.jpg',quality=95)
    if a.east_local and side=='east':page.evaluate('''()=>{for(const [x,v] of window.__physicalEastHidden)x.visible=v;delete window.__physicalEastHidden}''')
   report['c1Restored']=page.evaluate('act34Review.conventionC1Audit()');assert report['c1Restored']['sourceRestored'];report['sourceDisposed']=page.evaluate('act34Review.disposeRSP1Review()');assert report['sourceDisposed'];report['scopeRestored']=page.evaluate('act34Review.eastAssetScopeAudit()');assert not report['scopeRestored']['active'];report['runningVariant']=None;report['actualQualified']=True;save()
  finally:page.close()
  b.close()
finally:s.shutdown();save()
