"""Render diagnostic after running the command in ACT3-HERITAGE.md; no source imagery."""
import argparse, json
from pathlib import Path
from playwright.sync_api import sync_playwright
parser=argparse.ArgumentParser()
parser.add_argument('--browser',default=None)
parser.add_argument('--url',default='http://127.0.0.1:8789')
parser.add_argument('--out',default='private/proofs')
parser.add_argument('--variant-comparison',action='store_true')
parser.add_argument('--block-comparison',action='store_true')
args=parser.parse_args()
out=Path(args.out);out.mkdir(parents=True,exist_ok=True)
records=[]
with sync_playwright() as p:
    browser=p.chromium.launch(executable_path=args.browser,args=['--no-sandbox','--disable-dev-shm-usage','--use-angle=swiftshader','--enable-unsafe-swiftshader'])
    views=[(site,eye,0,variant,wet) for site,eye in [('peace',0),('peace',1),('corner',1),('customs',0)] for variant in [1,2] for wet in [1]] if args.variant_comparison else [(site,eye,baseline,1,1) for site,eye in [('peace',0),('corner',1),('customs',0),('customs',1)] for baseline in ([0,1] if eye==0 else [0])]
    if args.variant_comparison:views.append(('peace',0,0,2,0))
    if args.block_comparison:views=[(site,eye,0,variant,1) for site,eye in [('customs',0),('block',0),('block',1),('hsbc',0)] for variant in [2,3]]
    for site,eye,baseline,variant,wet in views:
            page=browser.new_page(viewport={'width':1024,'height':768})
            errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            page.goto(f'{args.url}/heritage-preview.html?site={site}&eye={eye}&baseline={baseline}&variant={variant}&wet={wet}')
            page.wait_for_function('window.renderOK===true',timeout=90000)
            file=(f'{site}-{eye}-v{variant}' + ('-dry' if not wet else '') + '.png') if args.variant_comparison or args.block_comparison else f'{site}-{eye}-{baseline}.png'
            page.screenshot(path=out/file)
            assert not errors,errors
            records.append({'file':file,**page.evaluate('window.stats')})
            page.close()
    if args.block_comparison:
        for pose in ['bank','palace']:
            page=browser.new_page(viewport={'width':800,'height':1200});errors=[]
            page.on('pageerror',lambda e: errors.append(str(e)))
            page.on('console',lambda msg:errors.append(msg.text) if msg.type=='error' else None)
            page.goto(f'{args.url}/heritage-preview.html?site=peace&variant=3&pose={pose}')
            page.wait_for_function('window.renderOK===true',timeout=90000)
            file=f'{pose}-conditional-pose.png';page.screenshot(path=out/file);assert not errors,errors
            records.append({'file':file,**page.evaluate('window.stats')});page.close()
    browser.close()
(out/'views.json').write_text(json.dumps(records,indent=2))
