from pathlib import Path
import hashlib,sys,subprocess,shutil
r=Path(sys.argv[1]).resolve()
here=Path(__file__).resolve().parent
for n,h in [('pudong-river-chop.js','b08e9aae7a7e8c7a0ea03358e520af9e102c245668a3f0576a20ff623595a768'),('pudong-river-refl-v4.js','bf74dd41c7811cb90fa5ab833489b140ce2bb5b5b5c8a48f640b1fe490c2c5fe'),('pudong-atmospheric-study.js','86f997b8b2c503e7d01a10bf4ac84e89557bbb302e882232a218d4217b3c62fd')]:
 assert hashlib.sha256((r/n).read_bytes()).hexdigest()==h
subprocess.run([sys.executable,here.parent/'pearl/build.py',r],check=True)
shutil.copy(here/'current.mjs',r)
s=(r/'pearl-preview.js').read_text()
k='const architectureTrial='
assert s.count(k)==1
(r/'river-preview.js').write_text("import {riverTrial} from './current.mjs';\n"+s.replace(k,"window.currentPower=riverTrial(water);power.value=1;"+k))
for ext in ['html','js']:
 (r/f'river-review.{ext}').write_text((r/f'pearl-review.{ext}').read_text().replace('pearl-preview','river-preview').replace('pearl-review.js','river-review.js'))
subprocess.run(['node_modules/.bin/esbuild','river-review.js','--bundle','--minify','--format=esm','--outfile=staged-dist/river-review.js'],cwd=r,check=True)
