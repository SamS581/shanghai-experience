"""Measure actual HTTP content lengths and visual parity on a restored build."""
from playwright.sync_api import sync_playwright
from pathlib import Path
import json,os,base64,subprocess,argparse
from PIL import Image
import numpy as np
ap=argparse.ArgumentParser()
ap.add_argument('--out',type=Path,required=True)
ap.add_argument('--reference',type=Path)
ap.add_argument('--walkers',action='store_true')
ap.add_argument('--optics',action='store_true')
ap.add_argument('--boot-only',action='store_true')
a=ap.parse_args()
a.out.mkdir(parents=True,exist_ok=True)
q='bootonly=1'
server=subprocess.Popen(['node','tools/serve-act34-v48.mjs'],stdout=subprocess.PIPE,text=True)
r={'responses':[],'errors':[],'frames':[],'failed':[],'external':[],'scope':'all','nativeOnly':a.boot_only}
def save():
 (a.out/'report.json').write_text(json.dumps(r,indent=2))
def response(res):
 if res.url.startswith(('blob:','data:')):return
 if not res.url.startswith(url.rsplit('/',1)[0]+'/'):r['external'].append(res.url)
 if res.status!=200:print('HTTP',res.status,res.url,flush=True)
 if res.status!=200:r['errors'].append([res.url,res.status])
 r['responses'].append(dict(path=res.url.split('?')[0].split('/',3)[-1],bytes=int(res.headers['content-length']),encoding=res.headers.get('content-encoding','identity')))
def total():return sum(x['bytes'] for x in r['responses'])
try:
 url=server.stdout.readline().strip()
 if not a.walkers:url=url.replace('v50.html','v48.html')
 else:assert 'v50.html' in url and not a.optics
 with sync_playwright() as pw:
  b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--use-angle=swiftshader','--disable-gpu-watchdog','--num-raster-threads=2'])
  p=b.new_page(viewport={'width':640,'height':410})
  p.on('response',response)
  p.on('pageerror',lambda e:print('ERROR',e,flush=True))
  p.on('pageerror',lambda e:r['errors'].append(str(e)))
  p.on('console',lambda e:r['errors'].append(e.text) if e.type=='error' else None)
  p.on('requestfailed',lambda req:r['failed'].append(req.url))
  p.goto(url+'?'+q,wait_until='domcontentloaded')
  p.wait_for_function('!!window.act34Review?.surfaceAudit',timeout=180000)
  p.wait_for_load_state('networkidle')
  r['cold']=total()
  sizes={x['path']:x['decodedBytes'] for x in json.load(open('v48-private/manifest.json'))['assets']}
  r['httpTransferDeclaredBytes']=sum(sizes[x['path']] for x in r['responses'])
  r['responseCountAtBoot']=len(r['responses'])
  r['before']=p.evaluate('act34Review.surfaceAudit()')
  print('cold',r['cold'],r['before'],r['errors'][:2],flush=True);save()
  assert r['before']['families']==10 and not r['before']['fallbacks'] and not r['errors']
  def render(stage,station='nanjingMid',mode='dusk',pitch=-15):
   p.evaluate(Path('tools/v48-pass-audit.js').read_text())
   v=p.evaluate("""([station,mode,pitch])=>{const A=act34Review;A.setWetFilm47(true);A.resetExactRange();return A.select(station,mode,.35,[80,pitch])}""",[station,mode,pitch])
   dest=a.out/(stage+'.png')
   dest.write_bytes(base64.b64decode(p.evaluate("document.querySelector('canvas').toDataURL().split(',')[1]")))
   assert p.evaluate('pudongReview.renderer.getContext().getError()')==0
   row={'passes':p.evaluate('endSubmissionTrace()'),'stage':stage,'view':v,'bodyBytes':total()}
   for k in ('calls','triangles'):assert sum(x[k] for x in row['passes'])==v[k]
   if a.reference and stage in ('first','exact','clip','lod','restored'):
    x=np.array(Image.open(dest).convert('RGB'),dtype=int)
    y=np.array(Image.open(a.reference).convert('RGB'),dtype=int)
    row.update(maxError=int(abs(x-y).max()),mae=float(abs(x-y).mean()),changed=int((x!=y).any(2).sum()))
   r['frames'].append(row);save();print(stage,row.get('changed'),row['bodyBytes'],flush=True)
   assert abs(v['eyeHeight']-1.65)<.002 and not r['errors']
  if not a.boot_only:render('first')
  assert p.evaluate('act34Review.prepareSurfaces()')
  assert p.evaluate('act34Review.prepareSkyline()')
  r['after']=p.evaluate('act34Review.surfaceAudit()')
  assert r['after']['ready'] and r['after']['live']==r['after']['changed']
  r['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()')
  r['full']=total();print('full',r['full'],r['after'],flush=True)
  if not a.boot_only:
   render('exact')
   if a.reference:assert r['frames'][-1]['changed']==0
  if a.walkers:
   assert p.evaluate('act34Review.prepareWalkers()')
   r['actors']=p.evaluate('''()=>Array.from({length:48},(_,i)=>{const w=act34Review.walkers();w.update(i/24);return w.audit()})''')
   r['maxFootError']=max(abs(x['footError']) for frame in r['actors'] for x in frame)
   r['actorsTotalBytes']=total()-r['full']
   r['resourceBudgetBeforeActors']=r['resourceBudget']
   r['resourceBudget']=p.evaluate('pudongReview.resourceBudgetAudit()')
   print('foot error',r['maxFootError'],'actor transfer',r['actorsTotalBytes'],flush=True);save()
   assert r['maxFootError']<.025
   if not a.boot_only:
    render('pedestrians')
    render('entry','nanjingStart','dusk',0)
    p.evaluate("act34Review.prepareAppearanceMode('day')")
    render('day','nanjingMid','day',0)
    p.evaluate("act34Review.prepareAppearanceMode('night')")
    render('night','nanjingMid','night',0)
  if a.optics:
   assert a.reference and not a.boot_only
   for name,k,args in [('nanjing-reflection-clip-v49','clip',"R.scene,R.scene.getObjectByName('wet-ground-actual-mirrored-view')"),('bank-leaf-lod-v49','lod',"R.renderer,R.scene.getObjectByName('Prior-bank planting appearance trial')")]:
    module=Path(name+'.js').read_text().replace('export function','function')
    p.evaluate('()=>{const R=pudongReview;window.'+k+'=('+module+')('+args+');}')
   for key in ['clip','lod','restored']:
    p.evaluate('k=>{clip.setEnabled(k!=="restored");lod.setEnabled(k==="lod")}',key)
    render(key)
    r['frames'][-1]['audit']=p.evaluate('()=>[clip.audit(),lod.audit()]')
   assert not r['frames'][-1]['changed']
  assert not r['errors'] and not r['failed'] and not r['external'] and r['cold']<=12*1024**2
  b.close()
finally:
 save();server.terminate();server.wait()
