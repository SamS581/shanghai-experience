from pathlib import Path
import hashlib,sys,shutil,subprocess
r=Path(sys.argv[1]).resolve()
def pin(n,h):
 b=(r/n).read_bytes()
 assert hashlib.sha256(b).hexdigest()==h,n
 return b
pin('private-assets/pudong-architectural-heroes-meshopt.glb','71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef')
pin('pudong-night-materials.js','e859b5e0df266b1c0ee2caf88f1e8a14df28df66eeab4ca362ff2a20692a7e64')
preview=pin('pudong-preview-v49-smaa.js','a4bd6501ccdc0d22114dfe735ba76fa0e6cac33eeacae77f498e5e70262a78e7').decode()
root=pin('act34-roam-v52-peace-warm.js','026f578df80e57d42a683b0cdea3aa0e38bc3765ba2affa2fff648373f70b51e').decode()
shutil.copy(Path(__file__).with_name('pearl.mjs'),r)
k='attachLocalPhotoLight(night,m.name,localPhoto,night.userData.neonPhase)'
assert preview.count(k)==1
(r/'pearl-preview.js').write_text("import {pearl,power} from './pearl.mjs';window.pearlPower=power;\n"+preview.replace(k,'pearl('+k+',m.name)'))
flags=root[root.index('window.PUDONG_CONTEXT_TRIAL=true'):root.index('window.act34BootTrace=')]
(r/'pearl-review.js').write_text("const query=new URLSearchParams(location.search),eastNew=true,eastEnhanced=true;\n"+flags+"\nawait import('./pearl-preview.js');")
(r/'pearl-review.html').write_text((r/'act34-roam-v52-peace-warm.html').read_text().replace('act34-roam-v52-peace-warm.js','pearl-review.js'))
subprocess.run(['node_modules/.bin/esbuild','pearl-review.js','--bundle','--minify','--format=esm','--outfile=staged-dist/pearl-review.js'],cwd=r,check=True)
