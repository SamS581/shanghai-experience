"""Rehydrate V46 source dependencies from exact V42 runtime + pinned Git objects.

Run at a clean calibration root with the verified V42 runtime already extracted
and V44/45/46 incremental builds and skyline pair restored. Git object lookup
may use GIT_DIR pointing at a separate read-only source clone (fetch pins first).
No private inputs are downloaded or written by this script.
"""
from pathlib import Path
import argparse,hashlib,json,re,subprocess
ap=argparse.ArgumentParser(__doc__);ap.add_argument("--fetch",action="store_true",help="Fetch exact pinned Git objects from origin into the source clone");a=ap.parse_args()
def sha(path): return hashlib.sha256(path.read_bytes()).hexdigest()
def git(*args):return subprocess.check_output(['git',*args])
def expect_tree(commit,tree):assert git('rev-parse',commit+'^{tree}').decode().strip()==tree,(commit,tree)
def restore(commit,directory,files):
    for name in files:
        f=Path(directory)/name;f.parent.mkdir(parents=True,exist_ok=True)
        data=git('show',commit+':'+name)
        if f.exists():assert f.read_bytes()==data,f'Conflicting dependency: {f}'
        else:f.write_bytes(data)
        assert git('hash-object',str(f))==git('rev-parse',commit+':'+name),name

assert sha(Path('manifest.json'))=='d1fc2aefd2f8700af2a0f7ab59bda94e883e402d7aba2d559141bcf5a463a940'
m=json.loads(Path('manifest.json').read_text())
for v,manifest_sha in [(44,'92144966cbb19d62d00a07f51dfb5eb1e31e3e54090724406078b9831939abd3'),(45,'57020d0d369a291201cdf3414de7fb48f2c58219e4aee4aeb26c291997d8f9ed'),(46,'6a19c003ba675ae950b7b376d2839c034f90013c9448630a0e8d5b917935f48e')]:
    p=Path(f'V{v}-runtime-files.json');assert sha(p)==manifest_sha,p
    for item in json.loads(p.read_text()):
        f=Path(item['path']);assert f.stat().st_size==item['bytes'] and sha(f)==item['sha256'],f
for n,bytes_,digest in [('skyline-atlas-lod-2048.glb',3565992,'274f9b220fcca94f222e5ca17c3fc0a82b37a6f334d5edc8ae535f831ee52ee9'),('skyline-atlas-full-exact.jpg',6939478,'a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2')]:
    p=Path('staged-skyline-assets')/n;assert p.stat().st_size==bytes_ and sha(p)==digest,p
if a.fetch:
    commits=set()
    def visit(v):
        if isinstance(v,dict):
            for k,x in v.items():
                if ('commit' in k.lower() or k in ('originalHeritage','candidateHeritage','ferryF01')) and isinstance(x,str) and re.fullmatch('[0-9a-f]{40}',x):
                    commits.add(x)
                else:visit(x)
        elif isinstance(v,list):
            for x in v:visit(x)
    for path in Path('reference').glob('act34*-pins.json'):visit(json.loads(path.read_text()))
    visit(m)
    missing=[sha for sha in sorted(commits) if subprocess.run(['git','cat-file','-e',sha+'^{commit}'],stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL).returncode]
    if missing:subprocess.run(['git','fetch','--depth=1','origin',*missing],check=True)
assert len(m['files'])==209,'Expected exact V42 runtime manifest'
for name,meta in m['files'].items():
    p=Path(name)
    assert p.is_file() and p.stat().st_size==meta['bytes'] and sha(p)==meta['sha256'],name
v=m['pins'];expect_tree(v['candidateHeritage'],v['candidateTree']);expect_tree(v['baseCommit'],v['baseTree'])
restore(v['originalHeritage'],'.slice-components',['heritage-geometry.js','heritage-ground.js','reference/bund-heritage-road.json','reference/bund-heritage-source.json'])
restore(v['ferryF01'],'.slice-components',['ferry.js','bund-frame.js','reference/bund-frame.json'])
restore(v['candidateHeritage'],'.slice-components-v6',['heritage-geometry.js','heritage-ground.js','heritage-street.js','heritage-plaza.js','reference/bund-heritage-road-v3.json','reference/bund-heritage-road.json','reference/bund-heritage-source.json'])
v=m['pins7'];expect_tree(v['heritageCommit'],v['heritageTree'])
restore(v['heritageCommit'],'.slice-components-v7',['heritage-geometry.js','reference/bund-heritage-source.json'])
for version in ('v10','v12','v14','v15','v16','v17','v18','v19','v20','v22','v23','v26','v27','v31','v32'):
    subprocess.run(['python',f'tools/restore_act34_{version}_components.py'],check=True)
print('V42 all 209 file hashes + all incremental and skyline pins verified; V46 source dependencies restored.')
