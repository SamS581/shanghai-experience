from pathlib import Path
import hashlib,sys,subprocess,shutil
r=Path(sys.argv[1]).resolve()
here=Path(__file__).resolve().parent
assert hashlib.sha256((here.parent/'river/current.mjs').read_bytes()).hexdigest()=='8ad281d1961ed773ef30dfaef7b0d46533259c5d75b6315a2cab7d8a8089a0a1'
subprocess.run([sys.executable,here.parent/'river/build.py',r],check=True)
shutil.copy(here/'filtered.mjs',r)
s=(r/'river-preview.js').read_text().replace("import {riverTrial} from './current.mjs'","import {filtered} from './filtered.mjs'").replace("window.currentPower=riverTrial(water);","window.filterTrial=filtered(water,{benchmark:true});filterTrial.power.value=1;")
(r/'filtered-preview.js').write_text(s)
for ext in ['html','js']:
 (r/f'filtered-review.{ext}').write_text((r/f'river-review.{ext}').read_text().replace('river-preview','filtered-preview').replace('river-review.js','filtered-review.js'))
subprocess.run(['node_modules/.bin/esbuild','filtered-review.js','--bundle','--minify','--format=esm','--outfile=staged-dist/filtered-review.js'],cwd=r,check=True)
