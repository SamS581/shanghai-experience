import {createPinnedStaticServer,listenLoopback} from './act34-static-http-v1.mjs';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync('v48-private/manifest.json'));
const {server}=createPinnedStaticServer({root:'.',encodedRoot:'v48-private/encoded',manifest});
const {port}=await listenLoopback(server,Number(process.argv[2]||0));
console.log('http://127.0.0.1:'+port+'/act34-roam-v48.html');
