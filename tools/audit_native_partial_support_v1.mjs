/** Deterministic support audit on the predeclared source-projected glass
 * rays, now using actual captured partial native color/depth. Not pixel
 * coverage of the actual final renderer or proof of a good reflection. */
import fs from 'node:fs';import crypto from 'node:crypto';import * as T from 'three';
import {samplePartialNativeProbe} from './native-storefront-partial-faces-v1.js';
import pins from '../reference/native-storefront-partial-faces-v1-pins.json' with {type:'json'};
import planePins from '../reference/local-reflection-v46-pins.json' with {type:'json'};
const input=JSON.parse(fs.readFileSync('private-review/local-façade/native-reflection-gates.json','utf8')),palace=planePins.rows.find(x=>x.kind==='palace'),base=new T.Vector3(...palace.origin),U=new T.Vector3(...palace.u),A=new T.Vector3(...pins.anchor);
const maps=Object.fromEntries(Object.entries(pins.faces).map(([f,p])=>{const load=q=>{const b=fs.readFileSync('partial-storefront-v1-assets/'+q.path);if(b.length!==q.bytes||crypto.createHash('sha256').update(b).digest('hex')!==q.sha256)throw Error('Partial raw pin mismatch');return b;};return [f,{color:load(p.color),depth:load(p.depth)}]}));
const results=[];
for(const view of input.actualSourceProjectedReflectionRays){
 const candidates=view.acceptedRays.filter(x=>x.kind==='palace'),rows=[];
 for(const q of candidates){
  const P=new T.Vector3(...q.target),H=new T.Vector3(...q.opposite),x=P.clone().sub(base).dot(U);
  const D=H.clone().sub(A),d=D.length();const inSpan=x>=pins.span[0]&&x<=pins.span[1];
  const sample=inSpan?samplePartialNativeProbe(D.normalize().toArray(),d,maps,pins.size):null;
  rows.push({x,inSpan,accepted:!!sample,face:sample?.face??null,depthMismatch:sample?.depthMismatch??null,linearRadiance:sample?.color??null});
 }
 results.push({view:view.label,palaceCandidateRays:candidates.length,inSpan:rows.filter(x=>x.inSpan).length,accepted:rows.filter(x=>x.accepted).length,rows});
}
const out={scope:'Predeclared native projected glass rays, exact captured partial depth/color; no actual framebuffer coverage or perceptual claim',results};
fs.writeFileSync(process.argv[2]??'/tmp/native-partial-support.json',JSON.stringify(out,null,2));console.log(JSON.stringify(results.map(({rows,...x})=>x)));
