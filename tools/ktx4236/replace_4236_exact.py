"""Lossless GLB structure splice: replace ONLY shared image3 payload.
No mesh re-encode, no attribute/index/material mapping changes, no source RGB
transform other than controlled codec. Private source/derived GLBs only."""
import argparse,copy,hashlib,json,struct
from pathlib import Path
p=argparse.ArgumentParser();p.add_argument('--glb',required=True,type=Path);p.add_argument('--ktx',required=True,type=Path);p.add_argument('--out',required=True,type=Path);p.add_argument('--report',required=True,type=Path);p.add_argument('--extract',type=Path);a=p.parse_args()
sha=lambda b:hashlib.sha256(b).hexdigest()
raw=a.glb.read_bytes();assert sha(raw)=='71679a273d76b28579a76ca2bfc6210081ef79c0393b024e551892ec0791a4ef'
def read_glb(b):
 magic,version,total=struct.unpack_from('<III',b,0);assert magic==0x46546c67 and version==2 and total==len(b)
 n,t=struct.unpack_from('<II',b,12);assert t==0x4e4f534a
 g=json.loads(b[20:20+n]);size,kind=struct.unpack_from('<II',b,20+n);assert kind==0x004e4942 and 28+n+size==len(b)
 return g,b[28+n:28+n+size]
g,bin0=read_glb(raw);h=copy.deepcopy(g);image=3;texture=3;view=g['images'][image]['bufferView'];v=g['bufferViews'][view];assert v['buffer']==0 and g['images'][image]['name']=='4236' and g['images'][image]['mimeType']=='image/jpeg' and g['textures'][texture]['source']==image
start=v.get('byteOffset',0);oldLen=v['byteLength'];oldEnd=start+oldLen;oldPadded=(oldEnd+3)//4*4;old=bin0[start:oldEnd];assert sha(old)=='a3c29347970faf48d121c514bfab4d743d3d829bb1169a1a5a29db8d1e2651d2'
if a.extract:a.extract.write_bytes(old)
ktx=a.ktx.read_bytes();assert ktx[:12]==b'\xabKTX 20\xbb\r\n\x1a\n';fmt,typeSize,w,hh,depth,layers,faces,levels,superc=struct.unpack_from('<9I',ktx,12);assert (w,hh,depth,layers,faces,levels)==(5712,4284,0,0,1,13),(w,hh,depth,layers,faces,levels)
newEnd=start+len(ktx);newPadded=(newEnd+3)//4*4;shift=newPadded-oldPadded;bin1=bin0[:start]+ktx+b'\0'*(newPadded-newEnd)+bin0[oldPadded:]
h['bufferViews'][view]['byteLength']=len(ktx);h['images'][image]['mimeType']='image/ktx2';h['textures'][texture].pop('source');h['textures'][texture].setdefault('extensions',{})['KHR_texture_basisu']={'source':image}
for k in ['extensionsUsed','extensionsRequired']:
 h.setdefault(k,[]).append('KHR_texture_basisu')
h['buffers'][0]['byteLength']=g['buffers'][0]['byteLength']+shift
def move(obj):
 if obj.get('buffer')!=0:return
 off=obj.get('byteOffset',0);end=off+obj['byteLength']
 assert end<=start or off>=oldPadded,('Unexpected overlapping off/len',off,obj['byteLength'])
 if off>=oldPadded:obj['byteOffset']=off+shift
for i,b in enumerate(h['bufferViews']):
 if i!=view:move(b)
 ext=b.get('extensions',{}).get('EXT_meshopt_compression')
 if ext:move(ext)
# Verify reversible JSON structure including all node/accessor/material indices,
# exact binary payloads of each original non-target image/raw view and all meshopt data.
rev=copy.deepcopy(h);rev['bufferViews'][view]['byteLength']=oldLen;rev['images'][image]['mimeType']='image/jpeg';rev['textures'][texture]=g['textures'][texture];rev['buffers'][0]['byteLength']=g['buffers'][0]['byteLength']
for k in ['extensionsUsed','extensionsRequired']:rev[k]=g[k]
def undo(obj,orig):
 if obj.get('buffer')==0 and orig.get('byteOffset',0)>=oldPadded:obj['byteOffset']-=shift
