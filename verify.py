"""Render fixed viewpoints through production HTTP entry; actual visual review still mandatory."""
import argparse,base64,json,os
from pathlib import Path
from PIL import Image,ImageChops,ImageStat
from playwright.sync_api import sync_playwright
from tools.http_review import app_server
def tile_ssim(a,b):
    # Standard luminance SSIM on nonoverlapping 8x8 windows, independent of color MAE.
    a,b=a.convert('L'),b.convert('L'); scores=[]; c1=(.01*255)**2;c2=(.03*255)**2
    for y in range(0,a.height,8):
        for x in range(0,a.width,8):
            box=(x,y,min(x+8,a.width),min(y+8,a.height))
            A=list(a.crop(box).getdata());B=list(b.crop(box).getdata());n=len(A)
            ma=sum(A)/n;mb=sum(B)/n
            va=sum((v-ma)**2 for v in A)/n;vb=sum((v-mb)**2 for v in B)/n
            cov=sum((u-ma)*(v-mb) for u,v in zip(A,B))/n
            scores.append(((2*ma*mb+c1)*(2*cov+c2))/((ma*ma+mb*mb+c1)*(va+vb+c2)))
    return sum(scores)/len(scores)
p=argparse.ArgumentParser()
p.add_argument('--corner',action='store_true');p.add_argument('--shops',action='store_true')
p.add_argument('--extended',action='store_true');p.add_argument('--golden',type=Path)
p.add_argument('--record-only',action='store_true',help='Measure known failing budgets without selecting/promoting; errors remain hard failures.')
a=p.parse_args()
views=[(0,0,.51,.342)]
if a.shops: views=[(0,6,-1.03,.12),(0,12,-1.57,.14),(0,29,-1.9,.05),(0,50,-.97,.18),(0,16,.22,-.38)]
elif a.corner:views.extend([(0,14,.91,.41),(0,31,1.53,.32),(0,4,.02,.1)])
else:views.extend([(1,132,-.49,.12),(2,260,0,.2),(2,353,-.87,.17),(2,425,.87,.12),(3,490,0,.17),(4,565,.6,.48),(5,657,3.14,-.46)])
prefix='shop' if a.shops else 'corner' if a.corner else 'route'
jobs=[(f'{prefix}-{s}',i,s,yaw,pitch,0,0,0) for i,s,yaw,pitch in views]
if a.extended:
    # Detail probes at 0.6–1.2m above native support, not locomotion mode.
    jobs += [('contact-wukang-patio',0,16,.22,-.38,-.75,0,0),('contact-wukang-curb',0,6,-1.03,-.20,-.9,0,0),
             ('contact-yuyuan-rail',1,132,-.49,-.25,-.65,0,0),('contact-ferry-stanchion',3,489,-.47,-.25,-.60,0,0),
             ('grazing-wukang',0,20,-1.36,-.17,0,0,0),('grazing-bund',2,353,-.87,-.20,0,0,0)]
    for label,i,s,yaw,pitch in [('wukang',0,14,.91,.41),('bund',2,353,-.87,.17)]:
        for dial,mood in enumerate(['afternoon','golden-dusk','post-rain','night'],1):
            jobs += [(f'{label}-{mood}',i,s,yaw,pitch,0,dial,0),(f'{label}-{mood}-shift',i,s,yaw,pitch,0,dial,.6)]
Path('review').mkdir(exist_ok=True); errors=[];failed=[];external=[];reports=[];violations=[]
with app_server() as base,sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
    w,h=(1040,585) if a.corner or a.shops else (800,450)
    page=browser.new_page(viewport={'width':w,'height':h})
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.on('requestfailed',lambda r:failed.append(r.url))
    page.on('request',lambda r:external.append(r.url) if not r.url.startswith((base,'data:','blob:')) else None)
    page.goto(base+'?review');page.wait_for_function('!!window.review',timeout=20000);page.evaluate('review.start()')
    for name,i,s,yaw,pitch,yoff,dial,xoff in jobs:
        counts=page.evaluate("""([i,s,a,b,yoff,dial,xoff])=>{
          review.goto(i);Object.assign(review.p,{s,boat:i===3?41:review.p.boat});
          document.querySelector('#dial').selectedIndex=dial;
          review.look(a,b);review.draw(0);
          if(yoff||xoff){review.cam.position.y+=yoff;review.cam.position.x+=xoff;review.renderer.render(review.scene,review.cam)}
          return {render:{...review.renderer.info.render},memory:{...review.renderer.info.memory},eye:review.cam.position.toArray(),dial}
        }""",[i,s,yaw,pitch,yoff,dial,xoff])
        r=counts['render']; assert r['triangles']>0,(name,r)
        if r['triangles']>1000000 or r['calls']>250: violations.append((name,r))
        data=page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.94).split(',')[1]")
        path=Path(f'review/{name}.jpg');path.write_bytes(base64.b64decode(data))
        if a.golden and (a.golden/path.name).exists():
            golden=Image.open(a.golden/path.name).convert('RGB');current=Image.open(path).convert('RGB')
            if current.size==golden.size:
                d=ImageChops.difference(current,golden);counts['golden_mean_abs_rgb']=sum(ImageStat.Stat(d).mean)/3; counts['golden_tile_ssim']=tile_ssim(current,golden)
            else: counts['golden_size_mismatch']=[golden.size,current.size]
        reports.append(dict(name=name,**counts));print(name,counts,flush=True)
    browser.close()
Path(f'review/{prefix}'+('-extended' if a.extended else '')+'-report.json').write_text(json.dumps(dict(views=reports,budget_violations=violations,errors=errors,failed=failed,external=external,record_only=a.record_only),indent=2)+'\n')
assert not errors and not failed and not external,(errors,failed,external)
if not a.record_only:assert not violations,violations
