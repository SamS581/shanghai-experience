"""Rehydrate the exact geometry-only western architecture from verified Git tree and private texture pack."""
import argparse,hashlib,zipfile,subprocess,shutil,json
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--materials',type=Path,required=True);a=p.parse_args()
pins=json.loads(Path('reference/act34-heritage-v7-pins.json').read_text())
assert hashlib.sha256(a.materials.read_bytes()).hexdigest()==pins['materialsPack']['sha256']
assert subprocess.check_output(['git','rev-parse',pins['heritageCommit']+'^{tree}'],text=True).strip()==pins['heritageTree']
for f in ['heritage-geometry.js','reference/bund-heritage-source.json']:
 out=Path('.slice-components-v7')/f;out.parent.mkdir(parents=True,exist_ok=True)
 out.write_bytes(subprocess.check_output(['git','show',pins['heritageCommit']+':'+f]))
dst=Path('private-assets/heritage-v7/texture')
shutil.copytree('private-assets/heritage-v6/texture',dst,dirs_exist_ok=True)
with zipfile.ZipFile(a.materials) as z:
 for name in ['frontage-taiwan-v7.webp','frontage-bund18-v7.webp','frontage-nia-v7.webp']:
  (dst/name).write_bytes(z.read('texture/'+name))
print('exact heritage V7 rehydrated; original V6 untouched')
