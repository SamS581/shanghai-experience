from pathlib import Path
from PIL import Image
import hashlib,sys,subprocess,shutil
base=Path(sys.argv[1]);p=Path('private')
def pin(f,sha):
 assert hashlib.sha256(f.read_bytes()).hexdigest()==sha,f
 return f
for role,sha in zip(['neutral','normal','roughness'],['b908466a5628c1a915e0c57318d2201a097025088bd89e289b34ded53ea92810','72ad536324e3cbfad722463d56dab696beb033faa73cd9254f6deff896be3395','bc4c8817218b04bc8aa001ef02e73adf4e748b86da12ebfbafbcb352e96e6a0d']):
 im=Image.open(pin(base/f'private-assets/heritage-v7/texture/granite_tile_04_{role}.webp',sha)).convert('RGB')
 if role=='roughness':
  ch=im.getchannel('R')
  im=Image.merge('RGB',[ch,ch,Image.new('L',im.size)])
 im.save(p/(role+'.png'))
shutil.copy(pin(base/'private-assets/lighting-v30/derived/dusk-relative.hdr','fa77b65318f6a6ddbe542f03ebceb523be0e78ccf1a30ca971e50eabef0b119a'),p/'dusk.hdr')
for role in ['neutral','roughness','normal','ao','bounce']:
 options=['-q','235'] if role=='neutral' else ['-linear','-uastc','-uastc_level','2','-ktx2_zstandard_level','6']
 subprocess.run(['node_modules/basisu/bin/linux/x64/basisu','-ktx2','-mipmap',*options,'-file',p/(role+'.png'),'-output_file',p/(role+'.ktx2')],check=True)
