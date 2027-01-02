"""Build the Wukang native arcade master and HTTP delivery assets, repo root."""
import argparse
import hashlib
import json
from pathlib import Path
import struct
import subprocess
from PIL import Image, ImageFilter

out=Path('dist/districts/wukang')
cli='node_modules/.bin/gltf-transform'


def run(*args):
    subprocess.run(args,check=True)


def unpack(path):
    b=path.read_bytes()
    size=struct.unpack_from('<I',b,12)[0]
    return json.loads(b[20:20+size]),bytearray(b[28+size:])


def pack(scene,buf):
    scene['buffers'][0]['byteLength']=len(buf)
    raw=json.dumps(scene,separators=(',',':')).encode()
    raw+=b' '*(-len(raw)%4)
    (out/'master.glb').write_bytes(struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(buf),len(raw),b'JSON')
                                    +raw+struct.pack('<I4s',len(buf),b'BIN\0')+buf)


def build():
    scene,buf=unpack(out/'geometry.glb')
    scene['images']=[]
    scene['textures']=[]

    def slot(image,uv=0):
        import io
        stream=io.BytesIO()
        image.save(stream,'PNG')
        data=stream.getvalue()
        scene['images'].append(dict(bufferView=len(scene['bufferViews']),mimeType='image/png'))
        scene['bufferViews'].append(dict(buffer=0,byteOffset=len(buf),byteLength=len(data)))
        buf.extend(data+b'\0'*(-len(data)%4))
        scene['textures'].append(dict(source=len(scene['textures'])))
        return dict(index=len(scene['textures'])-1,texCoord=uv)

    def plaster(key):
        im=Image.open('assets/cache/white_plaster_02_'+key+'.jpg')
        return im.convert('RGB').resize((1024,1024),Image.Resampling.LANCZOS)

    m=scene['materials'][0]
    m['doubleSided']=False
    pbr=m['pbrMetallicRoughness']
    pbr.update(baseColorTexture=slot(plaster('Diffuse')),roughnessFactor=1)
    rough=plaster('Rough').getchannel(0)
    one=Image.new('L',rough.size,255)
    pbr['metallicRoughnessTexture']=slot(Image.merge('RGB',(one,rough,one)))
    m['normalTexture']=dict(**slot(plaster('nor_gl')),scale=.38)
    m['occlusionTexture']=slot(Image.open(out/'ao.png').filter(ImageFilter.GaussianBlur(.65)),1)
    pack(scene,buf)
    Image.open(out/'bounce.png').filter(ImageFilter.GaussianBlur(.75)).save(out/'indirect.png')
    run('toktx','--t2','--encode','uastc','--zcmp','18','--assign_oetf','linear','--genmipmap',
        out/'indirect.ktx2',out/'indirect.png')
    run(cli,'etc1s',out/'master.glb',out/'albedo.glb','--slots','baseColorTexture','--quality','210')
    run(cli,'uastc',out/'albedo.glb',out/'pbr.glb','--slots','{normalTexture,metallicRoughnessTexture,occlusionTexture}','--zstd','18')
    run(cli,'meshopt',out/'pbr.glb',out/'arcade.glb','--quantize-texcoord','16')
    model,_=unpack(out/'arcade.glb')
    assert 'EXT_meshopt_compression' in model['extensionsUsed']
    assert len(model['textures'])==4 and all('KHR_texture_basisu' in t['extensions'] for t in model['textures'])
    assert model['materials'][0]['occlusionTexture']['texCoord']==1
    assert 'TEXCOORD_1' in model['meshes'][0]['primitives'][0]['attributes']
    manifest=[dict(file=f.name,bytes=f.stat().st_size,sha256=hashlib.sha256(f.read_bytes()).hexdigest())
              for f in sorted(out.iterdir()) if f.suffix in ('.blend','.glb','.png','.ktx2')]
    (out/'manifest.json').write_text(json.dumps(manifest,indent=2))


if __name__=='__main__':
    parser=argparse.ArgumentParser()
    parser.add_argument('--pack-only',action='store_true')
    if not parser.parse_args().pack_only:
        run('blender','-b','-t','3','--factory-startup','--python-exit-code','1','-P','tools/blender/wukang_arcade.py')
    build()
