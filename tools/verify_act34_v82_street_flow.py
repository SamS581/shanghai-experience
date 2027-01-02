"""Actual same-camera fresh roots, V74 old distinct cohort vs V79 revised flow.
Existing V73 people unchanged, compare actual scene not native silhouette proxy."""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser();ap.add_argument('--out',type=Path,required=True);ap.add_argument('--cohort',choices=['near','far','all'],default='all');ap.add_argument('--tier',choices=['source','distal512','distal256','far512'],default='distal512');ap.add_argument('--station',choices=['nanjingMid','nanjingStart'],default='nanjingMid');ap.add_argument('--heading',type=float,default=260);ap.add_argument('--pitch',type=float,default=4);ap.add_argument('--size',type=int,nargs=2,default=(480,308));ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk');ap.add_argument('--proxy',action='store_true');ap.add_argument('--scope',choices=['all','west-local'],default='all');a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&palaceBake=review&palaceBrick=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&approachPeople=v61&nearDensity=v65&farNativeLOD=v64&humanLook=v70&midLife=v70'
q+='&distinctPeople='+a.cohort+'&crowdTier='+a.tier
out={'scope':'actual matched fresh roots V74 old and V79 revised expanded native cohort','scopeChoice':a.scope,'station':a.station,'heading':a.heading,'pitch':a.pitch,'size':a.size,'cohort':a.cohort,'tier':a.tier,'proxy':a.proxy,'mode':a.mode,'errors':[],'failed':[],'external':[],'frames':[],'visualSelected':False}
def save():
 t=a.out/'report.json.tmp';t.write_text(json.dumps(out,indent=2));os.replace(t,a.out/'report.json')
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start();save()
def diff(x,y):
 aa=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);bb=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(aa-bb)
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  for candidate in (False,True):
   p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(240000)
   p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None);p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None);p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
   try:
    p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v82-street-flow.html?{q}'+('&streetFlow=v79&expandedFlow=1' if candidate else ''),wait_until='domcontentloaded');p.wait_for_function('!!window.act34Review',timeout=240000);p.wait_for_load_state('networkidle')
    n=p.evaluate('''()=>{const A=act34Review;return {old:A.streetLifeAudit(),distinct:A.distinctPeopleAudit(),nanjing:A.nanjingAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration()};}''');out['nativeCandidate' if candidate else 'nativeOld']=n;save()
    assert n['distinct']['error'] is None and n['distinct']['review']['sourceModelCount']==({'near':18,'far':14,'all':32} if candidate else {'near':10,'far':14,'all':24})[a.cohort] and n['distinct']['distinctFlow']==candidate
    assert n['old']['near']['nearHumanLookV70'] and n['old']['far']['midDensityV70'];assert not n['nanjing']['fail'] and not n['connector']['failed'] and not n['terminal']['failed']
    assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
    if a.scope=='west-local':
     out['scopeNote']='source native west-local heritage, exact continuation/paving, existing and additional actors, light/sky and planar receiver; excludes far city';out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view','source mapped inland Nanjing context reviewed','optional V61 Nanjing native street life','optional V74 distinct native pedestrians','optional V79 native street flow'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
    elif not a.proxy:assert p.evaluate('act34Review.prepareSkyline()')
    p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
    for name,on in [('candidate' if candidate else 'old',True)]:
     out['runningVariant']=name;save();begin=time.monotonic()
     row=p.evaluate('''([s,m,look,on])=>{const A=act34Review;A.setFinish56(true);A.setContinuationReflection(true);A.setPalaceGain(12);A.setPalaceBake(true);A.setPalaceBrick(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setNo61Retail(true);A.setJialing(true);A.setTerminusContext(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setInland(true);A.setInlandLOD(true);A.setStreetLife(true);A.setDistinctPeople(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,old:A.streetLifeAudit(),distinct:A.distinctPeopleAudit(),snapshot:A.distinctPeopleSnapshot()};}''',[a.station,a.mode,[a.heading,a.pitch],on])
     row.update({'variant':name,'softwareWallSeconds':time.monotonic()-begin});assert abs(row['view']['eyeHeight']-1.65)<.002
     img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")));row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
     if candidate:row['difference']=diff(a.out/'old.png',img)
     out['frames'].append(row);save();print('V82 FLOW',name,row['view']['triangles'],row['view']['calls'],row['distinct']['review']['sourceModelCount'],row.get('difference'),flush=True)
     assert not out['errors'] and not out['failed'] and not out['external']
    out['actualPairQualified']=candidate;out['runningVariant']=None;save()
   finally:p.close()
  b.close()
finally:s.shutdown();save()
