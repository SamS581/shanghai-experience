import fs from 'node:fs';import path from 'node:path';import crypto from 'node:crypto';import zlib from 'node:zlib';
const root='../dusk-combined',reportPath=path.join(root,'private-review/v44-stream-cull-one/report.json'),raw=fs.readFileSync(reportPath),r=JSON.parse(raw);
const rows=[],missing=[];let cold=0,all=0;
for(const t of r.httpTransfer){if(t.status!==200)continue;const p=t.path.split('?')[0].replace(/^\//,''),inCold=cold<r.firstLoadDeclaredBytes;
 if(inCold)cold+=t.contentLength;all+=t.contentLength;
 const fp=path.join(root,p);if(!fs.existsSync(fp)){missing.push({path:p,bytes:t.contentLength});continue;}
 const b=fs.readFileSync(fp);if(b.length!==t.contentLength){missing.push({path:p,expected:t.contentLength,actual:b.length});continue;}
 const gz=zlib.gzipSync(b,{level:9}),br=zlib.brotliCompressSync(b,{params:{[zlib.constants.BROTLI_PARAM_QUALITY]:9}});if(!zlib.gunzipSync(gz).equals(b)||!zlib.brotliDecompressSync(br).equals(b))throw Error('lossless compression mismatch');
 const encoded=br.length+128<b.length&&br.length/b.length<.99?br.length:b.length,encoding=encoded===b.length?'identity':'br';
 rows.push({path:p,inCold,bytes:b.length,sha256:crypto.createHash('sha256').update(b).digest('hex'),gzipBytes:gz.length,brotli9Bytes:br.length,chosenBytes:encoded,encoding,saved:b.length-encoded});
}
if(cold!==r.firstLoadDeclaredBytes||all!==r.httpTransferDeclaredBytes)throw Error('Unexpected request phase bytes');
const calc=q=>({raw:q.reduce((n,x)=>n+x.bytes,0),brotli:q.reduce((n,x)=>n+x.chosenBytes,0),saved:q.reduce((n,x)=>n+x.saved,0)});
console.log(JSON.stringify({profile:'Exact source bytes from V44 actual local response records. Offline Brotli/gzip decompression byte-identical; production Content-Encoding/HTTP not measured.',reportSHA256:crypto.createHash('sha256').update(raw).digest('hex'),actualColdDeclaredBytes:cold,actualTotalDeclaredBytes:all,missing,coldProjection:calc(rows.filter(x=>x.inCold)),totalProjection:calc(rows),topSavings:rows.filter(x=>x.inCold).sort((a,b)=>b.saved-a.saved).slice(0,12),rows},null,2));

