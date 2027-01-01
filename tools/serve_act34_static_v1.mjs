// Explicit local-only launch. Never binds to external interfaces.
import fs from 'node:fs';import path from 'node:path';import assert from 'node:assert/strict';
import {buildStaticDeliveryManifest,createPinnedStaticServer,listenLoopback} from './act34-static-http-v1.mjs';
function required(name){const i=process.argv.indexOf(name);if(i<0||!process.argv[i+1])throw Error('Required '+name);return path.resolve(process.argv[i+1])}
const root=required('--root'),encodedRoot=required('--encoded-root'),manifestPath=required('--manifest'),manifest=JSON.parse(fs.readFileSync(manifestPath,'utf8'));
if(process.argv.includes('--rebuild-encoded')){
 const rebuilt=buildStaticDeliveryManifest({root,encodedRoot,entries:manifest.assets.map(a=>({path:a.path,bytes:a.decodedBytes,sha256:a.decodedSHA256}))});
 // Source identical is necessary but encoded identity deliberately exact, too.
 // Different runtime compressor versions require re-verification of new sidecars.
 assert.deepEqual(rebuilt.assets,manifest.assets,'Encoded cache does not reproduce exact committed pins');
}
const {server,assets}=createPinnedStaticServer({root,encodedRoot,manifest}),i=process.argv.indexOf('--port'),port=i<0?8080:Number(process.argv[i+1]),address=await listenLoopback(server,port);
console.log(JSON.stringify({loopbackURL:'http://127.0.0.1:'+address.port+'/',allowlistedAssets:assets,scope:'Local private static review only; use exact manifest path/entry URL'}));
const close=()=>server.close(()=>process.exit(0));process.on('SIGINT',close);process.on('SIGTERM',close);

