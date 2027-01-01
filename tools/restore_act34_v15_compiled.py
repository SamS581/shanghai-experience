"""Restore exact source dependencies and private assets from the verified V15 compiled archive.

This path avoids redownloading large original source packs solely to resume a
review build. It verifies the complete V15 ZIP, every internal payload hash,
and exact pinned Git source trees/blobs before restoring private assets.
Original capture/authoring packs remain necessary for rebuilding those assets.
Run from the root of dot/act3-4-calibration after cloning its commit history.
"""
from pathlib import Path, PurePosixPath
import argparse, hashlib, json, subprocess, zipfile

EXPECTED='634bc77472b7e65e47cbe213236d0eac29266c9de6a23319d7b58f083b0834c1'
parser=argparse.ArgumentParser();parser.add_argument('archive',type=Path);args=parser.parse_args()
root=Path.cwd()
assert hashlib.sha256(args.archive.read_bytes()).hexdigest()==EXPECTED,'archive differs from verified V15'
with zipfile.ZipFile(args.archive) as z:
    base='Act34RoamV15/'
    p=json.loads(z.read(base+'manifest.json'))
    for name,i in p['files'].items():
        path=PurePosixPath(name)
        assert not path.is_absolute() and '..' not in path.parts,name
        data=z.read(base+name)
        assert len(data)==i['bytes'] and hashlib.sha256(data).hexdigest()==i['sha256'],name
        if name.startswith(('private-assets/','heritage-v10-assets/')):
            target=root/name;target.parent.mkdir(parents=True,exist_ok=True)
            if target.exists():
                assert hashlib.sha256(target.read_bytes()).hexdigest()==i['sha256'],f'Existing asset differs: {name}'
            else:target.write_bytes(data)
    print(f'Verified all {len(p["files"])} compiled payloads and private assets.')

def git(*args):return subprocess.check_output(['git',*args])
def expect_tree(commit,tree):assert git('rev-parse',commit+'^{tree}').decode().strip()==tree

def restore(commit,directory,files):
    for name in files:
        f=Path(directory)/name;f.parent.mkdir(parents=True,exist_ok=True);data=git('show',commit+':'+name);f.write_bytes(data)
        assert git('hash-object',str(f))==git('rev-parse',commit+':'+name),name
v=p['pins'];expect_tree(v['candidateHeritage'],v['candidateTree']);expect_tree(v['baseCommit'],v['baseTree'])
restore(v['originalHeritage'],'.slice-components',['heritage-geometry.js','heritage-ground.js','reference/bund-heritage-road.json','reference/bund-heritage-source.json'])
restore(v['ferryF01'],'.slice-components',['ferry.js','bund-frame.js','reference/bund-frame.json'])
restore(v['candidateHeritage'],'.slice-components-v6',['heritage-geometry.js','heritage-ground.js','heritage-street.js','heritage-plaza.js','reference/bund-heritage-road-v3.json','reference/bund-heritage-road.json','reference/bund-heritage-source.json'])
v=p['pins7'];expect_tree(v['heritageCommit'],v['heritageTree']);restore(v['heritageCommit'],'.slice-components-v7',['heritage-geometry.js','reference/bund-heritage-source.json'])
for suffix in ['v10','v12','v14','v15']:
    subprocess.run(['python',f'tools/restore_act34_{suffix}_components.py'],check=True)
print('Verified all legacy and modern pin sources; exact V15 assets restored.')
