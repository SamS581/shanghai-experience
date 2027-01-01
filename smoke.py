from pathlib import Path
from playwright.sync_api import sync_playwright
import os
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':760,'height':428})
 errors=[]
 page.on('pageerror',lambda e:errors.append(str(e)))
 page.goto(Path('dist/Shanghai-Dusk-to-Neon.html').resolve().as_uri()+'?review')
 page.wait_for_function('!!window.review')
 page.evaluate("""()=>{
 const click=id=>document.getElementById(id).click()
 click('start'); click('guide');review.draw()
 if(review.p.s<=0)throw Error('guide failed')
 click('thread');click('photo');click('photo')
 if(!document.querySelector('#strip img'))throw Error('photo missing')
 review.goto(3);Object.assign(review.p,{boat:81.99,s:504.5});review.draw()
 review.goto(4);Object.assign(review.p,{lift:14.999,s:651});review.draw()
 Object.assign(review.p,{s:656.99,lift:15});click('guide');review.draw()
 if(document.getElementById('dial').hidden)throw Error('dial locked')
 }""")
 assert not errors,errors
 print('Offline start, drift, postcard, ferry, lift, unlock passed')
 b.close()
