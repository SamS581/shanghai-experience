import {createPinnedStaticServer,listenLoopback} from './act34-static-http-v1.mjs';
import {readFileSync} from 'node:fs';
const manifest=JSON.parse(readFileSync('v48-private/manifest.json'));
const {server}=createPinnedStaticServer({root:'.',encodedRoot:'v48-private/encoded',manifest});
const {port}=await listenLoopback(server,Number(process.argv[2]||0));
const page=manifest.assets.some(x=>x.path==='act34-roam-v50.html')?'act34-roam-v50.html':'act34-roam-v48.html';
console.log('http://127.0.0.1:'+port+'/'+page);
