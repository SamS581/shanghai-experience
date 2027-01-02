import {test} from 'node:test';
import assert from 'node:assert/strict';
import * as T from 'three';
import {bundFrame} from './bund-frame.js';
import {JIALING_FACADE_IDS,jialingPlan,addJialingFacade} from './jialing-facade-v1.js';

test('immutable OSM footprint partition, photo-relative width/height and documented 8/10/13 stepping',()=>{
 const p=jialingPlan(),src=bundFrame.context.find(b=>b.id==='1196704492');
 assert.deepEqual(JIALING_FACADE_IDS,['1196704492']);assert.deepEqual(p.source.ring,src.ring);
 assert.equal(p.source.height,59.2);assert.deepEqual(p.heights,[29.5,35.7,45]);
 assert.deepEqual(p.bands.map(b=>b.levels),[8,10,13]);
 assert(Math.abs(p.area-805.86725)<.001);assert(Math.abs(p.bands.reduce((a,b)=>a+b.area,0)-p.area)<1e-6);
 assert(Math.abs(p.north.facadeWidth-17.63739493236)<1e-7);
 assert(Math.abs(p.north.photoRatioHeight-29.51865260646)<1e-6);
 assert.equal(p.north.centers.length,6);assert.equal(p.north.rows.length,6);
 for(const f of p.faces){assert(Math.abs(f.basis.determinant()-1)<1e-9);assert(Math.abs(f.n.dot(f.d))<1e-9)}
 for(const i of p.faces.keys()){assert(Math.abs(p.segments.filter(s=>s.edge===i).reduce((a,s)=>a+s.face.L,0)-p.faces[i].L)<1e-6)}
 for(const r of p.risers)assert(r.lower<r.upper&&r.face.basis.determinant()>.99);
 assert.throws(()=>jialingPlan({northHeight:59.2}));assert.throws(()=>jialingPlan({tierCutFractions:[.20,.95]}));
 // An actual exact notch near the first cut is tolerated by disjoint risers.
 const nearNotch=jialingPlan({tierCutFractions:[.42,.70]});assert(Math.abs(nearNotch.bands.reduce((a,b)=>a+b.area,0)-p.area)<1e-6);
});
test('415 actual Three center rays hit independent recessed glass within 3cm, north six by six layout and portal',()=>{
 const s=new T.Scene(),v=addJialingFacade(s,{terrainPlan:{landGrade:()=>1.27},enabled:false});
 assert(!v.group.visible);v.setEnabled(true);s.updateMatrixWorld(true);
 let pass=0,miss=[],north=0;
 for(const a of v.stats.apertures){
  const basis=new T.Matrix4().fromArray(a.basis),x=a.x+a.w*.18,y=a.y0+(a.y1-a.y0)*(a.kind==='entry'?.29:.39);
  const from=new T.Vector3(x,y,1.3).applyMatrix4(basis),normal=new T.Vector3(0,0,-1).transformDirection(basis);
  const ray=new T.Raycaster(from,normal,0,4.0),hit=ray.intersectObject(v.group,true)[0];
  const allowed=['glass','glassMuted','litWarm','litCold','entryGlass','entryUpperGlass'];
  if(hit&&allowed.includes(hit.object.name)&&Math.abs(hit.distance-(1.3-a.z))<.035){pass++;if(a.label==='north')north++}
  else miss.push({label:a.label,edge:a.edge,tier:a.tier,x:a.x,w:a.w,y:a.y0,expected:1.3-a.z,hit:hit?.object.name,d:hit?.distance});
 }
 console.log('native aperture rays',pass,'failed',miss.length,'north',north,miss.slice(0,12));
 assert.equal(miss.length,0);assert.equal(pass,v.stats.apertures.length);assert.equal(north,42);
 const a=v.stats.apertures.filter(a=>a.label==='north'&&a.kind==='upper');
 assert.equal(a.length,36);assert.equal(new Set(a.map(x=>Math.round(x.x*1000))).size,6);
 assert.equal(v.stats.apertures.filter(a=>a.kind==='entry').length,1);assert.equal(v.stats.apertures.filter(a=>a.kind==='entryUpper').length,1);assert(v.stats.acUnits.length>4&&v.stats.acUnits.length<45);assert(v.stats.acUnits.every(a=>a.edge!==4));
 v.dispose();assert.equal(s.children.length,0);
});
test('actual roof rays confirm three native body heights and north central crown rather than a uniform tower',()=>{
 const p=jialingPlan(),s=new T.Scene(),v=addJialingFacade(s,{terrainPlan:{landGrade:()=>1.5}});s.updateMatrixWorld(true);
 let n=0;
 for(const b of p.bands){
  const q=b.ring.reduce((a,x)=>a.add(x),new T.Vector3()).divideScalar(b.ring.length);
  const r=new T.Raycaster(new T.Vector3(q.x,80,q.z),new T.Vector3(0,-1,0),0,100),hit=r.intersectObject(v.group,true)[0];
  assert(hit);assert.equal(hit.object.name,'roof');assert(Math.abs(hit.point.y-(b.height+1.5))<.001);n++;
 }
 assert.equal(n,3);
 const f=p.front.basis.clone();f.elements[13]+=1.5;
 const near=(x,y)=>new T.Raycaster(new T.Vector3(x,y,1.3).applyMatrix4(f),new T.Vector3(0,0,-1).transformDirection(f),0,3).intersectObject(v.group,true)[0];
 assert(near(p.front.L*.50,p.heights[0]+1.6));assert(!near(p.front.L*.085,p.heights[0]+1.6));
 // Native solid masonry is hit in the substantial outer pier, not sky.
 assert(near(.65,p.north.rows[2]));
 v.dispose();
});
test('actual oblique opening rays remain bounded by glazing or real jamb/masonry, no grazing sky gaps',()=>{
 const s=new T.Scene(),v=addJialingFacade(s);s.updateMatrixWorld(true);
 let count=0,miss=[];
 for(const a of v.stats.apertures.filter(a=>a.kind==='upper'&&(a.label==='north'||a.edge===3))){
  const basis=new T.Matrix4().fromArray(a.basis),x=a.x+a.w*.19,y=a.y0+(a.y1-a.y0)*(a.kind==='entry'?.29:.39);
  for(const d of [-.40,.40]){
   const origin=new T.Vector3(x+d,y+.1,1.3).applyMatrix4(basis),target=new T.Vector3(x,y,a.z-.01).applyMatrix4(basis);
   const r=new T.Raycaster(origin,target.clone().sub(origin).normalize(),0,3.8),hit=r.intersectObject(v.group,true)[0];
   if(hit)count++;else miss.push({label:a.label,x:a.x,y:a.y0,d});
  }
 }
 console.log('actual oblique rays',count,'misses',miss.length,miss.slice(0,6));assert.equal(miss.length,0);assert(count>190);v.dispose();
});
test('caller-owned PBR maps preserved; no changed geometry or UVs, bounded material mode',()=>{
 const a=new T.Scene(),b=new T.Scene(),x=addJialingFacade(a),map={map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()},plinth={map:new T.Texture(),normalMap:new T.Texture(),roughnessMap:new T.Texture()};
 const arr=Object.values(map).concat(Object.values(plinth));let disposed=0;for(const m of arr)m.addEventListener('dispose',()=>disposed++);
 assert.throws(()=>addJialingFacade(b,{mineralMaps:{map:map.map}}));assert.equal(b.children.length,0);
 const y=addJialingFacade(b,{mineralMaps:map,plinthMaps:plinth});
 for(const m of x.group.children){
  const n=y.group.children.find(q=>q.name===m.name);assert.deepEqual(n.geometry.attributes.position.array,m.geometry.attributes.position.array);assert.deepEqual(n.geometry.attributes.uv.array,m.geometry.attributes.uv.array);
  assert(m.geometry.attributes.position.array.every(Number.isFinite));
  if(m.name==='fin'||m.name==='roofEdge'){assert(m.geometry.attributes.jialingWash.array.every(v=>v>=0&&v<=1))}
 }
 assert.equal(y.group.children.find(m=>m.name==='cement').material.map,map.map);
 assert.equal(y.group.children.find(m=>m.name==='stoneGrey').material.map,plinth.map);
 y.setMode('day');assert.equal(y.group.children.find(m=>m.name==='fin').material.emissiveIntensity,0);
 y.setMode('night');assert(y.group.children.find(m=>m.name==='fin').material.emissiveIntensity>.1);
 y.dispose();assert.equal(disposed,0);x.dispose();arr.forEach(m=>m.dispose());
});
