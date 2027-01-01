"""Reproduce exact shared image3 codec candidates with pinned KTX Software.
Khronos archive SHA verified by the project's foundation installation script."""
import argparse,hashlib,json,os,struct,subprocess
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--glb',required=True,type=Path);p.add_argument('--ktx-root',required=True,type=Path);p.add_argument('--out',required=True,type=Path);p.add_argument('--threads',type=int,default=2);p.add_argument('--include-rdo025',action='store_true');p.add_argument('--rdo-only',action='store_true');a=p.parse_args()
a.out=a.out.resolve();a.out.mkdir(parents=True,exist_ok=True);ktx=a.ktx_root.resolve();env={**os.environ,'LD_LIBRARY_PATH':str(ktx/'lib')};cli=ktx/'bin/ktx';toktx=ktx/'bin/toktx'
v=subprocess.check_output([str(cli),'--version'],env=env,text=True);assert 'v4.4.2' in v,v
b=a.glb.read_bytes();sha=lambda q:hashlib.sha256(q).hexdigest();assert sha(b)=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef';n=struct.unpack_from('<I',b,12)[0];g=json.loads(b[20:20+n]);view=g['bufferViews'][g['images'][3]['bufferView']];off=28+n+view['byteOffset'];payload=b[off:off+view['byteLength']];assert sha(payload)=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2';src=a.out/'original-4236-private.jpg';src.write_bytes(payload)
variants=[('uastc-q2',['--encode','uastc','--uastc_quality','2','--zcmp','8']),('etc1s-q255',['--encode','etc1s','--qlevel','255','--clevel','2'])]
rdo=('uastc-rdo025',['--encode','uastc','--uastc_quality','2','--uastc_rdo_l','0.25','--zcmp','8'])
if a.rdo_only:variants=[rdo]
elif a.include_rdo025:variants.append(rdo)
for name,opts in variants:
 out=a.out/('4236-'+name+'.ktx2');dec=a.out/('4236-'+('rdo025' if name.endswith('rdo025') else name.split('-')[0])+'-decoded-private.png');cmd=[str(toktx),'--t2',*opts,'--genmipmap','--assign_oetf','srgb','--assign_primaries','bt709','--target_type','RGB','--threads',str(a.threads),'--upper_left_maps_to_s0t0','--',str(out),str(src)];subprocess.run(cmd,env=env,check=True)
 subprocess.run([str(cli),'validate','--gltf-basisu',str(out)],env=env,check=True);subprocess.run([str(cli),'extract','--transcode','rgba8',str(out),str(dec)],env=env,check=True)
 print(name,out.stat().st_size,sha(out.read_bytes()))
