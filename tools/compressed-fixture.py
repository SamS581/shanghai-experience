"""Generate original tiny metric quad (not production art), then encode via pinned tools."""
from pathlib import Path
import struct,json,subprocess
from PIL import Image
root=Path('dist/fixture');root.mkdir(parents=True,exist_ok=True)
im=Image.new('RGB',(16,16));im.putdata([(200,45,22) if (x//4+y//4)%2 else (28,180,120) for y in range(16) for x in range(16)])
im.save(root/'checker.png')
parts=[struct.pack('<12f',-1,-1,0,1,-1,0,1,1,0,-1,1,0),struct.pack('<8f',0,0,1,0,1,1,0,1),struct.pack('<6H',0,1,2,0,2,3)]
(root/'quad.bin').write_bytes(b''.join(parts))
views=[];offset=0
for i,b in enumerate(parts):
    views.append(dict(buffer=0,byteOffset=offset,byteLength=len(b),target=34963 if i==2 else 34962));offset+=len(b)
gltf=dict(asset=dict(version='2.0',generator='Shanghai original codec proof'),scene=0,scenes=[dict(nodes=[0])],nodes=[dict(mesh=0)],meshes=[dict(primitives=[dict(attributes={'POSITION':0,'TEXCOORD_0':1},indices=2,material=0)])],materials=[dict(pbrMetallicRoughness=dict(baseColorTexture=dict(index=0),metallicFactor=0,roughnessFactor=1),extensions={'KHR_materials_unlit':{}})],extensionsUsed=['KHR_materials_unlit'],textures=[dict(source=0)],images=[dict(uri='checker.png')],buffers=[dict(uri='quad.bin',byteLength=offset)],bufferViews=views,accessors=[dict(bufferView=0,componentType=5126,count=4,type='VEC3',min=[-1,-1,0],max=[1,1,0]),dict(bufferView=1,componentType=5126,count=4,type='VEC2'),dict(bufferView=2,componentType=5123,count=6,type='SCALAR')])
(root/'quad.gltf').write_text(json.dumps(gltf))
cli=str(Path('node_modules/.bin/gltf-transform').resolve())
subprocess.run([cli,'etc1s',str(root/'quad.gltf'),str(root/'basis.glb'),'--quality','192'],check=True)
out=Path('dist/app/assets/models/codec-proof.glb')
subprocess.run([cli,'meshopt',str(root/'basis.glb'),str(out),'--level','medium'],check=True)
data=out.read_bytes();length,kind=struct.unpack_from('<II',data,12);assert kind==0x4e4f534a
g=json.loads(data[20:20+length]);assert 'EXT_meshopt_compression' in g['extensionsUsed'] and 'KHR_texture_basisu' in g['extensionsUsed'];print('actual GLB extensions',g['extensionsUsed'],'bytes',len(data))
