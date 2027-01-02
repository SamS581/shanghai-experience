"""V75 Palace native display shadow correction actual A/B. Explicit slot only.
No scene geometry or time changes. One paired view by default; optional exact restore.
"""
from pathlib import Path
from playwright.sync_api import sync_playwright
import argparse,base64,hashlib,http.server,json,os,threading,time
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--station',choices=['nanjingMid','nanjingStart','inlandReviewSichuan'],default='nanjingMid')
ap.add_argument('--pitch',type=float,default=None)
ap.add_argument('--heading',type=float,default=None)
ap.add_argument('--palace-gain',type=float,default=12.)
ap.add_argument('--mode',choices=['day','dusk','night'],default='dusk')
ap.add_argument('--restore',action='store_true')
ap.add_argument('--size',type=int,nargs=2,default=(640,410))
ap.add_argument('--scope',choices=['all','west-local','hero-local'],default='all')
a=ap.parse_args();a.out.mkdir(parents=True,exist_ok=True)
q='frontage=v10&blueglass=1&stalecontext=1&connector=f03b&terminals=f02&vessel=f04&waterfront=v3&puresky=overcast&waterv4=1&probe=0&southerncontext=f03c&venttower=v4&ferryappearance=f06&wetstone=1&mall=v5&adjacent=v6&darkmedia=v7&riverwing=v81&rivertraffic=f08&nanjing=v1&lightrow=v40&wake=f09v2&bank12=1&wash12=1&customs13=1&infiniteSky=1&bootonly=1&rail=v28&hotel=hr2b&palace=v39&upper=hr3&retail=v41&corner=pc1&canopy=v16&water=f10v2&contextbatch=v1&paving=v35&nanjingreflect=v35&textureshare=v1&skylineLOD=2048&wiretextures=v1&rangeCull=v1&bankChunks=v1&hdrStream=v1&peaceBake=review&lighting45=review&finish56=review&palaceBake=review&palaceBrick=review&inland=review&westFacades=review&westTerminus=review&westTerminusLOD=review&southFacades=review&westDuskSky=review&jialing=review&no61Retail=review&inlandLOD=review&continuationReflect=review&continuationLamps=review&palaceTransom=review&palaceDisplay=review&palaceGrazing=review'
pins=json.load(open('reference/peace-upper-light-v4-pins.json'))
for name,sz,sha in [(pins['texture'],pins['textureBytes'],pins['sha256']),(pins['uv'],pins['uvBytes'],pins['uvSHA256'])]:
 p=Path('peace-light-v4-assets')/name;data=p.read_bytes()
 assert len(data)==sz and hashlib.sha256(data).hexdigest()==sha
pavePins=json.load(open('reference/nanjing-paving-v33-pins.json'))
for p,pin in pavePins['files'].items():data=Path(p).read_bytes();assert len(data)==pin['bytes'] and hashlib.sha256(data).hexdigest()==pin['sha256']
out={'scope':a.scope,'scopeNote':'west-local retains exact local source pavement, heritage, lights, sky and real planar receiver but excludes far city; not full-scene validation' if a.scope=='west-local' else 'full native root','station':a.station,'mode':a.mode,'errors':[],'failed':[],'external':[],'atlasRequests':[],'frames':[],'nativeQualified':False,'visualSelected':False}
def save():
 tmp=a.out/'report.json.tmp';tmp.write_text(json.dumps(out,indent=2));os.replace(tmp,a.out/'report.json')
def compare(x,y):
 aa=np.asarray(Image.open(x).convert('RGB')).astype(np.int16);bb=np.asarray(Image.open(y).convert('RGB')).astype(np.int16);d=np.abs(aa-bb)
 return {'mae':float(d.mean()),'pixelsMaxChannelGreater8':int((d.max(axis=2)>8).sum()),'maxChannel':int(d.max()),'exact':bool((d==0).all())}
class Quiet(http.server.SimpleHTTPRequestHandler):
 def log_message(self,*args):pass
