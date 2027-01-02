"""Produce an additive V89 entry in a disposable, pinned root. No source overwrites."""
from pathlib import Path
import sys,hashlib,subprocess,shutil,json,tempfile
r=Path(sys.argv[1]).resolve()
here=Path(__file__).resolve().parent
def sha(f):return hashlib.sha256(f.read_bytes()).hexdigest()
def pin(n,h):
 assert sha(r/n)==h,n
 return (r/n).read_text()
def edit(s,a,b):
 assert s.count(a)==1,a
 return s.replace(a,b)
name='act34-roam-v89-ferry-cabin'
main=pin(name+'.js','657f2a806c565273b423b5d70281dd5be86f7120e05bb86a18c5910b8dca95fd')
html=pin(name+'.html','80efb4af4a683f5afe503a9fae6ced65f0c540eea9a2f602e8f98c0da4534d59')
preview=pin('pudong-preview-v49-smaa.js','a4bd6501ccdc0d22114dfe735ba76fa0e6cac33eeacae77f498e5e70262a78e7')
pin('node_modules/three/examples/jsm/objects/Water.js','2399cae3f8c446c745c17e60392e7d26d77e1e0b758ed9e40a0906025278c0c6')
pin('.slice-f10/ferry-water-f10-v2.js','738dabe8ffdc996d8b399d5e334c218a3fa0311532c548a95209769f53473b17')
pin('.slice-components-f09/ferry-wake-f09-v2.js','dec00cdc2c0c62edc17a73a34ed1abbcddc04804a8fc96d455108a1e99584d92')
assert sha(r/'private-assets/pudong-architectural-heroes-meshopt.glb')=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
expected={'3a8865435b058c2fbd2900aed1b6b6aed87529d8f54e7a63d97f3f8824124247':'58cd9bd3e22e7d98fa8f8652e3f8a2b78e2144b166c9ca0ac4ef1265315e2feb','9727dd02b99ad0406edfe384a767fa45d00bee53f631c69f5919fe954d44e699':'bfed2b2609c57bdc3fcf98817d6a4df295e0ed07a270aff92bc8cd150633c34c'}[sha(r/'peace-retail-v86.js')]
stem='v89-r7-'+expected[:8]
def bundle(n,out):
 subprocess.run(['node_modules/.bin/esbuild',n+'.js','--bundle','--format=esm','--minify','--outfile='+str(out)],cwd=r,check=True)
with tempfile.TemporaryDirectory() as d:
 f=Path(d)/'base.js'
 bundle(name,f)
 assert sha(f)==expected
assert sha(here.parent/'river/current.mjs')=='8ad281d1961ed773ef30dfaef7b0d46533259c5d75b6315a2cab7d8a8089a0a1'
folder=r/stem
folder.mkdir(exist_ok=True)
shutil.copy(here/'filtered.mjs',folder)
# Read the final water normal after F10 and F09, including the local ship wake.
(folder/'current.mjs').write_text(edit((here.parent/'river/current.mjs').read_text(),'.094*slope','.094*(-surfaceNormal.xz/max(.001,surfaceNormal.y))'))
preview="import {filtered} from './"+stem+"/filtered.mjs'\n"+edit(preview,'const architectureTrial=',"""if(params.get('riverR7')==='review'){
 if(!waterV4||!waterStudy)throw Error('R7 requires directional Water V4')
 window.riverR7=filtered(water)
}
const architectureTrial=""")
(r/(stem+'-preview.js')).write_text(preview)
main=edit(main,'./pudong-preview-v49-smaa.js','./'+stem+'-preview.js')
main=edit(main,'const f10=query.get', 'const f10=query.get')
idx=main.index('\n',main.index('const f10=query.get'))
main=main[:idx]+"""
if(window.riverR7){
 const mat=R.water.material
 if(!f09||!f10||!mat.fragmentShader.includes('f09WakeField')||!mat.fragmentShader.includes('f10Spectrum'))throw Error('R7 requires native F09 and F10')
 mat.fragmentShader=mat.fragmentShader.replaceAll('texture2D(mirrorSampler,','mirrorBase(mirrorSampler,')
 mat.needsUpdate=true
 window.riverR7.value=1
}
"""+main[idx:]
(r/(stem+'.js')).write_text(main)
(r/(stem+'.html')).write_text(edit(html,name+'.js',stem+'.js'))
bundle(stem,'staged-dist/'+stem+'.js')
print(stem)
