import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import zlib from 'node:zlib';import http from 'node:http';import assert from 'node:assert/strict';
import {buildStaticDeliveryManifest,createPinnedStaticServer,listenLoopback,parseAcceptEncoding,selectRepresentation,parseByteRange,mimeType} from './act34-static-http-v1.mjs';
const arg=(name,fallback)=>{const i=process.argv.indexOf(name);return i<0?fallback:process.argv[i+1]};
const root=path.resolve(arg('--root',fs.existsSync('private-review/v44-stream-cull-one/report.json')?'.':'../dusk-combined')),out=path.resolve(arg('--out','.'));
fs.mkdirSync(out,{recursive:true});
const cache=path.resolve(arg('--encoded-root',path.join(out,'http-encoded-cache-v1'))),auditPath=arg('--audit',fs.existsSync('v44-lossless-transport-native.json')?'v44-lossless-transport-native.json':'reference/v44-lossless-transport-native.json'),audit=JSON.parse(fs.readFileSync(auditPath,'utf8')),reportPath=arg('--report',path.join(root,'private-review/v44-stream-cull-one/report.json')),reportRaw=fs.readFileSync(reportPath),report=JSON.parse(reportRaw);
const sha=b=>crypto.createHash('sha256').update(b).digest('hex');
assert.equal(sha(reportRaw),audit.reportSHA256);assert.deepEqual(audit.missing,[]);
const entries=audit.rows.map(x=>({path:x.path,bytes:x.bytes,sha256:x.sha256}));assert.equal(entries.length,new Set(entries.map(x=>x.path)).size);
for(const [mode,hash] of [['day','3a55c5e28b2f9f2964769285d3e3ceede03dd5a7c29df97da8bc4f2503f8c707'],['night','ef9da45984d422613e0f532ee1c3b46552279386816295d5a2aa66b2c0664075']]){
 const p='private-assets/lighting-v30/derived/'+mode+'-relative.hdr';if(!entries.some(x=>x.path===p))entries.push({path:p,bytes:529457,sha256:hash});
}
const manifest=buildStaticDeliveryManifest({root,encodedRoot:cache,entries});
manifest.sourceV44ReportSHA256=audit.reportSHA256;manifest.initialObservedPaths=audit.rows.filter(x=>x.inCold).map(x=>x.path);manifest.additionalDeferredModePaths=entries.filter(x=>!audit.rows.some(y=>y.path===x.path)).map(x=>x.path);
const manifestPath=path.join(out,'act34-v44-http-manifest-v1.json');fs.writeFileSync(manifestPath,JSON.stringify(manifest,null,2)+'\n');
if(process.argv.includes('--build-only'))process.exit(0);
const {server,assets}=createPinnedStaticServer({root,encodedRoot:cache,manifest}),address=await listenLoopback(server);
assert.equal(address.address,'127.0.0.1');
function request(p,{method='GET',headers={}}={}){return new Promise((ok,fail)=>{const req=http.request({hostname:'127.0.0.1',port:address.port,path:p,method,headers,agent:false},res=>{const parts=[];res.on('data',x=>parts.push(x));res.on('end',()=>ok({status:res.statusCode,headers:res.headers,bytes:Buffer.concat(parts)}));res.on('error',fail)});req.on('error',fail);req.end()})}
function read(q){return q.headers['content-encoding']==='br'?zlib.brotliDecompressSync(q.bytes):q.headers['content-encoding']==='gzip'?zlib.gunzipSync(q.bytes):q.bytes;}
const byPath=new Map(manifest.assets.map(a=>[a.path,a])),rows=[];let cold=0,rawCold=0,all=0;
try{
 for(const t of report.httpTransfer){if(t.status!==200)continue;const rel=t.path.split('?')[0].replace(/^\//,''),rec=byPath.get(rel),q=await request(t.path,{headers:{'Accept-Encoding':'br, gzip'}});
  assert.equal(q.status,200);assert.equal(Number(q.headers['content-length']),q.bytes.length);assert.equal(q.headers.vary,'Accept-Encoding');assert.equal(q.headers['content-type'],mimeType(rel));assert.equal(q.headers['x-decoded-sha256'],rec.decodedSHA256);
  const bytes=read(q);assert.equal(bytes.length,t.contentLength);assert.equal(sha(bytes),rec.decodedSHA256);assert.ok(bytes.equals(fs.readFileSync(path.join(root,rel))));
  const initial=rawCold<report.firstLoadDeclaredBytes;if(initial){rawCold+=bytes.length;cold+=q.bytes.length;}all+=q.bytes.length;rows.push({path:rel,initial,encoding:q.headers['content-encoding']??'identity',wireBytes:q.bytes.length,decodedBytes:bytes.length,decodedSHA256:sha(bytes),mimeType:q.headers['content-type']});
 }
 assert.equal(rawCold,report.firstLoadDeclaredBytes);
 const js=manifest.assets.find(x=>x.path.endsWith('act34-roam-v44-stream-cull.js')),p='/'+js.path;
 assert.ok(js.representations.br&&js.representations.gzip);
 const br=await request(p,{headers:{'Accept-Encoding':'br,gzip'}});assert.equal(br.headers['content-encoding'],'br');
 const id=await request(p);assert.equal(id.status,200);assert.equal(id.headers['content-encoding'],undefined);assert.equal(sha(id.bytes),js.decodedSHA256);
 const gzip=await request(p,{headers:{'Accept-Encoding':'gzip, br;q=0'}});assert.equal(gzip.headers['content-encoding'],'gzip');assert.equal(sha(read(gzip)),js.decodedSHA256);
 const head=await request(p,{method:'HEAD',headers:{'Accept-Encoding':'br'}});assert.equal(head.status,200);assert.equal(head.bytes.length,0);assert.equal(head.headers['content-length'],br.headers['content-length']);
 const range=await request(p,{headers:{'Accept-Encoding':'br,gzip','Range':'bytes=13-99'}});assert.equal(range.status,206);assert.equal(range.headers['content-encoding'],undefined);assert.equal(range.headers['content-range'],'bytes 13-99/'+js.decodedBytes);assert.equal(range.bytes.length,87);assert.ok(range.bytes.equals(id.bytes.subarray(13,100)));
 const suffix=await request(p,{headers:{Range:'bytes=-7'}});assert.equal(suffix.status,206);assert.ok(suffix.bytes.equals(id.bytes.subarray(-7)));
 const invalid=await request(p,{headers:{Range:'bytes=0-1,4-5'}});assert.equal(invalid.status,416);assert.equal(invalid.headers['content-range'],'bytes */'+js.decodedBytes);
 const conditional=await request(p,{headers:{'Accept-Encoding':'br','If-None-Match':br.headers.etag}});assert.equal(conditional.status,304);assert.equal(conditional.bytes.length,0);assert.equal(conditional.headers.vary,'Accept-Encoding');
 const ifrange=await request(p,{headers:{'Accept-Encoding':'br','Range':'bytes=0-5','If-Range':'"not-same"'}});assert.equal(ifrange.status,200);assert.equal(ifrange.headers['content-encoding'],'br');
 const denied=await request(p,{headers:{'Accept-Encoding':'identity;q=0,*;q=0'}});assert.equal(denied.status,406);
 const rangeDenied=await request(p,{headers:{'Accept-Encoding':'identity;q=0,br','Range':'bytes=0-1'}});assert.equal(rangeDenied.status,406);
 assert.equal((await request('/package.json')).status,404);assert.equal((await request('/../package.json')).status,400);assert.equal((await request('/%2e%2e/package.json')).status,400);assert.equal((await request('/%2fetc/passwd')).status,400);assert.equal((await request(p,{method:'POST'})).status,405);
 assert.deepEqual(parseAcceptEncoding('br;q=0,gzip;q=0.5,*;q=0'),{br:0,gzip:.5,identity:0});assert.equal(selectRepresentation(js,'br;q=0.3, gzip;q=0.8, identity;q=0.2'),'gzip');assert.deepEqual(parseByteRange('bytes=-7',10),{start:3,end:9});
 const proof={scope:'Actual raw native HTTP response body bytes over local loopback for all V44 recorded response paths; every decoded buffer and hash equals actual source. Not a browser, public deployment or production FPS claim.',sourceReportSHA256:audit.reportSHA256,manifestSHA256:sha(fs.readFileSync(manifestPath)),assets,loopback:address.address,initialDecodedBytes:rawCold,initialEncodedWireBytes:cold,initialSavingBytes:rawCold-cold,totalDecodedBytes:report.httpTransferDeclaredBytes,totalEncodedWireBytes:all,totalSavingBytes:report.httpTransferDeclaredBytes-all,verifiedRequests:rows.length,protocolChecks:['Brotli','gzip','identity','HEAD','Accept-Encoding q','Vary','MIME','ETag 304','If-Range','206 range','suffix','416 multiple','406 excluded identity','allowlist 404/traversal 400','405 method','decoded SHA + exact source bytes'],rows};
 fs.writeFileSync(path.join(out,'act34-v44-http-actual-native.json'),JSON.stringify(proof,null,2)+'\n');console.log(JSON.stringify(proof,null,2).split('"rows"')[0]);
}finally{await new Promise(r=>server.close(r))}