s=http.server.ThreadingHTTPServer(('127.0.0.1',0),Quiet);threading.Thread(target=s.serve_forever,daemon=True).start()
save()
try:
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':a.size[0],'height':a.size[1]});p.set_default_timeout(180000)
  p.on('pageerror',lambda x:out['errors'].append(str(x)));p.on('console',lambda x:out['errors'].append(x.text) if x.type=='error' else None)
  p.on('requestfailed',lambda r:out['failed'].append(r.url));p.on('response',lambda r:out['failed'].append(r.url) if r.status>=400 else None)
  p.on('request',lambda r:out['atlasRequests'].append(r.url) if '/reference/west-terminus-lod-atlas.json' in r.url else None)
  p.on('request',lambda r:out['external'].append(r.url) if not r.url.startswith((f'http://127.0.0.1:{s.server_port}/','data:','blob:')) else None)
  try:
   p.goto(f'http://127.0.0.1:{s.server_port}/act34-roam-v77-palace-grazing.html?{q}',wait_until='domcontentloaded')
   p.wait_for_function('!!window.act34Review',timeout=180000);p.wait_for_load_state('networkidle')
   out['native']=p.evaluate('''()=>{const A=act34Review;return {north:A.northFrontAudit(),lamps:A.continuationLampsAudit(),transom:A.palaceTransomAudit(),display:A.palaceDisplayAudit(),grazing:A.palaceGrazingAudit(),continuation:A.continuationReflectionAudit(),inlandLOD:A.inlandLODAudit(),retail61:A.no61RetailAudit(),jialing:A.jialingAudit(),skyPalette:A.westDuskSkyAudit(),terminus:A.terminusLODAudit(),south:A.southFrontAudit(),inland:A.inlandAudit(),finish:A.finish56Audit(),palace:A.palaceBakeAudit(),brick:A.palaceBrickAudit(),peace:A.peaceBakeAudit(),connector:A.auditConnectorNative(),terminal:A.auditTerminalIntegration(),nanjing:A.nanjingAudit(),skyline:A.skylineAudit()}}''')
   n=out['native'];assert not n['finish']['enabled'] and n['finish']['baselineRestored'] and n['skyPalette'] and not n['skyPalette']['enabled'] and n['retail61']['requested'] and not n['retail61']['error'] and n['retail61']['review'] and not n['retail61']['review']['enabled'] and not n['jialing']['enabled'] and n['jialing']['sourceVisibility']['1196704492']
   assert n['brick']['baselineRestored'] and not n['palace']['enabled'] and not n['peace']['enabled']
   assert not n['north']['enabled'] and not n['south']['enabled'] and n['terminus']['verified'] and n['terminus']['error'] is None and not n['terminus']['review']['enabled'] and set(map(str,n['north']['reviewedIds']))=={'1196676110','380339984','1196704494','1196704492'}
   assert len(out['atlasRequests'])==1
   assert n['inlandLOD']['verified'] and n['inlandLOD']['error'] is None and n['inlandLOD']['lod']['atlasReady'] and not n['inlandLOD']['automatic']
   assert n['continuation']['requested'] and n['continuation']['error'] is None and n['continuation']['review']['prepared'] and not n['continuation']['review']['selected']
   ga=n['continuation']['review']['geometryAudit'];assert ga['acceptedTriangles']>0 and ga['acceptedAreaM2']>0 and ga['maxAcceptedDeltaM']<=.0005 and ga['newRenderTargets']==0
   assert n['lamps']['requested'] and n['lamps']['error'] is None and not n['lamps']['review']['requested'] and n['lamps']['review']['fixture']['poles']==8 and n['lamps']['review']['fixture']['projectorCount']==6
   assert n['transom']['requested'] and n['transom']['error'] is None and not n['transom']['review']['enabled'] and n['transom']['review']['qualifiedSlots']==57
   assert n['display']['requested'] and n['display']['error'] is None and not n['display']['review']['enabled'] and n['display']['review']['clippedSourceTriangles']==2
   assert n['grazing']['requested'] and n['grazing']['error'] is None and not n['grazing']['review']['enabled'] and n['grazing']['review']['sourceMeshes']==3
   assert len(n['inland']['ids'])==12 and not n['inland']['enabled'] and n['inland']['seamMaxM']<.08 and n['inland']['originalNavigationUnchanged']
   assert not n['connector']['failed'] and not n['terminal']['failed'] and not n['nanjing']['fail']
   assert not out['errors'] and not out['failed'] and not out['external'];out['nativeQualified']=True;save()
   if a.scope=='hero-local':
    out['scopeNote']='actual heritage/sky lighting scope, excludes ground/receiver and context; no reflection claim';out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','infinite world-direction sky background'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   elif a.scope=='west-local':
    out['visibility']=p.evaluate("""()=>{const R=pudongReview;const names=['heritage-geometry','heritage-ground-prototype','source-bounded near-field physical plants','source-informed central axis lighting row','mapped-edge provisional river rail','infinite world-direction sky background','wet-ground-actual-mirrored-view'];return R.scene.children.map(o=>{const keep=o.isLight||names.includes(o.name)||(o.isMesh&&o.material?.uniforms?.pureSkyTexture);if(!keep)o.visible=false;return {name:o.name,keep:!!keep};});}""");save()
   else:assert p.evaluate('act34Review.prepareSkyline()')
   p.evaluate('mode=>act34Review.prepareAppearanceMode(mode)',a.mode)
   coords=p.evaluate('s=>act34Review.landStations[s]',a.station);look=coords[3:5]
   if a.heading is not None:look[0]=a.heading
   if a.pitch is not None:look[1]=a.pitch
   out['cameraEN']=coords[:3];out['look']=look;save()
   variants=['off','on']+(['restore'] if a.restore else [])
   for name in variants:
    out['runningVariant']=name;save();begin=time.monotonic()
    row=p.evaluate('''([s,m,look,on,gain])=>{const A=act34Review;A.setFinish56(true);A.setPalaceGain(gain);A.setPalaceBake(true);A.setPalaceBrick(true);A.setPeaceGain(96);A.setPeaceBake(true);A.setNorthFront(true);A.setSouthFront(true);A.setTerminusContext(true);A.setInland(true);A.setTerminusLOD('far');A.setWestDuskSky(true);A.setJialing(true);A.setNo61Retail(true);A.setInlandLOD(true);A.setContinuationReflection(true);A.setContinuationLamps(false);A.setPalaceTransom(true);A.setPalaceDisplay(true);A.setPalaceGrazing(on);A.resetExactRange();const view=A.select(s,m,.35,look);return {view,north:A.northFrontAudit(),lamps:A.continuationLampsAudit(),transom:A.palaceTransomAudit(),display:A.palaceDisplayAudit(),grazing:A.palaceGrazingAudit(),continuation:A.continuationReflectionAudit(),inlandLOD:A.inlandLODAudit(),retail61:A.no61RetailAudit(),jialing:A.jialingAudit(),skyPalette:A.westDuskSkyAudit(),terminus:A.terminusLODAudit(),south:A.southFrontAudit(),inland:A.inlandAudit(),finish:A.finish56Audit(),palace:A.palaceBakeAudit(),brick:A.palaceBrickAudit(),peace:A.peaceBakeAudit(),reflect:A.nanjingReflection35Audit(),range:A.exactRangeAudit()}}''',[a.station,a.mode,look,name=='on',a.palace_gain])
    row['variant']=name;row['softwareWallSeconds']=time.monotonic()-begin
    assert row['finish']['enabled'] and row['finish']['geometryUnchanged'] and row['finish']['sameMaterial'] and row['finish']['sameReflectorMaterial']
    assert all(row[k]['enabled'] for k in ['palace','brick','peace','inland','north','south'])
    lod=row['terminus']['review'];assert lod['enabled'] and not lod['autoLOD'] and not lod['nearVisible'] and lod['farVisible'] and lod['nearTriangles']==246880 and lod['farTriangles']==2030
    assert row['skyPalette']['enabled'] and row['skyPalette']['active']==(a.mode=='dusk')
    r=row['retail61']['review'];j=row['jialing'];assert r['enabled'] and not r['originalGlassVisible'] and not r['originalLobbyVisible'] and r['upperBackingByteExact'] and j['enabled'] and not j['sourceVisibility']['1196704492']
    il=row['inlandLOD'];assert il['verified'] and il['lod']['atlasReady'] and il['automatic'] and all(q['nearVisible']!=q['farVisible'] for q in il['lod']['rows'])
    rc=row['continuation']['review'];assert rc['prepared'] and rc['oneFramebuffer'] and rc['sourceGeometryUnchanged'] and rc['sourceVisible'] and rc['selected'] and rc['active']
    assert row['reflect']['activeTriangleCount']==row['reflect']['triangleCount']+rc['geometryAudit']['acceptedTriangles']
    la=row['lamps']['review'];assert not la['requested'] and not la['active'] and la['sourceVisible'] and la['fixture']['poles']==8 and la['fixture']['projectorCount']==6 and la['noNewShadows'] and la['routeUnchanged']
    ta=row['transom']['review'];assert ta['enabled'] and ta['visible']==(a.mode!='day') and ta['qualifiedSlots']==57
    da=row['display']['review'];assert da['enabled'] and da['active']==(a.mode!='day') and da['clippedSourceTriangles']==2
    ga=row['grazing']['review'];assert ga['enabled']==(name=='on') and ga['active']==(name=='on' and a.mode!='day') and ga['geometryUnchanged']
    assert row['reflect']['sharedReflector'] and row['reflect']['geometryUnchanged'] and abs(row['view']['eyeHeight']-1.65)<.002
    img=a.out/(name+'.png');img.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL('image/png').split(',')[1]")))
    row['sha256']=hashlib.sha256(img.read_bytes()).hexdigest()
    if name!='off':row['difference']=compare(a.out/'off.png',img)
    if name=='restore':assert row['difference']['exact']
    out['frames'].append(row);out['runningVariant']=None;save()
    print('V77 FRAME',name,row['view']['triangles'],row['view']['calls'],row.get('difference'),flush=True)
    assert not out['errors'] and not out['failed'] and not out['external']
   if a.restore:assert (out['frames'][0]['view']['triangles'],out['frames'][0]['view']['calls'])==(out['frames'][-1]['view']['triangles'],out['frames'][-1]['view']['calls'])
   assert len(out['atlasRequests'])==1
   out['actualPairQualified']=True;save()
  finally:save();p.close()
  b.close()
finally:s.shutdown();save()
