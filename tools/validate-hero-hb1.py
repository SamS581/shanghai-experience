"""Check GLB binary schema, UV1 and actual compressed KTX2 MIME and formats."""
import struct,json,sys
from pathlib import Path
p=Path(sys.argv[1]);b=p.read_bytes()
assert b[:4]==b'glTF';length,kind=struct.unpack_from('<II',b,12);assert kind==0x4e4f534a
g=json.loads(b[20:20+length]);offset=20+length+8
assert len(g['meshes'])==1
prim=g['meshes'][0]['primitives'];assert all('TEXCOORD_0' in q['attributes'] and 'TEXCOORD_1' in q['attributes'] for q in prim)
mats=g['materials'];assert len(mats)==13;assert all(q['occlusionTexture'].get('texCoord',0)==1 and q['normalTexture'].get('texCoord',0)==1 and q['pbrMetallicRoughness']['baseColorTexture'].get('texCoord',0)==1 for q in mats)
assert 'EXT_meshopt_compression' in g['extensionsUsed'] and 'KHR_texture_basisu' in g['extensionsUsed']
slots={}
for name,tex in [('ao',mats[0]['occlusionTexture']),('normal',mats[0]['normalTexture']),('base',mats[0]['pbrMetallicRoughness']['baseColorTexture'])]:
    i=g['textures'][tex['index']]['extensions']['KHR_texture_basisu']['source'];im=g['images'][i];assert im['mimeType']=='image/ktx2'
    bv=g['bufferViews'][im['bufferView']];ktx=b[offset+bv.get('byteOffset',0):offset+bv.get('byteOffset',0)+bv['byteLength']]
    assert ktx[:12]==b'\xabKTX 20\xbb\r\n\x1a\n'
    # KTX2 header: vkFormat/typeSize/width/height/depth/layers/faces/levels/supercompression
    vk,ts,w,h,d,la,fc,levels,superc=struct.unpack_from('<9I',ktx,12)
    dfd_offset,dfd_size=struct.unpack_from('<2I',ktx,48);model=ktx[dfd_offset+12]
    slots[name]=dict(width=w,height=h,mips=levels,supercompression=superc,colorModel=model,compressedBytes=len(ktx))
    assert w==2048 and h==2048 and levels==12,(name,w,h,levels)
    # KHR_DF_MODEL_ETC1S=163, UASTC=166; normal and AO must be UASTC and base ETC1S.
    assert model==(163 if name=='base' else 166),(name,model)
tri=sum(g['accessors'][q['indices']]['count']//3 for q in prim)
report=dict(bytes=len(b),triangles=tri,primitives=len(prim),materials=len(mats),extensions=g['extensionsUsed'],slots=slots,uv1=True,uv0=True)
print(json.dumps(report,indent=2));p.with_name('HB1-web-audit.json').write_text(json.dumps(report,indent=2)+'\n')
