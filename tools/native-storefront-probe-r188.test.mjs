import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {encodeRGBE,decodeRGBE,encodeNativeCube,nativeToExternalCubeRGBE,assertProbeSize,captureNativeProbe} from './native-storefront-probe-r188.js';
test('Three r188 native PMREM support and supported dimensions',()=>{
 assert.equal(T.REVISION,'188');assert.equal(assertProbeSize(512),512);assert.throws(()=>assertProbeSize(300));assert.throws(()=>captureNativeProbe({}));
});
test('RGBE radiance codec retains HDR without sRGB clamping',()=>{
 let relative=0;
 for(let exp=-24;exp<=15;exp++)for(let k=1;k<=30;k++){
  const rgb=[2**exp*k/30,2**exp*k/137,2**exp*k/910];const back=decodeRGBE(...encodeRGBE(...rgb));const max=Math.max(...rgb);
  relative=Math.max(relative,...rgb.map((v,j)=>Math.abs(v-back[j])/max));
 }
 assert(relative<=.00785);assert.equal(decodeRGBE(...encodeRGBE(10,.2,6))[0],10);assert.deepEqual(decodeRGBE(...encodeRGBE(0,0,0)),[0,0,0]);assert.throws(()=>encodeRGBE(NaN,1,1));assert.throws(()=>encodeRGBE(1,-1,1));
});
test('native readback must contain real finite linear radiance, not untouched sentinels',()=>{
 const size=256,n=size*size*4;
 const faces=Array.from({length:6},(_,f)=>{const a=new Uint16Array(n);for(let p=0;p<n;p+=4){a[p]=T.DataUtils.toHalfFloat(f+1);a[p+1]=T.DataUtils.toHalfFloat(.02);a[p+2]=T.DataUtils.toHalfFloat(20);a[p+3]=0x3c00;}return a;});
 const {bytes,audit}=encodeNativeCube(faces,size);assert.equal(bytes.length,6*n);assert.equal(audit.positivePixels,6*size*size);assert.equal(audit.maxRadiance,20);assert(audit.maxDominantRelativeError<.00785);
 faces[2][4]=0x7e00;assert.throws(()=>encodeNativeCube(faces,size));
});
function direction(f,s,t){return [[1,-t,-s],[-1,-t,s],[s,1,t],[s,-1,-t],[s,-t,1],[-s,-t,-1]][f];}
test('cube X reflection is ±X swap and all-face U mirror, involutory',()=>{
 const size=256,stride=size*size*4,bytes=new Uint8Array(6*stride);for(let f=0;f<6;f++)for(let y=0;y<size;y++)for(let x=0;x<size;x++)bytes.set([f,x,y,255],f*stride+(y*size+x)*4);
 const other=nativeToExternalCubeRGBE(bytes,size);assert.deepEqual(nativeToExternalCubeRGBE(other,size),bytes);
 for(let f=0;f<6;f++)for(let x of [0,31,127,255])for(let y of [0,31,127,255]){
  const i=f*stride+(y*size+x)*4,[sf,sx,sy]=other.subarray(i,i+3);
  const a=direction(f,2*(x+.5)/size-1,2*(y+.5)/size-1);
  const b=direction(sf,2*(sx+.5)/size-1,2*(sy+.5)/size-1);
  assert.deepEqual(b,[-a[0],a[1],a[2]]);
 }
});
import {boundedProbeDirection,storefrontProbeGLSL} from './storefront-probe-parallax-v1.js';
test('parallax projection requires corrected finite source hit and actual captured depth witness',()=>{
 const source={origin:[0,0,0],u:[1,0,0],n:[0,0,1],grade:0,length:10},target={origin:[0,0,8],u:[1,0,0],n:[0,0,-1],length:10,yMin:0,yMax:8};
 const P=new T.Vector3(5,2,-.2),R=new T.Vector3(0,0,1),a=[5,2,.75];
 const d=boundedProbeDirection(P,R,source,target,a,[0,10],()=>0,()=>7.25);assert(d&&Math.abs(d.distance-7.25)<1e-8);
 assert.equal(boundedProbeDirection(P,R,source,target,a,[0,10],()=>0,()=>4),null);
 assert.equal(boundedProbeDirection(P,R,source,target,a,[0,10],()=>0,null),null);
 assert.equal(boundedProbeDirection(P,R,source,target,a,[6,9],()=>0,()=>7.25),null);
 assert(storefrontProbeGLSL.includes('abs(witness-d)>.35'));
});

import {nativeFaceDirection,linearWitnessDistance,packWitnessMillimetres,unpackWitnessMillimetres,MAX_WITNESS_M,PROBE_NEAR,PROBE_FAR} from './native-storefront-probe-depth-r188.js';
test('exact native face orientation matches r188 CubeCamera unprojection all faces',()=>{
 const target=new T.WebGLCubeRenderTarget(256),cube=new T.CubeCamera(PROBE_NEAR,PROBE_FAR,target);cube.coordinateSystem=T.WebGLCoordinateSystem;cube.updateCoordinateSystem();cube.updateMatrixWorld(true);
 let n=0,max=0;
 for(let f=0;f<6;f++)for(let s of [-.99,-.5,0,.2,.9])for(let t of [-.98,-.6,0,.3,.97]){const v=new T.Vector3(s,t,.5).unproject(cube.children[f]).normalize();max=Math.max(max,v.distanceTo(nativeFaceDirection(f,s,t)));n++;}
 assert.equal(n,150);assert.ok(max<1e-14);target.dispose();
});
test('radial distance matches exact camera projection and millimetre pack',()=>{
 const target=new T.WebGLCubeRenderTarget(256),cube=new T.CubeCamera(PROBE_NEAR,PROBE_FAR,target);cube.coordinateSystem=T.WebGLCoordinateSystem;cube.updateCoordinateSystem();cube.updateMatrixWorld(true);
 let n=0,max=0,maxQ=0;
 for(let face=0;face<6;face++)for(let s of [-.9,0,.9])for(let t of [-.99,0,.99])for(let dist of [.2,1.3,15.7,30.23,80.123,159.9]){
  const dir=nativeFaceDirection(face,s,t),projected=dir.multiplyScalar(dist).project(cube.children[face]),depth=projected.z*.5+.5;
  const got=linearWitnessDistance(depth,s,t);max=Math.max(max,Math.abs(got-dist));const packed=unpackWitnessMillimetres(...packWitnessMillimetres(got));maxQ=Math.max(maxQ,Math.abs(packed-dist));n++;
 }
 assert.equal(n,324);assert.ok(max<1e-8);assert.ok(maxQ<=.00051);assert.equal(linearWitnessDistance(1,0,0),0);assert.equal(unpackWitnessMillimetres(...packWitnessMillimetres(0)),0);assert.throws(()=>packWitnessMillimetres(MAX_WITNESS_M+1));target.dispose();
});
