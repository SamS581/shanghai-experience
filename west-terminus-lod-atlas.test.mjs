import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {webcrypto} from 'node:crypto';
import {fetchWestTerminusAtlas,WEST_TERMINUS_ATLAS_PIN as pin} from './west-terminus-lod-atlas.js';
const bytes=await readFile(new URL('./'+pin.path,import.meta.url));
const base='https://scene.invalid/root/act34.html';
const fetcher=async url=>{assert.equal(url,new URL(pin.path,base).href);return new Response(bytes)};
test('exact source-derived atlas passes length, SHA and schema, same-origin local only',async()=>{
 const atlas=await fetchWestTerminusAtlas({base,fetcher,subtle:webcrypto.subtle});
 assert.equal(atlas.faces.length,23);assert.equal(atlas.sourceTriangles,246880);
});
test('tampered bytes, length, origin and HTTP fail closed',async()=>{
 let tampered=Buffer.from(bytes);tampered[100]^=1;
 for(const [custom,re] of [[async()=>new Response(tampered),/SHA256/],[async()=>new Response(bytes.subarray(0,100)),/byte count/],[async()=>new Response('',{status:404}),/HTTP/]])await assert.rejects(fetchWestTerminusAtlas({base,fetcher:custom,subtle:webcrypto.subtle}),re);
 await assert.rejects(fetchWestTerminusAtlas({base,fetcher,subtle:webcrypto.subtle,pin:{...pin,path:'https://other.invalid/private'}}),/origin/);
});
