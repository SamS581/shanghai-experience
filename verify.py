import os
from playwright.sync_api import sync_playwright
from pathlib import Path
import http.server, threading
server=http.server.ThreadingHTTPServer(('127.0.0.1',0),http.server.SimpleHTTPRequestHandler)
threading.Thread(target=server.serve_forever,daemon=True).start()
Path('review').mkdir(exist_ok=True)
with sync_playwright() as pw:
 b=pw.chromium.launch(executable_path=os.getenv('CHROME','/tmp/chromium'),args=['--no-sandbox','--enable-unsafe-swiftshader'])
 page=b.new_page(viewport={'width':800,'height':450})
 page.on('pageerror',lambda e: print(e))
 page.on('console',lambda m:print(m.text[:320]) if m.type=='error' else None)
 page.goto('http://127.0.0.1:%s/?review'%server.server_port)
 page.wait_for_function('!!window.review',timeout=12000)
 page.evaluate('review.start()')
 for i,s,yaw,pitch in [(0,0,.29,.29),(1,132,-.49,.12),(2,260,0,.2),(2,353,-.87,.17),(2,425,.87,.12),(3,490,0,.17),(4,565,.6,.48),(5,657,3.14,-.46)]:
  print(s,page.evaluate('''async ([i,s,a,b])=>{review.goto(i);Object.assign(review.p,{s,boat:i===3?41:review.p.boat});review.look(a,b);review.draw();return review.renderer.info.render}''',[i,s,yaw,pitch]),flush=True)
  import base64
  Path('review/v2-%s.jpg'%s).write_bytes(base64.b64decode(page.evaluate("document.querySelector('canvas').toDataURL('image/jpeg',.92).split(',')[1]")))
 b.close()
