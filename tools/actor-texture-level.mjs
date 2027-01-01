// Repack embedded WebP views only. Preserve every mesh, rig, clip,
// material assignment, sampler, index and non-image byte in the GLB.
import sharp from 'sharp';
import assert from 'node:assert/strict';
function unpack(src){
 assert.equal(src.toString('ascii',0,4),'glTF');assert.equal(src.readUInt32LE(4),2);
 assert.equal(src.readUInt32LE(8),src.length);
 const end=20+src.readUInt32LE(12);
 assert.equal(src.readUInt32LE(16),0x4e4f534a);
 assert.equal(src.readUInt32LE(end+4),0x004e4942);
 assert.equal(end+8+src.readUInt32LE(end),src.length);
 const doc=JSON.parse(src.subarray(20,end));
 assert.equal(doc.buffers.length,1);assert.ok(!doc.buffers[0].uri);
 const bin=src.subarray(end+8);
 const views=doc.bufferViews.map(({buffer,byteOffset=0,byteLength})=>{
  assert.equal(buffer,0);assert.ok(byteOffset+byteLength<=bin.length);
  return bin.subarray(byteOffset,byteOffset+byteLength);
 });
 return {doc,views};
}
function pack(doc,views){
 const parts=[];let n=0;
 for(const [i,v] of views.entries()){
  const pad=Buffer.alloc((4-v.length%4)%4);
  Object.assign(doc.bufferViews[i],{byteOffset:n,byteLength:v.length});
  parts.push(v,pad);n+=v.length+pad.length;
 }
 doc.buffers[0].byteLength=n;
 const text=Buffer.from(JSON.stringify(doc)),len=text.length+(4-text.length%4)%4;
 const header=Buffer.alloc(20+len+8,32);
 header.write('glTF');header.writeUInt32LE(2,4);header.writeUInt32LE(header.length+n,8);
 header.writeUInt32LE(len,12);header.writeUInt32LE(0x4e4f534a,16);text.copy(header,20);
 header.writeUInt32LE(n,20+len);header.writeUInt32LE(0x004e4942,24+len);
 return Buffer.concat([header,...parts]);
}
export async function actorLevel(src,limit=512){
 const {doc,views}=unpack(src),images=new Set(doc.images.map(i=>i.bufferView));
 assert.equal(images.size,doc.images.length);
 assert.ok(doc.accessors.every(a=>!images.has(a.bufferView)&&!a.sparse));
 const out=views.slice();let pixels=0;
 for(const image of doc.images){
  assert.equal(image.mimeType,'image/webp');
  const i=image.bufferView,raw=sharp(views[i]),meta=await raw.metadata();
  if(Math.max(meta.width,meta.height)>limit){
   const data=/normal|rough/.test(image.name);
   out[i]=await raw.resize({width:limit,height:limit,fit:'inside'})
    .webp(data?{lossless:true,effort:4}:{quality:88,alphaQuality:100}).toBuffer();
  }
  const m=await sharp(out[i]).metadata();
  assert.ok(m.width<=limit&&m.height<=limit&&m.hasAlpha===meta.hasAlpha);
  pixels+=m.width*m.height;
 }
 const buf=pack(doc,out),check=unpack(buf);
 assert.deepEqual(check.doc,doc);
 for(let i=0;i<views.length;i++)if(!images.has(i))assert.ok(views[i].equals(check.views[i]));
 return {buf,pixels,original:src.length,bytes:buf.length,unchangedViews:views.length-images.size};
}
