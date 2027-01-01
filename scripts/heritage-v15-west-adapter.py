"""Compile a west-only scoped candidate from exact previous source workspace; no raw reference photos in runtime."""
import argparse,shutil,subprocess
from pathlib import Path
ap=argparse.ArgumentParser();ap.add_argument('--base-join',type=Path,required=True);ap.add_argument('--repo',type=Path,required=True);ap.add_argument('--out',type=Path,required=True);a=ap.parse_args();a.repo=a.repo.resolve();a.base_join=a.base_join.resolve();a.out=a.out.resolve();shutil.copytree(a.base_join,a.out,symlinks=True,dirs_exist_ok=True)
comp=a.out/'.slice-components-v15canopy';(comp/'reference').mkdir(parents=True,exist_ok=True)
for n in ['heritage-canopy-v14.js','heritage-canopy-v15.js','heritage-street-v15.js','heritage-geometry.js']:shutil.copy2(a.repo/n,comp/n)
for n in ['bund-heritage-source.json','bund-heritage-road-v3.json','hero-canopy-v14.json','hero-canopy-v15.json']:shutil.copy2(a.repo/'reference'/n,comp/'reference'/n)
shutil.copy2(a.repo/'heritage-v15-west-preview.js',a.out/'heritage-v15-west-preview.js');(a.out/'heritage-v15-west-preview.html').write_text('<!doctype html><meta charset="utf-8"><title>V15 west-only vegetation diagnostic</title><style>body{margin:0;overflow:hidden}canvas{display:block}</style><script type="module" src="dist/heritage-v15-west-preview.js"></script>')
subprocess.run([str(a.out/'node_modules/.bin/esbuild'),'heritage-v15-west-preview.js','--bundle','--minify','--format=esm','--outfile=dist/heritage-v15-west-preview.js'],cwd=a.out,check=True)
