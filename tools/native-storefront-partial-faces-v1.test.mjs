import test from 'node:test';import assert from 'node:assert/strict';import fs from 'node:fs';import crypto from 'node:crypto';
import {nativePartialUV,samplePartialNativeProbe} from './native-storefront-partial-faces-v1.js';
const plan=JSON.parse(fs.readFileSync('reference/native-storefront-probe-palace-witness-v1.json','utf8')),N=512;
const paths={0:'private-review/native-probe-palace-x40-x-eager',4:'private-review/native-probe-palace-x40-z-eager'};
const faces=Object.fromEntries([0,4].map(f=>{const d=paths[f],r=JSON.parse(fs.readFileSync(d+'/report.json'));assert(r.captured&&r.witness.gate&&r.face===f);const color=fs.readFileSync(d+'/face-'+f+'.rgbe'),depth=fs.readFileSync(d+'/face-'+f+'-depth.rgba8');for(const [b,p] of [[color,r.color],[depth,r.depth]])assert.equal(crypto.createHash('sha256').update(b).digest('hex'),p.sha256);return [f,{color,depth}]}));
test('actual native 512 x40 world orientation identifies all nine pixel-centre witness rays',()=>{
 let max=0;for(const w of plan.witnessChecks['512']){
  const p=nativePartialUV(w.direction,N);assert.equal(p.face,w.face);assert.equal(p.x,w.x);assert.equal(p.y,w.y);
  const a=samplePartialNativeProbe(w.direction,w.expectedDepthM,faces,N);assert(a&&a.color.every(x=>Number.isFinite(x)&&x>=0));max=Math.max(max,a.depthMismatch);
 }assert(max<.003);
});
test('unseen faces, ties, unknown depths and incorrect target distance fail closed',()=>{
 for(const d of [[-1,0,0],[0,-1,0],[0,1,0],[0,0,-1],[1,0,1],[0,0,0],[NaN,0,1]])assert.equal(samplePartialNativeProbe(d,20,faces,N),null);
 const w=plan.witnessChecks['512'][0];assert.equal(samplePartialNativeProbe(w.direction,w.expectedDepthM+1,faces,N),null);
 assert.equal(samplePartialNativeProbe(w.direction,w.expectedDepthM,{},N),null);
 const p=nativePartialUV(w.direction,N),bad=Buffer.from(faces[p.face].depth);bad[(p.y*N+p.x)*4+3]=0;assert.equal(samplePartialNativeProbe(w.direction,w.expectedDepthM,{...faces,[p.face]:{...faces[p.face],depth:bad}},N),null);
});
