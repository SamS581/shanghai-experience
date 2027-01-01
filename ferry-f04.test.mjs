import {test} from 'node:test';
import assert from 'node:assert/strict';
import {F04 as D,roundedInside,canOccupy,navFloor,stairFloor,advanceF04,initialF04} from './ferry-f04-domain.js';
test('reference hull dimensions and upper eye height retained',()=>{
 assert.equal(D.length,27);assert.equal(D.beam,10.6);assert.equal(D.depth,2.4);assert.equal(D.draft,1.6);assert.equal(D.eye,1.65);
 assert.ok(Math.abs((D.lowerY-D.waterY)-(D.depth-D.draft))<1e-10);
});
test('native passenger domain includes ring, cabin and lower aisle; excludes bridge, seats, outside',()=>{
 for(let z=-10;z<12;z+=.1){assert.ok(canOccupy('upper',4.4,z),String(z));assert.ok(canOccupy('lower',.6,z),String(z));}
 assert.ok(canOccupy('upper',0,2));assert.ok(canOccupy('upper',3.71,1));assert.ok(!canOccupy('upper',3.71,-2));assert.ok(!canOccupy('upper',0,-8));assert.ok(!canOccupy('upper',3,-3));assert.ok(!canOccupy('upper',7,0));
});
test('stair ascends continuously through 16 native tread levels and back',()=>{
 let s={level:'lower',x:-.86,z:7.7};
 s=advanceF04(s,0,.32);assert.equal(s.level,'stair');let first=navFloor(s.level,s.x,s.z);assert.ok(first>D.lowerY);
 s=advanceF04(s,0,3.8);assert.equal(s.level,'upper');assert.equal(navFloor(s.level,s.x,s.z),0);assert.ok(s.z>11.5);
 s=advanceF04(s,0,-4.2);assert.equal(s.level,'lower');assert.ok(s.z<7.9);
});
test('bounded substeps block tunneling into cabin wall or overboard',()=>{
 let s=advanceF04({level:'upper',x:4.4,z:-2.3},-4,0);assert.ok(s.x>3.7);
 s=advanceF04({level:'upper',x:4.4,z:1},3,0);assert.ok(s.x<5.05);
 s=advanceF04({level:'upper',x:4.4,z:1},-4,0);assert.ok(s.x<1.0);
});
test('lower side admission is explicit, never an upper end gate',async()=>{
 const {sideBoardingSeam}=await import('./ferry-f04-domain.js');
 for(let s of [-1,1]){
  const seam=sideBoardingSeam(s);assert.equal(seam.y,D.lowerY);assert.equal(seam.z,0);
  assert.ok(!canOccupy('lower',4.65*s,0,0));assert.ok(canOccupy('lower',4.65*s,0,s));assert.ok(!canOccupy('lower',4.65*s,0,-s));
  let p=advanceF04({level:'lower',x:3*s,z:0},2.1*s,0,0);
  assert.ok(Math.abs(p.x)<4.5);
  let admitted=advanceF04({level:'lower',x:3*s,z:0},2.1*s,0,s);assert.ok(Math.abs(admitted.x)>4.65);
 }
});
