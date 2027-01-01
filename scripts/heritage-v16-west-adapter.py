"""Compile independent scoped source comparison from exact verified component checkout restored after cloud reset. Root code remains read-only. Prior CC0 leaf asset overlay extracted first."""
import argparse,shutil,subprocess
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--base-join',type=Path,required=True);ap.add_argument('--repo',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.repo=a.repo.resolve();a.base_join=a.base_join.resolve();a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True)
for q in ['bund-frame.js','joined-terrain.js','act34-west-context.js']:
 shutil.copy2(a.base_join/q,a.out/q)
for q in ['.slice-components','.slice-components-v6','.slice-components-v9','.slice-components-v10','reference']:
 src=a.base_join/q;dst=a.out/q
 if dst.exists():continue
 shutil.copytree(src,dst,symlinks=True)
for q in ['node_modules','private-assets','heritage-v12-assets','heritage-v10-assets']:
 dst=a.out/q
 if not dst.exists():dst.symlink_to(a.base_join/q,target_is_directory=True)
# Exact prior committed wetstone source and patterns, rather than potentially newer root module.
v12=a.out/'.slice-components-v12stone';(v12/'reference').mkdir(parents=True,exist_ok=True);shutil.copy2(a.repo/'heritage-wetstone-v12.js',v12/'heritage-wetstone-v12.js');shutil.copy2(a.repo/'reference/heritage-v12-stripes.json',v12/'reference/heritage-v12-stripes.json')
comp=a.out/'.slice-components-v16canopy';(comp/'reference').mkdir(parents=True,exist_ok=True)
for n in ['heritage-canopy-v16.js','heritage-canopy-v15.js','heritage-street-v15.js','heritage-geometry.js']:shutil.copy2(a.repo/n,comp/n)
for n in ['bund-heritage-source.json','bund-heritage-road-v3.json','hero-canopy-v16.json','hero-canopy-v15.json']:shutil.copy2(a.repo/'reference'/n,comp/'reference'/n)
shutil.copy2(a.repo/'heritage-v16-west-preview.js',a.out/'heritage-v16-west-preview.js');(a.out/'heritage-v16-west-preview.html').write_text('<!doctype html><meta charset="utf-8"><title>V16 west-only vegetation diagnostic</title><style>body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="dist/heritage-v16-west-preview.js"></script>')
subprocess.run([str(a.out/'node_modules/.bin/esbuild'),'heritage-v16-west-preview.js','--bundle','--minify','--format=esm','--outfile=dist/heritage-v16-west-preview.js'],cwd=a.out,check=True)
