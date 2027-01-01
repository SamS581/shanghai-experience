from tools.http_review import app_server
import sys
"""Render packed HTML at translated passenger positions, with no external assets."""
from pathlib import Path
import os
from playwright.sync_api import sync_playwright
Path('review').mkdir(exist_ok=True)
with app_server() as base, sync_playwright() as pw:
    browser=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),
        args=['--no-sandbox','--enable-unsafe-swiftshader'])
    page=browser.new_page(viewport={'width':1280,'height':720})
    errors=[]
    page.on('pageerror',lambda e: errors.append(str(e)))
    page.on('console',lambda m: errors.append(m.text) if m.type=='error' else None)
    page.goto((Path('dist/Shanghai-Dusk-to-Neon.html').resolve().as_uri() if '--offline' in sys.argv else base)+'?review')
    page.wait_for_function('!!window.review',timeout=20000)
    page.evaluate("review.start();document.querySelectorAll('header,nav,#caption,#joy').forEach(el=>el.hidden=true)")
    for s,x,t,yaw in [(474,0,0,0),(481,-.8,0,-.23),(489,-1,36,-.47),(493,1.8,52,-1.23),(501.9,1,71,-.86),(504,0,82,0)]:
        eye=page.evaluate("""([s,x,boat,a])=>{
          review.goto(3)
          Object.assign(review.p,{s,x,boat})
          review.look(a,-.12)
          review.draw()
          return review.cam.position.toArray()
        }""",[s,x,t,yaw])
        print(s,eye,flush=True)
        page.screenshot(path=f'review/ferry-{s}.jpg',quality=93)
    browser.close()
    assert not errors,errors
