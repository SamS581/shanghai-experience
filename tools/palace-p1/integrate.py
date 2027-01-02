"""Run once against a scratch copy. Emit new entry and bundle, leave pinned V52 intact."""
from pathlib import Path
import hashlib,subprocess,sys,shutil
r=Path(sys.argv[1]).resolve()
def source(name,sha):
 b=(r/name).read_bytes()
 assert hashlib.sha256(b).hexdigest()==sha,name
 return b.decode()
entry='act34-roam-v52-peace-warm'
main=source(entry+'.js','026f578df80e57d42a683b0cdea3aa0e38bc3765ba2affa2fff648373f70b51e')
hn=source('.slice-hn1/heritage-geometry-hn1.js','13b770171514ab19453f4b0893f197106844162d8ceb61e731130744d10db690')
front=source('nanjing-hotel-approach-v42.js','e317f0758430ab38ef2295414be3d7ec290d3822c68109207d5235ffc7da0054')
def edit(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
folder=r/'palace-p2';folder.mkdir()
for f in ['native.mjs','anchor.mjs','private/insert.glb']:shutil.copy(f,folder)
hn="import {markBay,retainRanges} from '../palace-p2/native.mjs'\n"+edit(hn,'list.push(g);current.batch','markBay(g);list.push(g);current.batch')
hn=edit(hn,'group.add(o);for(const g of list)','group.add(o);retainRanges(o,list);for(const g of list)')
(r/'.slice-hn1/heritage-p2.js').write_text(hn)
old='retailV41.emit(f,o,{box,append,glyphSign,glass:palaceWindowGlass})'
(r/'approach-p2.js').write_text("import {retailScope} from './palace-p2/native.mjs'\n"+edit(front,old,'retailScope(o,palaceWindowGlass,()=>'+old+')'))
(r/'reflection-p2.js').write_text(edit(source('peace-hotel-reflection-v42.js','0ee83805c3291a7788cec0d05bc8ed7745dcf40f8062faadcbe271d5aea85a85'),'nanjing-hotel-approach-v42.js','approach-p2.js'))
main=edit(edit(main,'heritage-geometry-hn1.js','heritage-p2.js'),'peace-hotel-reflection-v42.js','reflection-p2.js')
main="import {install} from './palace-p2/native.mjs'\n"+edit(main,'const setC13=customsLight(wgroup)',"""const setC13=customsLight(wgroup)
const p2=query.get('palaceP2')==='1'?await install({scene,wgroup,worldEN}):null
if(p2)window.p2=p2""")
main=edit(main,'function drawWithProbe(...args){','function drawWithProbe(...args){p2?.mode(args[5]);')
(r/'palace-p2.js').write_text(main)
(r/'palace-p2.html').write_text(edit(source(entry+'.html','25ae04af8d1fe30bc8c45b16ea191cc37b4a746c3292132484ee5ce47bd7c294'),entry+'.js','palace-p2.js'))
subprocess.run(['node_modules/.bin/esbuild','palace-p2.js','--bundle','--format=esm','--minify','--outfile=staged-dist/palace-p2.js'],cwd=r,check=True)
