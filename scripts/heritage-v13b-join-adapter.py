"""Generate V13b material correction in an isolated existing V13 checkout.
All original runtime files and geometry preserved."""
from pathlib import Path
import argparse,hashlib,shutil
p=argparse.ArgumentParser();p.add_argument('isolated_checkout',type=Path);a=p.parse_args();d=a.isolated_checkout.resolve();src=Path(__file__).resolve().parents[1]
c=d/'.slice-components-v13canopy';c.mkdir(exist_ok=True);shutil.copyfile(src/'heritage-canopy-v13b.js',c/'heritage-canopy-v13b.js')
f=d/'act34-heritage-canopy-v13.js';s=f.read_text();assert "addHeritageCanopyV13(planting" in s
print('V13 source SHA',hashlib.sha256(f.read_bytes()).hexdigest())
s=s.replace("addHeritageCanopyV13} from './.slice-components-v13canopy/heritage-canopy-v13.js'","addHeritageCanopyV13b} from './.slice-components-v13canopy/heritage-canopy-v13b.js'").replace("addHeritageCanopyV13(planting","addHeritageCanopyV13b(planting")
(d/'act34-heritage-canopy-v13b.js').write_text(s)
(d/'act34-heritage-canopy-v13b.html').write_text((d/'act34-heritage-canopy-v13.html').read_text().replace('dist/act34-heritage-canopy-v13.js','dist/act34-heritage-canopy-v13b.js'))