rawViews=0;compressedViews=0;rawBytes=0;compressedBytes=0
for i,(before,after,back) in enumerate(zip(g['bufferViews'],h['bufferViews'],rev['bufferViews'])):
 if i!=view:
  undo(back,before)
  if before['buffer']==0:
   p0=before.get('byteOffset',0);p1=after.get('byteOffset',0);size=before['byteLength'];assert bin0[p0:p0+size]==bin1[p1:p1+size];rawViews+=1;rawBytes+=size
 e0=before.get('extensions',{}).get('EXT_meshopt_compression')
 if e0:
  e1=after['extensions']['EXT_meshopt_compression'];undo(back['extensions']['EXT_meshopt_compression'],e0)
  p0=e0.get('byteOffset',0);p1=e1.get('byteOffset',0);size=e0['byteLength'];assert e0['buffer']==0 and bin0[p0:p0+size]==bin1[p1:p1+size];compressedViews+=1;compressedBytes+=size
assert rev==g,'JSON differs outside reversible offset/Image3 changes'
assert bin0[:start]==bin1[:start] and bin0[oldPadded:]==bin1[newPadded:]
def pack(g,b):
 j=json.dumps(g,separators=(',',':'),ensure_ascii=False).encode();j+=b' ' *((-len(j))%4);b+=b'\0'*((-len(b))%4)
 return struct.pack('<III',0x46546c67,2,len(j)+len(b)+28)+struct.pack('<II',len(j),0x4e4f534a)+j+struct.pack('<II',len(b),0x004e4942)+b
result=pack(h,bin1);a.out.write_bytes(result)
mats=[]
for i,m in enumerate(g['materials']):
 slots=[]
 if m.get('pbrMetallicRoughness',{}).get('baseColorTexture',{}).get('index')==texture:slots.append('baseColor')
 if m.get('emissiveTexture',{}).get('index')==texture:slots.append('emissive')
 if slots:mats.append({'index':i,'name':m['name'],'slots':slots})
# Full mip byte estimate exact block dimensions, not GPU resident telemetry.
sizes=[(max(1,w>>i),max(1,hh>>i)) for i in range(levels)]
rgba=sum(x*y*4 for x,y in sizes);bc7=sum(((x+3)//4)*((y+3)//4)*16 for x,y in sizes);etc1=sum(((x+3)//4)*((y+3)//4)*8 for x,y in sizes)
report={'originalGLBSHA256':sha(raw),'originalImageSHA256':sha(old),'originalGLBBytes':len(raw),'originalImageBytes':len(old),'replacementKTX2SHA256':sha(ktx),'replacementKTX2Bytes':len(ktx),'derivedGLBSHA256':sha(result),'derivedGLBBytes':len(result),'dimensions':[w,hh],'mipLevels':levels,'ktxSupercompressionScheme':superc,'sourceImageIndex':image,'sourceTextureIndex':texture,'targetBufferView':view,'materialReferences':mats,'rawOtherBufferViewsExact':rawViews,'rawOtherBufferViewBytesExact':rawBytes,'compressedMeshoptBufferViewsExact':compressedViews,'compressedMeshoptBytesExact':compressedBytes,'allOtherJSONSemanticsExact':True,'exactBeforeAfterBinPayload':True,'estimatedMipBytes':{'RGBA8':rgba,'BC7_or_ASTC4x4_or_ETC2RGBA':bc7,'ETC1_or_ETC2RGB_or_BC1':etc1},'note':'Only image3 replacement; actual transcoded format and resident allocation vary by device. No GPU resident memory claim. Original JPEG ICC Display P3; pinned Chromium glTF ImageBitmapLoader explicitly disables conversion then marks sRGB. Preserve numeric encoded channels/appearance; no P3 gamut conversion. All source-derived images private.'}
a.report.write_text(json.dumps(report,indent=2)+'\n');print(json.dumps(report,indent=2))
