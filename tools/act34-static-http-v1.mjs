// Loopback-only static delivery for an explicit, source-pinned release manifest.
// No public deployment, no file browsing, no raw source path outside allowlist.
import {createServer} from 'node:http';import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import zlib from 'node:zlib';
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
const formats={'.js':'text/javascript; charset=utf-8','.mjs':'text/javascript; charset=utf-8','.html':'text/html; charset=utf-8','.json':'application/json; charset=utf-8','.css':'text/css; charset=utf-8','.glb':'model/gltf-binary','.gltf':'model/gltf+json','.wasm':'application/wasm','.hdr':'image/vnd.radiance','.ktx2':'image/ktx2','.png':'image/png','.webp':'image/webp','.jpg':'image/jpeg','.jpeg':'image/jpeg','.svg':'image/svg+xml','.mp3':'audio/mpeg','.wav':'audio/wav','.ogg':'audio/ogg','.mp4':'video/mp4'};
export const mimeType=p=>formats[path.extname(p).toLowerCase()]??'application/octet-stream';
function assetPath(s){if(typeof s!=='string'||!s||s.startsWith('/')||s.includes('\\')||s.includes('\0')||s.split('/').some(x=>!x||x==='.'||x==='..')||s.includes('?')||s.includes('#'))throw Error('Invalid manifest asset path');return s;}
function safeFile(root,p){const f=fs.realpathSync(path.resolve(root,assetPath(p))),rel=path.relative(root,f);if(rel.startsWith('..'+path.sep)||rel==='..'||path.isAbsolute(rel))throw Error('Asset escapes allowed root');if(!fs.statSync(f).isFile())throw Error('Not a static file');return f;}
function canCompress(data,encoded){return encoded.length+128<data.length&&encoded.length/data.length<.99}
export function buildStaticDeliveryManifest({root,encodedRoot,entries}){
 root=fs.realpathSync(root);fs.mkdirSync(encodedRoot,{recursive:true});encodedRoot=fs.realpathSync(encodedRoot);
 const seen=new Set(),assets=[];
 for(const raw of entries){const rel=assetPath(raw.path);if(seen.has(rel))throw Error('Duplicate asset '+rel);seen.add(rel);const b=fs.readFileSync(safeFile(root,rel)),decodedSHA256=sha(b);if(raw.bytes!==b.length||raw.sha256!==decodedSHA256)throw Error('Source hash/size mismatch '+rel);
  const rec={path:rel,decodedBytes:b.length,decodedSHA256,mimeType:mimeType(rel),representations:{}};
  for(const [encoding,encoded] of [['br',zlib.brotliCompressSync(b,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:9}})],['gzip',zlib.gzipSync(b,{level:9})]]){
   const un=encoding==='br'?zlib.brotliDecompressSync(encoded):zlib.gunzipSync(encoded);if(!un.equals(b))throw Error('Compression mismatch '+rel);
   if(!canCompress(b,encoded))continue;
   const digest=sha(encoded),file=digest+'.'+(encoding==='br'?'br':'gz');
   fs.writeFileSync(path.join(encodedRoot,file),encoded);rec.representations[encoding]={file,bytes:encoded.length,sha256:digest};
  }
  assets.push(rec);
 }
 return {schema:'act34-pinned-static-http-v1',assets,scope:'Loopback-only private allowlist. Decoded SHA-256 identities are preserved byte-for-byte; encoded representation hashes separately pinned.'};
}
export function parseAcceptEncoding(header){
 if(typeof header!=='string'||!header.trim())return {br:0,gzip:0,identity:1};
 const q=new Map();for(const part of header.split(',')){const [name,...params]=part.trim().toLowerCase().split(';').map(x=>x.trim());if(!name)continue;let val=1;for(const p of params){if(p.startsWith('q=')){const z=p.slice(2);val=/^(?:0(?:\.\d{0,3})?|1(?:\.0{0,3})?|\.\d{1,3})$/.test(z)?Number(z):0;}}
  if(!Number.isFinite(val)||val<0||val>1)val=0;q.set(name,Math.max(q.get(name)??0,val));
 }
 return {br:q.get('br')??q.get('*')??0,gzip:q.get('gzip')??q.get('*')??0,identity:q.get('identity')??(q.get('*')===0?0:1)};
}
export function selectRepresentation(record,header,{range=false}={}){
 const q=parseAcceptEncoding(header);
 if(range)return q.identity>0?'identity':null;
 const options=[['br',q.br],['gzip',q.gzip],['identity',q.identity]].filter(([k,v])=>v>0&&(k==='identity'||record.representations[k]));
 options.sort((a,b)=>b[1]-a[1]);return options[0]?.[0]??null;
}
export function parseByteRange(value,size){
 if(typeof value!=='string'||!/^bytes=\d*-\d*$/.test(value)||!Number.isSafeInteger(size)||size<=0)return null;
 const [a,b]=value.slice(6).split('-');if(!a&&!b)return null;
 if(!a){const suffix=Number(b);if(!Number.isSafeInteger(suffix)||suffix<=0)return null;return {start:Math.max(0,size-suffix),end:size-1};}
 const start=Number(a),end=b?Math.min(size-1,Number(b)):size-1;if(!Number.isSafeInteger(start)||!Number.isSafeInteger(end)||start>=size||start<0||end<start)return null;return {start,end};
}
function requestedPath(raw){
 const s=raw.split('?')[0];if(!s.startsWith('/')||s.startsWith('//'))return null;
 try{const p=s.slice(1).split('/').map(x=>{const y=decodeURIComponent(x);if(y.includes('/')||y.includes('\\')||y.includes('\0')||y==='.'||y==='..')throw Error('invalid path');return y;}).join('/');return assetPath(p)}catch{return null;}
}
function matchETag(header,etag){return typeof header==='string'&&header.split(',').map(x=>x.trim()).some(x=>x==='*'||x===etag||x==='W/'+etag)}
export function createPinnedStaticServer({root,encodedRoot,manifest}){
 root=fs.realpathSync(root);encodedRoot=fs.realpathSync(encodedRoot);
 if(manifest?.schema!=='act34-pinned-static-http-v1'||!Array.isArray(manifest.assets))throw Error('Invalid serving manifest');
 // Cache verified byte buffers for this server process; no TOCTOU file changes
 // and no second unverified network or disk decode at request time.
 const assets=new Map();for(const e of manifest.assets){const rel=assetPath(e.path);if(assets.has(rel)||e.mimeType!==mimeType(rel))throw Error('Manifest duplicate/MIME mismatch');
  const raw=fs.readFileSync(safeFile(root,rel));if(raw.length!==e.decodedBytes||sha(raw)!==e.decodedSHA256)throw Error('Decoded content mismatch '+rel);
  const reps={identity:{data:raw,sha256:e.decodedSHA256}};
  for(const [enc,rec] of Object.entries(e.representations)){if(!['br','gzip'].includes(enc))throw Error('Unknown encoding');
   const b=fs.readFileSync(safeFile(encodedRoot,rec.file));if(b.length!==rec.bytes||sha(b)!==rec.sha256)throw Error('Encoded asset mismatch '+rel);
   const d=enc==='br'?zlib.brotliDecompressSync(b):zlib.gunzipSync(b);if(!d.equals(raw))throw Error('Decoded representation mismatch '+rel);
   reps[enc]={data:b,sha256:rec.sha256};
  }assets.set(rel,{e,reps});
 }
 const server=createServer((req,res)=>{
  const reply=(status,headers={},data=null)=>{res.writeHead(status,{'Vary':'Accept-Encoding','Cache-Control':'private, max-age=0, must-revalidate','X-Content-Type-Options':'nosniff',...headers});res.end(req.method==='HEAD'?null:data)};
  if(req.method!=='GET'&&req.method!=='HEAD')return reply(405,{Allow:'GET, HEAD','Content-Length':0});
  const rel=requestedPath(req.url??'');if(!rel)return reply(400,{'Content-Length':0});const a=assets.get(rel);if(!a)return reply(404,{'Content-Length':0});
  const {e,reps}=a,rangeWanted=req.method==='GET'&&typeof req.headers.range==='string';
  const identityETag='"sha256-'+e.decodedSHA256+'-identity"';
  // If-Range mismatch ignores Range, as normal HTTP semantics; otherwise range
  // is explicitly identity-encoded and integrity header stays full decoded SHA.
  const range=rangeWanted&&(!req.headers['if-range']||req.headers['if-range']===identityETag);
  const enc=selectRepresentation(e,req.headers['accept-encoding'],{range});
  if(!enc)return reply(406,{'Content-Length':0});
  const rep=reps[enc],etag='"sha256-'+rep.sha256+'-'+enc+'"',headers={'Content-Type':e.mimeType,'ETag':etag,'X-Decoded-SHA256':e.decodedSHA256,'X-Decoded-Bytes':String(e.decodedBytes),'Accept-Ranges':'bytes'};
  if(enc!=='identity')headers['Content-Encoding']=enc;
  if(matchETag(req.headers['if-none-match'],etag))return reply(304,headers);
  if(range){const rr=parseByteRange(req.headers.range,e.decodedBytes);if(!rr)return reply(416,{...headers,'Content-Range':'bytes */'+e.decodedBytes,'Content-Length':0});
   const data=rep.data.subarray(rr.start,rr.end+1);return reply(206,{...headers,'Content-Range':'bytes '+rr.start+'-'+rr.end+'/'+e.decodedBytes,'Content-Length':data.length},data);}
  return reply(200,{...headers,'Content-Length':rep.data.length},rep.data);
 });
 return {server,assets:assets.size};
}
export async function listenLoopback(server,port=0){if(!Number.isSafeInteger(port)||port<0||port>65535)throw Error('Invalid port');await new Promise((ok,fail)=>{server.once('error',fail);server.listen(port,'127.0.0.1',()=>{server.off('error',fail);ok()})});return server.address();}

